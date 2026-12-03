"""A small PostgREST-style query builder backed by psycopg (Neon Postgres).

The application was originally written against ``supabase-py``.  Keeping the
same ``client.table(...).select(...).eq(...).execute()`` surface lets the rest
of the code base talk to Neon without a risky rewrite, while this module owns
all SQL generation, parameter binding, and result normalization.
"""

from __future__ import annotations

import re
import threading
from contextlib import contextmanager
from dataclasses import dataclass
from datetime import date, datetime, time
from decimal import Decimal
from typing import Any, Iterable, Iterator, Optional
from uuid import UUID

from psycopg import Connection
from psycopg.rows import dict_row
from psycopg.types.json import Jsonb
from psycopg_pool import ConnectionPool


class PostgrestError(Exception):
    """Raised when a query cannot be built or the database rejects it."""


@dataclass
class PostgrestResponse:
    data: Any
    count: Optional[int] = None


_IDENT_RE = re.compile(r"^[A-Za-z_][A-Za-z0-9_]*$")
_EMBED_RE = re.compile(r"^(?:(\w+):)?(\w+)\((.*)\)$")


def _quote(identifier: str) -> str:
    if not _IDENT_RE.match(identifier):
        raise PostgrestError(f"Invalid SQL identifier: {identifier!r}")
    return f'"{identifier}"'


def _quote_qualified(identifier: str) -> str:
    parts = identifier.split(".")
    return ".".join(_quote(part) for part in parts)


def _split_top_level(value: str) -> list[str]:
    """Split a select list on commas that are not inside parentheses."""
    parts: list[str] = []
    current: list[str] = []
    depth = 0
    for char in value:
        if char == "(":
            depth += 1
        elif char == ")":
            depth -= 1
        if char == "," and depth == 0:
            parts.append("".join(current))
            current = []
        else:
            current.append(char)
    if current:
        parts.append("".join(current))
    return parts


def _normalize(value: Any) -> Any:
    """Make psycopg results look like PostgREST JSON responses."""
    if isinstance(value, UUID):
        return str(value)
    if isinstance(value, (datetime, date, time)):
        return value.isoformat()
    if isinstance(value, Decimal):
        return float(value)
    if isinstance(value, dict):
        return {key: _normalize(item) for key, item in value.items()}
    if isinstance(value, (list, tuple)):
        return [_normalize(item) for item in value]
    return value


def _adapt(value: Any) -> Any:
    """Adapt Python containers to JSONB for psycopg."""
    if isinstance(value, dict):
        return Jsonb(value)
    if isinstance(value, list):
        return Jsonb(value)
    return value


class _Filter:
    __slots__ = ("sql", "params")

    def __init__(self, sql: str, params: Iterable[Any] = ()) -> None:
        self.sql = sql
        self.params = list(params)


