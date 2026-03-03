-- Annual Points Reset Function
-- Run this on January 1st each year

-- Create a history table for archived yearly data
CREATE TABLE yearly_point_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    year INTEGER NOT NULL,
    final_points INTEGER NOT NULL,
    final_tier user_tier NOT NULL,
    total_spent DECIMAL(10, 2) DEFAULT 0,
    transactions_count INTEGER DEFAULT 0,
    archived_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, year)
);

-- Function to perform annual reset
CREATE OR REPLACE FUNCTION perform_annual_reset(target_year INTEGER DEFAULT EXTRACT(YEAR FROM NOW())::INTEGER - 1)
RETURNS void AS $$
DECLARE
    user_record RECORD;
BEGIN
    -- Archive each user's yearly data
    FOR user_record IN SELECT * FROM users WHERE current_points > 0 LOOP
        INSERT INTO yearly_point_history (user_id, year, final_points, final_tier, total_spent, transactions_count)
        SELECT
            user_record.id,
            target_year,
            user_record.current_points,
            user_record.current_tier,
            COALESCE(SUM(amount_spent), 0),
            COUNT(*)
        FROM transactions
        WHERE user_id = user_record.id
        AND EXTRACT(YEAR FROM created_at) = target_year;
    END LOOP;

    -- Reset current_points to 0 for all users
    UPDATE users SET current_points = 0;

    -- Reset tier to minor_leaguer for users with 0 points
    -- (The trigger will handle this automatically, but we can force it)
    UPDATE users SET current_tier = 'minor_leaguer' WHERE current_points = 0;

    -- Reset consecutive months counter
    UPDATE users SET consecutive_months_purchased = 0;

    -- Reset tier_credits_claimed for new year
    UPDATE users SET tier_credits_claimed = '{}';

    RAISE NOTICE 'Annual reset completed for year %', target_year;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get year-to-date points for a user
CREATE OR REPLACE FUNCTION get_ytd_points(user_uuid UUID)
RETURNS INTEGER AS $$
DECLARE
    ytd_points INTEGER;
BEGIN
    SELECT COALESCE(SUM(points_earned), 0) INTO ytd_points
    FROM transactions
    WHERE user_id = user_uuid
    AND EXTRACT(YEAR FROM created_at) = EXTRACT(YEAR FROM NOW());

    RETURN ytd_points;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to recalculate user's current points from transactions
CREATE OR REPLACE FUNCTION recalculate_user_points(user_uuid UUID)
RETURNS INTEGER AS $$
DECLARE
    calculated_points INTEGER;
BEGIN
    SELECT COALESCE(SUM(points_earned), 0) INTO calculated_points
    FROM transactions
    WHERE user_id = user_uuid
    AND EXTRACT(YEAR FROM created_at) = EXTRACT(YEAR FROM NOW());

    UPDATE users SET current_points = calculated_points WHERE id = user_uuid;

    RETURN calculated_points;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execution permissions to authenticated users
GRANT EXECUTE ON FUNCTION get_ytd_points(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION recalculate_user_points(UUID) TO authenticated;
