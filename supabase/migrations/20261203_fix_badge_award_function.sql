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
    SELECT * INTO user_profile FROM profiles WHERE id = p_user_id;

    SELECT COUNT(*) INTO skill_count FROM skills WHERE user_id = p_user_id AND level >= 80;
    SELECT COUNT(*) INTO cert_count FROM certifications WHERE user_id = p_user_id AND verification_status = 'verified';
    SELECT COUNT(*) INTO assessment_count FROM assessments WHERE user_id = p_user_id AND status = 'completed';

    SELECT ARRAY_AGG(badge_id) INTO earned_badge_ids FROM user_badges WHERE user_id = p_user_id;

    IF earned_badge_ids IS NULL THEN
        earned_badge_ids := ARRAY[]::INTEGER[];
    END IF;

    FOR badge_record IN SELECT * FROM badges LOOP
        IF NOT (badge_record.id = ANY(earned_badge_ids)) THEN
            should_award := FALSE;

            CASE badge_record.condition_type
                WHEN 'xp_threshold' THEN
                    IF user_profile.xp >= (badge_record.condition_value->>'threshold')::INTEGER THEN
                        should_award := TRUE;
                    END IF;
                WHEN 'streak_days' THEN
                    IF user_profile.streak >= (badge_record.condition_value->>'days')::INTEGER THEN
                        should_award := TRUE;
                    END IF;
                WHEN 'assessments_completed' THEN
                    IF assessment_count >= (badge_record.condition_value->>'count')::INTEGER THEN
                        should_award := TRUE;
                    END IF;
                WHEN 'skills_mastered' THEN
                    IF skill_count >= (badge_record.condition_value->>'count')::INTEGER THEN
                        should_award := TRUE;
                    END IF;
            END CASE;

            IF should_award THEN
                INSERT INTO user_badges (user_id, badge_id) VALUES (p_user_id, badge_record.id);
                PERFORM create_notification(
                    p_user_id,
                    'badge_earned',
                    'Badge Earned: ' || badge_record.name,
                    badge_record.description
                );
            END IF;
        END IF;
    END LOOP;
END;
$$ LANGUAGE plpgsql;
