import httpx
from bs4 import BeautifulSoup
import asyncio
from urllib.robotparser import RobotFileParser
from urllib.parse import urlparse
from typing import List, Dict, Optional
import re
import logging

from .search_urls import normalize_company_name, KNOWN_CAREERS_URLS

logger = logging.getLogger(__name__)


class JobScraper:
    MAX_TEXT_LENGTH = 2000
    REQUEST_DELAY = 2.0
    USER_AGENT = (
        "PathUp/1.0 (Educational Job Research; contact@pathup.example; "
        "Respects robots.txt; Rate-limited to 1 req/2s)"
    )

    def __init__(self):
        self.client = httpx.AsyncClient(
            timeout=15.0,
            follow_redirects=True,
            headers={"User-Agent": self.USER_AGENT},
        )
        self._robot_parsers: Dict[str, RobotFileParser] = {}

    async def can_fetch(self, url: str) -> bool:
        try:
            parsed = urlparse(url)
            domain = parsed.netloc
            if domain not in self._robot_parsers:
                robots_url = f"{parsed.scheme}://{domain}/robots.txt"
                try:
                    response = await self.client.get(robots_url)
                    parser = RobotFileParser()
                    parser.parse(response.text.splitlines())
                    self._robot_parsers[domain] = parser
                except Exception:
                    self._robot_parsers[domain] = None
                    return True
            
            parser = self._robot_parsers[domain]
            if parser is None:
                return True
            return parser.can_fetch(self.USER_AGENT, url)
        except Exception:
            return True

    async def fetch_page(self, url: str) -> Optional[dict]:
        if not await self.can_fetch(url):
            logger.info(f"Robots.txt disallows: {url}")
            return None
        
        try:
            response = await self.client.get(url)
            response.raise_for_status()
            
            html = response.text
            title = self._extract_title(html)
            text = self.extract_job_text(html, url)
            
            if len(text) < 50:
                return None
            
            return {
                "url": url,
                "title": title or url,
                "text_snippet": text[:self.MAX_TEXT_LENGTH],
            }
        except httpx.HTTPStatusError as e:
            logger.warning(f"HTTP error fetching {url}: {e.response.status_code}")
            return None
        except httpx.TimeoutException:
            logger.warning(f"Timeout fetching {url}")
            return None
        except Exception as e:
            logger.error(f"Error fetching {url}: {e}")
            return None

    async def research_company(self, company: str, role: str) -> List[dict]:
        from .search_urls import build_search_urls
        
        urls = build_search_urls(company, role)
        results = []
        
        for i, url in enumerate(urls):
            if i > 0:
                await asyncio.sleep(self.REQUEST_DELAY)
            
            result = await self.fetch_page(url)
            if result:
                results.append(result)
                logger.info(f"Successfully scraped: {url}")
        
        return results

    def extract_job_text(self, html: str, url: str) -> str:
        soup = BeautifulSoup(html, "html.parser")
        
        for tag in soup(["script", "style", "nav", "footer", "header", "aside"]):
            tag.decompose()
        
        job_sections = []
        section_selectors = [
            {"pattern": r"job.?description", "weight": 3},
            {"pattern": r"qualifications?", "weight": 3},
            {"pattern": r"requirements?", "weight": 3},
            {"pattern": r"responsibilities?", "weight": 2},
            {"pattern": r"skills?", "weight": 3},
            {"pattern": r"about.?the.?role", "weight": 2},
            {"pattern": r"what.?you.?ll.?do", "weight": 2},
            {"pattern": r"minimum.?qualifications", "weight": 4},
            {"pattern": r"preferred.?qualifications", "weight": 4},
            {"pattern": r"must.?have", "weight": 3},
            {"pattern": r"nice.?to.?have", "weight": 2},
        ]
        
        for selector in section_selectors:
            elements = soup.find_all(
                lambda tag: tag.name in ["div", "section", "article", "h1", "h2", "h3", "li", "p"]
                and tag.get_text()
                and re.search(selector["pattern"], tag.get_text(), re.IGNORECASE)
            )
            for elem in elements:
                text = elem.get_text(separator=" ", strip=True)
                job_sections.append((text, selector["weight"]))
        
        if not job_sections:
            body = soup.find("body")
            if body:
                text = body.get_text(separator=" ", strip=True)
                job_sections.append((text, 1))
        
        job_sections.sort(key=lambda x: x[1], reverse=True)
        combined_text = " ".join([s[0] for s in job_sections])
        
        cleaned = re.sub(r"\s+", " ", combined_text).strip()
        return cleaned[:self.MAX_TEXT_LENGTH]

    def _extract_title(self, html: str) -> Optional[str]:
        soup = BeautifulSoup(html, "html.parser")
        title_tag = soup.find("title")
        if title_tag and title_tag.string:
            return title_tag.string.strip()
        og_title = soup.find("meta", property="og:title")
        if og_title and og_title.get("content"):
            return og_title["content"].strip()
        return None

    async def close(self):
        await self.client.aclose()
