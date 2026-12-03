-- PathUp Database Schema
-- Complete schema with RLS policies
--
-- This schema is applied to Neon Postgres. The application connects with the
-- database owner role via psycopg, so RLS is not used for request scoping
-- (the FastAPI layer scopes every query by user_id). The `auth` helpers below
-- keep the ported Supabase policies valid.

-- Neon compatibility helpers for Supabase-style RLS policies
CREATE SCHEMA IF NOT EXISTS auth;

CREATE OR REPLACE FUNCTION auth.jwt()
RETURNS JSONB AS $$
    SELECT COALESCE(
        NULLIF(current_setting('request.jwt.claims', true), '')::jsonb,
        '{}'::jsonb
    );
$$ LANGUAGE sql STABLE;

CREATE OR REPLACE FUNCTION auth.uid()
RETURNS UUID AS $$
    SELECT NULLIF(auth.jwt() ->> 'sub', '')::uuid;
$$ LANGUAGE sql STABLE;

CREATE OR REPLACE FUNCTION auth.role()
RETURNS TEXT AS $$
    SELECT COALESCE(auth.jwt() ->> 'role', current_user);
$$ LANGUAGE sql STABLE;

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enums
CREATE TYPE question_type AS ENUM ('multiple_choice', 'true_false', 'fill_blank', 'match_pairs', 'order_steps', 'code');
CREATE TYPE assessment_status AS ENUM ('in_progress', 'completed', 'abandoned');
CREATE TYPE roadmap_status AS ENUM ('draft', 'active', 'completed', 'archived');
CREATE TYPE step_status AS ENUM ('not_started', 'in_progress', 'completed', 'skipped');
CREATE TYPE verification_status AS ENUM ('pending', 'verified', 'rejected', 'expired');
CREATE TYPE notification_type AS ENUM ('achievement', 'streak_warning', 'heart_regen', 'badge_earned', 'goal_update', 'system', 'reminder', 'roadmap_updated', 'suggestion');
CREATE TYPE interview_status AS ENUM ('preparing', 'in_progress', 'scoring', 'completed', 'cancelled');
CREATE TYPE badge_category AS ENUM ('streak', 'xp', 'assessment', 'learning', 'social', 'special');
CREATE TYPE condition_type AS ENUM ('xp_threshold', 'streak_days', 'assessments_completed', 'lessons_completed', 'skills_mastered', 'custom');

-- Profiles table (main user table, synced from auth.users)
CREATE TABLE profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    display_name VARCHAR(100),
    avatar_url TEXT,
    goal_role VARCHAR(100),
    goal_company VARCHAR(100),
    xp INTEGER DEFAULT 0 CHECK (xp >= 0),
    streak INTEGER DEFAULT 0 CHECK (streak >= 0),
    streak_freeze INTEGER DEFAULT 0 CHECK (streak_freeze >= 0),
    hearts INTEGER DEFAULT 5 CHECK (hearts BETWEEN 0 AND 5),
    league VARCHAR(20) DEFAULT 'bronze' CHECK (league IN ('bronze', 'silver', 'gold', 'platinum', 'diamond')),
    slug VARCHAR(100) UNIQUE,
    bio TEXT,
    projects JSONB NOT NULL DEFAULT '[]'::jsonb,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Skills table
CREATE TABLE skills (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    category VARCHAR(50),
    level INTEGER DEFAULT 0 CHECK (level BETWEEN 0 AND 100),
    source VARCHAR(50) DEFAULT 'manual' CHECK (source IN ('manual', 'assessment', 'resume', 'ai_suggested')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, name)
);