class TableQuery:
    def __init__(self, client: "PostgresClient", table: str) -> None:
        self._client = client
        self._table = table
        self._action = "select"
        self._columns = "*"
        self._count_spec: Optional[str] = None
        self._single = False
        self._filters: list[_Filter] = []
        self._orders: list[str] = []
        self._limit: Optional[int] = None
        self._payload: Any = None
        self._on_conflict: Optional[str] = None
        self._ignore_duplicates = False

    # ------------------------------------------------------------------
    # Actions
    # ------------------------------------------------------------------
    def select(self, columns: str = "*", count: Optional[str] = None, **_: Any) -> "TableQuery":
        self._action = "select"
        self._columns = columns or "*"
        self._count_spec = count
        return self

    def insert(self, values: Any, **_: Any) -> "TableQuery":
        self._action = "insert"
        self._payload = values
        return self

    def update(self, values: dict, **_: Any) -> "TableQuery":
        self._action = "update"
        self._payload = values
        return self

    def upsert(self, values: Any, on_conflict: Optional[str] = None, ignore_duplicates: bool = False, **_: Any) -> "TableQuery":
        self._action = "upsert"
        self._payload = values
        self._on_conflict = on_conflict
        self._ignore_duplicates = ignore_duplicates
        return self

    def delete(self, **_: Any) -> "TableQuery":
        self._action = "delete"
        return self

    # ------------------------------------------------------------------
    # Modifiers
    # ------------------------------------------------------------------
    def single(self) -> "TableQuery":
        self._single = True
        return self

    def order(self, column: str, desc: bool = False, ascending: Optional[bool] = None, **_: Any) -> "TableQuery":
        is_desc = desc if ascending is None else not ascending
        self._orders.append(f"{_quote_qualified(column)} {'DESC' if is_desc else 'ASC'}")
        return self

    def limit(self, count: int) -> "TableQuery":
        self._limit = int(count)
        return self

    def eq(self, column: str, value: Any) -> "TableQuery":
        if value is None:
            self._filters.append(_Filter(f"{_quote_qualified(column)} IS NULL"))
        else:
            self._filters.append(_Filter(f"{_quote_qualified(column)} = %s", [_adapt(value)]))
        return self

    def neq(self, column: str, value: Any) -> "TableQuery":
        if value is None:
            self._filters.append(_Filter(f"{_quote_qualified(column)} IS NOT NULL"))
        else:
            self._filters.append(_Filter(f"{_quote_qualified(column)} <> %s", [_adapt(value)]))
        return self

    def gt(self, column: str, value: Any) -> "TableQuery":
        self._filters.append(_Filter(f"{_quote_qualified(column)} > %s", [_adapt(value)]))
        return self

    def gte(self, column: str, value: Any) -> "TableQuery":
        self._filters.append(_Filter(f"{_quote_qualified(column)} >= %s", [_adapt(value)]))
        return self

    def lt(self, column: str, value: Any) -> "TableQuery":
        self._filters.append(_Filter(f"{_quote_qualified(column)} < %s", [_adapt(value)]))
        return self

    def lte(self, column: str, value: Any) -> "TableQuery":
        self._filters.append(_Filter(f"{_quote_qualified(column)} <= %s", [_adapt(value)]))
        return self

    def like(self, column: str, pattern: str) -> "TableQuery":
        self._filters.append(_Filter(f"{_quote_qualified(column)} LIKE %s", [pattern]))
        return self

    def ilike(self, column: str, pattern: str) -> "TableQuery":
        self._filters.append(_Filter(f"{_quote_qualified(column)} ILIKE %s", [pattern]))
        return self

    def in_(self, column: str, values: Iterable[Any]) -> "TableQuery":
        items = list(values or [])
        if not items:
            self._filters.append(_Filter("FALSE"))
            return self
        placeholders = ", ".join(["%s"] * len(items))
        self._filters.append(
            _Filter(f"{_quote_qualified(column)} IN ({placeholders})", [_adapt(item) for item in items])
        )
        return self

    def is_(self, column: str, value: Any) -> "TableQuery":
        if value is None:
            self._filters.append(_Filter(f"{_quote_qualified(column)} IS NULL"))
        elif isinstance(value, bool):
            self._filters.append(_Filter(f"{_quote_qualified(column)} IS {'TRUE' if value else 'FALSE'}"))
        else:
            self._filters.append(_Filter(f"{_quote_qualified(column)} IS %s", [value]))
        return self

    def not_(self, column: str, operator: str, value: Any) -> "TableQuery":
        if operator == "is" and value is None:
            self._filters.append(_Filter(f"{_quote_qualified(column)} IS NOT NULL"))
            return self
        raise PostgrestError(f"Unsupported .not_() operator: {operator!r}")

    def contains(self, column: str, value: Any) -> "TableQuery":
        self._filters.append(_Filter(f"{_quote_qualified(column)} @> %s", [_adapt(value)]))
        return self

    # ------------------------------------------------------------------
    # Execution
    # ------------------------------------------------------------------
    def execute(self) -> PostgrestResponse:
        if self._action == "select":
            return self._execute_select()
        if self._action == "insert":
            return self._execute_insert()
        if self._action == "update":
            return self._execute_update()
        if self._action == "upsert":
            return self._execute_upsert()
        if self._action == "delete":
            return self._execute_delete()
        raise PostgrestError(f"Unknown query action: {self._action}")

    def _execute_select(self) -> PostgrestResponse:
        where_sql, where_params = self._build_where()
        select_sql, joins = self._build_select()
        sql = f'SELECT {select_sql} FROM {_quote(self._table)}{joins}{where_sql}'
        if self._orders:
            sql += " ORDER BY " + ", ".join(self._orders)
        if self._limit is not None:
            sql += f" LIMIT {int(self._limit)}"

        count = None
        with self._client.connection() as conn:
            with conn.cursor() as cur:
                if self._count_spec:
                    cur.execute(
                        f'SELECT COUNT(*) AS count FROM {_quote(self._table)}{where_sql}',
                        where_params,
                    )
                    row = cur.fetchone()
                    count = int(row["count"]) if row else 0
                cur.execute(sql, where_params)
                rows = [_normalize(row) for row in cur.fetchall()]

        if self._single:
            if len(rows) != 1:
                raise PostgrestError(
                    "JSON object requested, but the query returned "
                    f"{len(rows)} rows"
                )
            return PostgrestResponse(rows[0], count)
        return PostgrestResponse(rows, count)

    def _execute_insert(self) -> PostgrestResponse:
        rows = self._as_rows(self._payload)
        if not rows:
            return PostgrestResponse([])

        returning = "*"
        result: list[dict] = []
        with self._client.connection() as conn:
            with conn.cursor() as cur:
                for group in self._group_rows(rows):
                    columns = list(group[0].keys())
                    if not columns:
                        cur.execute(f'INSERT INTO {_quote(self._table)} DEFAULT VALUES RETURNING {returning}')
                    else:
                        placeholders = ", ".join(["%s"] * len(columns))
                        values_sql = ", ".join(
                            "(" + placeholders + ")" for _ in group
                        )
                        params = [
                            _adapt(row.get(column)) for row in group for column in columns
                        ]
                        sql = (
                            f'INSERT INTO {_quote(self._table)} '
                            f'({", ".join(_quote(column) for column in columns)}) '
                            f"VALUES {values_sql} RETURNING {returning}"
                        )
                        cur.execute(sql, params)
                    result.extend(_normalize(row) for row in cur.fetchall())
        return PostgrestResponse(self._apply_single(result))

    def _execute_update(self) -> PostgrestResponse:
        payload = self._payload or {}
        if not payload:
            return PostgrestResponse([])
        columns = list(payload.keys())
        set_sql = ", ".join(f"{_quote(column)} = %s" for column in columns)
        where_sql, where_params = self._build_where()
        params = [_adapt(payload[column]) for column in columns] + where_params
        sql = f'UPDATE {_quote(self._table)} SET {set_sql}{where_sql} RETURNING *'
        with self._client.connection() as conn:
            with conn.cursor() as cur:
                cur.execute(sql, params)
                rows = [_normalize(row) for row in cur.fetchall()]
        return PostgrestResponse(self._apply_single(rows))

    def _execute_upsert(self) -> PostgrestResponse:
        rows = self._as_rows(self._payload)
        if not rows:
            return PostgrestResponse([])

        conflict_columns = [
            column.strip()
            for column in (self._on_conflict or "").split(",")
            if column.strip()
        ]
        result: list[dict] = []
        with self._client.connection() as conn:
            with conn.cursor() as cur:
                for group in self._group_rows(rows):
                    columns = list(group[0].keys())
                    placeholders = ", ".join(["%s"] * len(columns))
                    values_sql = ", ".join("(" + placeholders + ")" for _ in group)
                    params = [
                        _adapt(row.get(column)) for row in group for column in columns
                    ]
                    conflict_sql = (
                        "(" + ", ".join(_quote(column) for column in conflict_columns) + ")"
                        if conflict_columns
                        else ""
                    )
                    if self._ignore_duplicates:
                        action_sql = "DO NOTHING"
                    else:
                        update_columns = [
                            column for column in columns if column not in conflict_columns
                        ]
                        if update_columns:
                            action_sql = "DO UPDATE SET " + ", ".join(
                                f"{_quote(column)} = EXCLUDED.{_quote(column)}"
                                for column in update_columns
                            )
                        else:
                            action_sql = "DO NOTHING"
                    sql = (
                        f'INSERT INTO {_quote(self._table)} '
                        f'({", ".join(_quote(column) for column in columns)}) '
                        f"VALUES {values_sql} ON CONFLICT {conflict_sql} {action_sql} "
                        f"RETURNING *"
                    )
                    cur.execute(sql, params)
                    result.extend(_normalize(row) for row in cur.fetchall())
        return PostgrestResponse(self._apply_single(result))

    def _execute_delete(self) -> PostgrestResponse:
        where_sql, where_params = self._build_where()
        sql = f'DELETE FROM {_quote(self._table)}{where_sql} RETURNING *'
        with self._client.connection() as conn:
            with conn.cursor() as cur:
                cur.execute(sql, where_params)
                rows = [_normalize(row) for row in cur.fetchall()]
        return PostgrestResponse(self._apply_single(rows))

    # ------------------------------------------------------------------
    # SQL helpers
    # ------------------------------------------------------------------
    def _build_where(self) -> tuple[str, list[Any]]:
        if not self._filters:
            return "", []
        params: list[Any] = []
        for item in self._filters:
            params.extend(item.params)
        return " WHERE " + " AND ".join(item.sql for item in self._filters), params

    def _build_select(self) -> tuple[str, str]:
        if self._columns.strip() == "*":
            return "*", ""

        simple: list[str] = []
        joins: list[str] = []
        embedded: list[str] = []

        for part in _split_top_level(self._columns):
            part = part.strip()
            if not part:
                continue
            match = _EMBED_RE.match(part)
            if match:
                alias, child_table, child_columns = match.groups()
                alias = alias or child_table
                fk_column, ref_column = self._client.foreign_key(
                    self._table, child_table
                )
                child_alias = _quote(child_table)
                join_sql = (
                    f' LEFT JOIN {_quote(child_table)} AS {child_alias}'
                    f' ON {_quote(self._table)}.{_quote(fk_column)}'
                    f' = {child_alias}.{_quote(ref_column)}'
                )
                joins.append(join_sql)
                child_cols = [
                    column.strip()
                    for column in _split_top_level(child_columns)
                    if column.strip()
                ]
                if child_cols == ["*"]:
                    json_sql = f"to_jsonb({child_alias})"
                else:
                    pairs = ", ".join(
                        f"'{column}', {child_alias}.{_quote(column)}"
                        for column in child_cols
                    )
                    json_sql = f"jsonb_build_object({pairs})"
                embedded.append(
                    f"CASE WHEN {child_alias}.{_quote(ref_column)} IS NULL "
                    f"THEN NULL ELSE {json_sql} END AS {_quote(alias)}"
                )
            else:
                if ":" in part:
                    alias, column = part.split(":", 1)
                    if column.strip() == "*":
                        simple.append(f"{_quote(alias.strip())}.*")
                    else:
                        simple.append(
                            f"{_quote_qualified(column.strip())} AS {_quote(alias.strip())}"
                        )
                elif part == "*":
                    simple.append(f"{_quote(self._table)}.*")
                else:
                    simple.append(_quote_qualified(part))

        if not simple:
            simple.append(f"{_quote(self._table)}.*")
        return ", ".join(simple + embedded), "".join(joins)

    @staticmethod
    def _as_rows(payload: Any) -> list[dict]:
        if payload is None:
            return []
        if isinstance(payload, dict):
            return [payload]
        if isinstance(payload, (list, tuple)):
            return [row for row in payload if isinstance(row, dict)]
        raise PostgrestError("Insert/upsert payload must be a dict or a list of dicts")

    @staticmethod
    def _group_rows(rows: list[dict]) -> list[list[dict]]:
        groups: dict[tuple[str, ...], list[dict]] = {}
        for row in rows:
            key = tuple(row.keys())
            groups.setdefault(key, []).append(row)
        return list(groups.values())

    def _apply_single(self, rows: list[dict]) -> Any:
        if not self._single:
            return rows
        if len(rows) != 1:
            raise PostgrestError(
                "JSON object requested, but the query returned "
                f"{len(rows)} rows"
            )
        return rows[0]


