DO $$
BEGIN
    IF to_regclass('public.chat_messages') IS NULL THEN
        RAISE EXCEPTION 'public.chat_messages does not exist; run supabase/schema.sql first';
    END IF;
END;
$$;

DROP POLICY IF EXISTS "Users can view own chat messages" ON chat_messages;
DROP POLICY IF EXISTS "Users can insert own chat messages" ON chat_messages;

CREATE POLICY "Users can view own chat messages"
    ON chat_messages FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own chat messages"
    ON chat_messages FOR INSERT WITH CHECK (auth.uid() = user_id);