-- Certifications table
CREATE TABLE certifications (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    name VARCHAR(200) NOT NULL,
    issuer VARCHAR(200),
    certificate_url TEXT,
    issue_date DATE,
    expiry_date DATE,
    verification_status verification_status DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Quiz Questions table
CREATE TABLE quiz_questions (
    id SERIAL PRIMARY KEY,
    topic VARCHAR(100) NOT NULL,
    difficulty INTEGER NOT NULL CHECK (difficulty BETWEEN 1 AND 5),
    question_type question_type NOT NULL DEFAULT 'multiple_choice',
    question_text TEXT NOT NULL,
    options JSONB,
    correct_answer TEXT NOT NULL,
    explanation TEXT,
    skill_tag VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Assessments table
CREATE TABLE assessments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    topic VARCHAR(100) NOT NULL,
    status assessment_status DEFAULT 'in_progress',
    started_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    score INTEGER,
    total_questions INTEGER DEFAULT 10,
    current_difficulty DECIMAL(4,2) DEFAULT 3,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Assessment Attempts table
CREATE TABLE attempts (
    id SERIAL PRIMARY KEY,
    assessment_id UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
    question_id INTEGER NOT NULL REFERENCES quiz_questions(id),
    user_answer TEXT,
    is_correct BOOLEAN,
    time_taken_seconds INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Roadmaps table
CREATE TABLE roadmaps (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    goal_role VARCHAR(100) NOT NULL,
    goal_company VARCHAR(100),
    current_state JSONB NOT NULL DEFAULT '{}',
    target_state JSONB NOT NULL DEFAULT '{}',
    readiness_score DECIMAL(5,2),
    status roadmap_status DEFAULT 'draft',
    generated_at TIMESTAMPTZ DEFAULT NOW(),
    version INTEGER DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Roadmap Steps table
CREATE TABLE roadmap_steps (
    id SERIAL PRIMARY KEY,
    roadmap_id INTEGER NOT NULL REFERENCES roadmaps(id) ON DELETE CASCADE,
    order_index INTEGER NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    skill_name VARCHAR(100),
    lesson_id INTEGER,
    status step_status DEFAULT 'not_started',
    estimated_hours DECIMAL(4,1),
    tasks JSONB NOT NULL DEFAULT '[]',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Job Requirements Cache table
CREATE TABLE job_requirements_cache (
    id SERIAL PRIMARY KEY,
    company VARCHAR(200) NOT NULL,
    role VARCHAR(200) NOT NULL,
    requirements JSONB NOT NULL DEFAULT '{}',
    sources JSONB NOT NULL DEFAULT '[]',
    fetched_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ,
    UNIQUE(company, role)
);

-- Agent Logs table
CREATE TABLE agent_logs (
    id SERIAL PRIMARY KEY,
    agent_name VARCHAR(50) NOT NULL,
    action VARCHAR(100) NOT NULL,
    reasoning TEXT,
    user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Badges table (template/definition)
CREATE TABLE badges (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT NOT NULL,
    icon VARCHAR(50) NOT NULL,
    category badge_category NOT NULL,
    condition_type condition_type NOT NULL,
    condition_value JSONB NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- User Badges table (earned badges)
CREATE TABLE user_badges (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    badge_id INTEGER NOT NULL REFERENCES badges(id) ON DELETE CASCADE,
    earned_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, badge_id)
);

-- Notifications table
CREATE TABLE notifications (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    type notification_type NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    read BOOLEAN DEFAULT FALSE,
    action_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Interview Sessions table
CREATE TABLE interview_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    role VARCHAR(100) NOT NULL,
    status interview_status DEFAULT 'preparing',
    questions JSONB DEFAULT '[]',
    answers JSONB DEFAULT '[]',
    difficulty INTEGER,
    current_question INTEGER DEFAULT 0,
    overall_score DECIMAL(5,2),
    overall_feedback TEXT,
    score DECIMAL(5,2),
    feedback TEXT,
    answer_scores JSONB DEFAULT '[]',
    xp_gained INTEGER DEFAULT 0,
    started_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Chat Messages table (for mentor/interview chat)
CREATE TABLE chat_messages (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    session_id VARCHAR(100) NOT NULL DEFAULT 'default',
    role VARCHAR(20) NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
    content TEXT NOT NULL,
    token_count INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Chat Summaries table
CREATE TABLE chat_summaries (
    user_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
    summary TEXT,
    message_count INTEGER DEFAULT 0,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Lessons table
CREATE TABLE lessons (
    id SERIAL PRIMARY KEY,
    skill_name VARCHAR(100) NOT NULL,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    practice_items JSONB DEFAULT '[]',
    difficulty INTEGER CHECK (difficulty BETWEEN 1 AND 5),
    estimated_minutes INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- LLM Usage tracking table
CREATE TABLE llm_usage (
    id SERIAL PRIMARY KEY,
    user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    feature VARCHAR(50) NOT NULL,
    provider VARCHAR(50) NOT NULL,
    model VARCHAR(100) NOT NULL,
    prompt_tokens INTEGER DEFAULT 0,
    completion_tokens INTEGER DEFAULT 0,
    total_tokens INTEGER DEFAULT 0,
    success BOOLEAN DEFAULT TRUE,
    error_message TEXT,
    cached BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- LLM response cache (Supabase-backed, used by app/llm/cache.py)
CREATE TABLE llm_cache (
    cache_key TEXT PRIMARY KEY,
    cached_data TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Latest persisted match scores used by mentor context
CREATE TABLE match_scores (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    match_percentage DECIMAL(5,2),
    missing_skills JSONB DEFAULT '[]',
    matched_skills JSONB DEFAULT '[]',
    role VARCHAR(200),
    company VARCHAR(200),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- XP ledger for reconciliation
CREATE TABLE xp_transactions (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    amount INTEGER NOT NULL,
    source VARCHAR(50) NOT NULL,
    source_id VARCHAR(100),
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_skills_user_id ON skills(user_id);
CREATE INDEX idx_certifications_user_id ON certifications(user_id);
CREATE INDEX idx_assessments_user_id ON assessments(user_id);
CREATE INDEX idx_attempts_assessment_id ON attempts(assessment_id);
CREATE INDEX idx_roadmaps_user_id ON roadmaps(user_id);
CREATE INDEX idx_roadmap_steps_roadmap_id ON roadmap_steps(roadmap_id);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(user_id, read);
CREATE INDEX idx_user_badges_user_id ON user_badges(user_id);
CREATE INDEX idx_interview_sessions_user_id ON interview_sessions(user_id);
CREATE INDEX idx_chat_messages_session_id ON chat_messages(session_id);
CREATE INDEX idx_quiz_questions_topic ON quiz_questions(topic);
CREATE INDEX idx_lessons_skill_name ON lessons(skill_name);
CREATE INDEX idx_llm_usage_feature ON llm_usage(feature);
CREATE INDEX idx_llm_usage_user_id ON llm_usage(user_id);
CREATE INDEX idx_llm_cache_created_at ON llm_cache(created_at);
CREATE INDEX idx_agent_logs_user_id ON agent_logs(user_id);

-- RLS Policies

-- Enable RLS on all user tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE roadmaps ENABLE ROW LEVEL SECURITY;
ALTER TABLE roadmap_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE interview_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_summaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE llm_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE llm_cache ENABLE ROW LEVEL SECURITY;

-- Profiles RLS
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Service role can do everything" ON profiles FOR ALL USING (auth.role() = 'service_role');

-- Public read for slug-based profile lookup
CREATE POLICY "Public can view profiles by slug" ON profiles FOR SELECT USING (true);

-- Skills RLS
CREATE POLICY "Users can view own skills" ON skills FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own skills" ON skills FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own skills" ON skills FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own skills" ON skills FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "Service role can do everything on skills" ON skills FOR ALL USING (auth.role() = 'service_role');

-- Certifications RLS
CREATE POLICY "Users can view own certifications" ON certifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own certifications" ON certifications FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own certifications" ON certifications FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own certifications" ON certifications FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "Service role can do everything on certifications" ON certifications FOR ALL USING (auth.role() = 'service_role');

-- Assessments RLS
CREATE POLICY "Users can view own assessments" ON assessments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own assessments" ON assessments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own assessments" ON assessments FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Service role can do everything on assessments" ON assessments FOR ALL USING (auth.role() = 'service_role');

-- Attempts RLS (via assessment -> user)
CREATE POLICY "Users can view own attempts" ON attempts FOR SELECT USING (
    EXISTS (SELECT 1 FROM assessments WHERE assessments.id = attempts.assessment_id AND assessments.user_id = auth.uid())
);
CREATE POLICY "Users can insert own attempts" ON attempts FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM assessments WHERE assessments.id = attempts.assessment_id AND assessments.user_id = auth.uid())
);
CREATE POLICY "Service role can do everything on attempts" ON attempts FOR ALL USING (auth.role() = 'service_role');

-- Roadmaps RLS
CREATE POLICY "Users can view own roadmaps" ON roadmaps FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own roadmaps" ON roadmaps FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own roadmaps" ON roadmaps FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own roadmaps" ON roadmaps FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "Service role can do everything on roadmaps" ON roadmaps FOR ALL USING (auth.role() = 'service_role');

-- Roadmap Steps RLS (via roadmap -> user)
CREATE POLICY "Users can view own roadmap steps" ON roadmap_steps FOR SELECT USING (
    EXISTS (SELECT 1 FROM roadmaps WHERE roadmaps.id = roadmap_steps.roadmap_id AND roadmaps.user_id = auth.uid())
);
CREATE POLICY "Users can insert own roadmap steps" ON roadmap_steps FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM roadmaps WHERE roadmaps.id = roadmap_steps.roadmap_id AND roadmaps.user_id = auth.uid())
);
CREATE POLICY "Users can update own roadmap steps" ON roadmap_steps FOR UPDATE USING (
    EXISTS (SELECT 1 FROM roadmaps WHERE roadmaps.id = roadmap_steps.roadmap_id AND roadmaps.user_id = auth.uid())
);
CREATE POLICY "Service role can do everything on roadmap steps" ON roadmap_steps FOR ALL USING (auth.role() = 'service_role');

-- User Badges RLS
CREATE POLICY "Users can view own badges" ON user_badges FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own badges" ON user_badges FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Service role can do everything on user_badges" ON user_badges FOR ALL USING (auth.role() = 'service_role');

-- Notifications RLS
CREATE POLICY "Users can view own notifications" ON notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own notifications" ON notifications FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own notifications" ON notifications FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own notifications" ON notifications FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "Service role can do everything on notifications" ON notifications FOR ALL USING (auth.role() = 'service_role');

-- Interview Sessions RLS
CREATE POLICY "Users can view own interviews" ON interview_sessions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own interviews" ON interview_sessions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own interviews" ON interview_sessions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Service role can do everything on interviews" ON interview_sessions FOR ALL USING (auth.role() = 'service_role');

-- Chat Messages RLS
CREATE POLICY "Users can view own chat messages" ON chat_messages FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own chat messages" ON chat_messages FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Service role can do everything on chat messages" ON chat_messages FOR ALL USING (auth.role() = 'service_role');

-- Chat Summaries RLS
CREATE POLICY "Users can view own summaries" ON chat_summaries FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own summaries" ON chat_summaries FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own summaries" ON chat_summaries FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Service role can do everything on chat_summaries" ON chat_summaries FOR ALL USING (auth.role() = 'service_role');

-- Agent Logs RLS
CREATE POLICY "Users can view own logs" ON agent_logs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Service role can do everything on logs" ON agent_logs FOR ALL USING (auth.role() = 'service_role');

-- Quiz questions: public read for assessment system
CREATE POLICY "Anyone can view quiz questions" ON quiz_questions FOR SELECT USING (true);
CREATE POLICY "Service role can manage quiz questions" ON quiz_questions FOR ALL USING (auth.role() = 'service_role');

-- Lessons: public read
CREATE POLICY "Anyone can view lessons" ON lessons FOR SELECT USING (true);
CREATE POLICY "Service role can manage lessons" ON lessons FOR ALL USING (auth.role() = 'service_role');

-- Badges: public read
CREATE POLICY "Anyone can view badges" ON badges FOR SELECT USING (true);
CREATE POLICY "Service role can manage badges" ON badges FOR ALL USING (auth.role() = 'service_role');

-- Job cache: public read, service write
CREATE POLICY "Anyone can view job cache" ON job_requirements_cache FOR SELECT USING (true);
CREATE POLICY "Service role can manage job cache" ON job_requirements_cache FOR ALL USING (auth.role() = 'service_role');

-- LLM usage: service only
CREATE POLICY "Service role can manage llm usage" ON llm_usage FOR ALL USING (auth.role() = 'service_role');

-- LLM cache: service only
CREATE POLICY "Service role can manage llm cache" ON llm_cache FOR ALL USING (auth.role() = 'service_role');

-- Functions

-- Update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_skills_updated_at BEFORE UPDATE ON skills FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_certifications_updated_at BEFORE UPDATE ON certifications FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_roadmaps_updated_at BEFORE UPDATE ON roadmaps FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_lessons_updated_at BEFORE UPDATE ON lessons FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to handle new user profile creation
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO profiles (id, email, display_name)
    VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)));
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to calculate league based on XP
CREATE OR REPLACE FUNCTION calculate_league(current_xp INTEGER)
RETURNS VARCHAR AS $$
BEGIN
    IF current_xp >= 10000 THEN RETURN 'diamond';
    ELSIF current_xp >= 5000 THEN RETURN 'platinum';
    ELSIF current_xp >= 2000 THEN RETURN 'gold';
    ELSIF current_xp >= 500 THEN RETURN 'silver';
    ELSE RETURN 'bronze';
    END IF;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Function to add XP and check for level up / badge
CREATE OR REPLACE FUNCTION add_xp(
    p_user_id UUID,
    xp_amount INTEGER,
    reason VARCHAR DEFAULT 'activity'
) RETURNS INTEGER AS $$
DECLARE
    new_xp INTEGER;
    new_league VARCHAR;
BEGIN
    UPDATE profiles 
    SET xp = xp + xp_amount,
        league = calculate_league(xp + xp_amount)
    WHERE id = p_user_id
    RETURNING xp INTO new_xp;
    
    -- Log the XP gain
    INSERT INTO agent_logs (agent_name, action, reasoning, user_id, metadata)
    VALUES ('system', 'xp_gain', reason, p_user_id, jsonb_build_object('xp_gained', xp_amount, 'new_total', new_xp));
    
    RETURN new_xp;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to create notification
CREATE OR REPLACE FUNCTION create_notification(
    p_user_id UUID,
    p_type notification_type,
    p_title VARCHAR,
    p_message TEXT,
    p_action_url TEXT DEFAULT NULL
) RETURNS BIGINT AS $$
DECLARE
    notification_id BIGINT;
BEGIN
    INSERT INTO notifications (user_id, type, title, message, action_url)
    VALUES (p_user_id, p_type, p_title, p_message, p_action_url)
    RETURNING id INTO notification_id;
    
    RETURN notification_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check and award badges
CREATE OR REPLACE FUNCTION check_and_award_badges(p_user_id UUID) RETURNS VOID AS $$
DECLARE
    badge_record RECORD;
    user_profile RECORD;
    skill_count INTEGER;
    cert_count INTEGER;
    assessment_count INTEGER;
    earned_badge_ids INTEGER[];
    should_award BOOLEAN;
BEGIN
    -- Get user stats
    SELECT * INTO user_profile FROM profiles WHERE id = p_user_id;
    
    SELECT COUNT(*) INTO skill_count FROM skills WHERE user_id = p_user_id AND level >= 80;
    SELECT COUNT(*) INTO cert_count FROM certifications WHERE user_id = p_user_id AND verification_status = 'verified';
    SELECT COUNT(*) INTO assessment_count FROM assessments WHERE user_id = p_user_id AND status = 'completed';
    
    -- Get already earned badges
    SELECT ARRAY_AGG(badge_id) INTO earned_badge_ids FROM user_badges WHERE user_id = p_user_id;
    
    IF earned_badge_ids IS NULL THEN
        earned_badge_ids := ARRAY[]::INTEGER[];
    END IF;
    
    -- Check each badge condition
    FOR badge_record IN SELECT * FROM badges LOOP
        IF NOT (badge_record.id = ANY(earned_badge_ids)) THEN
            SHOULD_AWARD := FALSE;
            
            CASE badge_record.condition_type
                WHEN 'xp_threshold' THEN
                    IF user_profile.xp >= (badge_record.condition_value->>'threshold')::INTEGER THEN
                        SHOULD_AWARD := TRUE;
                    END IF;
                WHEN 'streak_days' THEN
                    IF user_profile.streak >= (badge_record.condition_value->>'days')::INTEGER THEN
                        SHOULD_AWARD := TRUE;
                    END IF;
                WHEN 'assessments_completed' THEN
                    IF assessment_count >= (badge_record.condition_value->>'count')::INTEGER THEN
                        SHOULD_AWARD := TRUE;
                    END IF;
                WHEN 'skills_mastered' THEN
                    IF skill_count >= (badge_record.condition_value->>'count')::INTEGER THEN
                        SHOULD_AWARD := TRUE;
                    END IF;
            END CASE;
            
            IF SHOULD_AWARD THEN
                INSERT INTO user_badges (user_id, badge_id) VALUES (p_user_id, badge_record.id);
                PERFORM create_notification(p_user_id, 'badge_earned', 
                    'Badge Earned: ' || badge_record.name, 
                    badge_record.description);
            END IF;
        END IF;
    END LOOP;
END;
$$ LANGUAGE plpgsql;
