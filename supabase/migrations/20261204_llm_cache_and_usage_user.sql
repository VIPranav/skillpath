-- The LLM client logs a user id on every call and relies on a Supabase-backed
-- response cache. New databases get both from schema.sql; existing databases
-- need this migration.

ALTER TABLE llm_usage
ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES profiles(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_llm_usage_user_id ON llm_usage(user_id);
ALTER TABLE llm_usage ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS llm_cache (
    cache_key TEXT PRIMARY KEY,
    cached_data TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_llm_cache_created_at ON llm_cache(created_at);
ALTER TABLE llm_cache ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Service role can manage llm usage" ON llm_usage;
CREATE POLICY "Service role can manage llm usage" ON llm_usage FOR ALL USING (auth.role() = 'service_role');

DROP POLICY IF EXISTS "Service role can manage llm cache" ON llm_cache;
CREATE POLICY "Service role can manage llm cache" ON llm_cache FOR ALL USING (auth.role() = 'service_role');