class PostgresClient:
    """PostgREST-shaped facade over a psycopg connection pool."""

    def __init__(self, database_url: str) -> None:
        self.database_url = database_url
        self._pool: Optional[ConnectionPool] = None
        self._lock = threading.Lock()
        self._foreign_keys: dict[tuple[str, str], tuple[str, str]] = {}

    def table(self, name: str) -> TableQuery:
        return TableQuery(self, name)

    # Alias used by some PostgREST clients.
    def from_(self, name: str) -> TableQuery:
        return TableQuery(self, name)

    def _get_pool(self) -> ConnectionPool:
        if self._pool is None:
            with self._lock:
                if self._pool is None:
                    pool = ConnectionPool(
                        conninfo=self.database_url,
                        min_size=0,
                        max_size=10,
                        open=False,
                        kwargs={
                            "row_factory": dict_row,
                            "autocommit": True,
                            "prepare_threshold": None,
                            "connect_timeout": 10,
                        },
                    )
                    pool.open()
                    self._pool = pool
        return self._pool

    @contextmanager
    def connection(self) -> Iterator[Connection]:
        pool = self._get_pool()
        with pool.connection() as conn:
            yield conn

    def close(self) -> None:
        if self._pool is not None:
            self._pool.close()
            self._pool = None

    def foreign_key(self, parent: str, child: str) -> tuple[str, str]:
        """Return ``(parent_fk_column, child_pk_column)`` for a to-one relation."""
        key = (parent, child)
        if key in self._foreign_keys:
            return self._foreign_keys[key]

        sql = """
            SELECT a.attname AS fk_column, af.attname AS ref_column
            FROM pg_constraint c
            JOIN pg_attribute a
              ON a.attrelid = c.conrelid AND a.attnum = c.conkey[1]
            JOIN pg_attribute af
              ON af.attrelid = c.confrelid AND af.attnum = c.confkey[1]
            WHERE c.contype = 'f'
              AND c.conrelid = %s::regclass
              AND c.confrelid = %s::regclass
            LIMIT 1
        """
        with self.connection() as conn:
            with conn.cursor() as cur:
                cur.execute(sql, [f"public.{parent}", f"public.{child}"])
                row = cur.fetchone()
        if not row:
            raise PostgrestError(
                f"No foreign key relationship found between {parent!r} and {child!r}"
            )
        relation = (row["fk_column"], row["ref_column"])
        self._foreign_keys[key] = relation
        return relation
