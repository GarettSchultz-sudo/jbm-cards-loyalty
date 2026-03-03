-- Row Level Security Policies for JBM Cards Loyalty
-- Run this after the initial schema

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE point_adjustments ENABLE ROW LEVEL SECURITY;
ALTER TABLE tier_credit_claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_bonus_claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE hof_recurring_credits ENABLE ROW LEVEL SECURITY;

-- Helper function to check if user is admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM users
        WHERE id = auth.uid() AND is_admin = TRUE
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Users policies
-- Users can view their own data
CREATE POLICY "Users can view own data" ON users
    FOR SELECT USING (auth.uid() = id);

-- Admins can view all users
CREATE POLICY "Admins can view all users" ON users
    FOR SELECT USING (is_admin());

-- Users can update their own profile (limited fields)
CREATE POLICY "Users can update own profile" ON users
    FOR UPDATE USING (auth.uid() = id)
    WITH CHECK (
        auth.uid() = id
        AND email = (SELECT email FROM users WHERE id = auth.uid())
        AND is_admin = (SELECT is_admin FROM users WHERE id = auth.uid())
        AND current_points = (SELECT current_points FROM users WHERE id = auth.uid())
    );

-- Admins can update any user
CREATE POLICY "Admins can update any user" ON users
    FOR UPDATE USING (is_admin())
    WITH CHECK (is_admin());

-- Only admins can insert users (handled by auth signup flow)
CREATE POLICY "Admins can insert users" ON users
    FOR INSERT WITH CHECK (is_admin());

-- Transactions policies
-- Users can view their own transactions
CREATE POLICY "Users can view own transactions" ON transactions
    FOR SELECT USING (auth.uid() = user_id);

-- Admins can view all transactions
CREATE POLICY "Admins can view all transactions" ON transactions
    FOR SELECT USING (is_admin());

-- Admins can insert transactions
CREATE POLICY "Admins can insert transactions" ON transactions
    FOR INSERT WITH CHECK (is_admin());

-- Sales policies
-- All authenticated users can view sales
CREATE POLICY "All can view sales" ON sales
    FOR SELECT USING (auth.uid() IS NOT NULL);

-- Admins can manage sales
CREATE POLICY "Admins can manage sales" ON sales
    FOR ALL USING (is_admin());

-- Point adjustments policies
-- Users can view their own adjustments
CREATE POLICY "Users can view own adjustments" ON point_adjustments
    FOR SELECT USING (auth.uid() = user_id);

-- Admins can view and create all adjustments
CREATE POLICY "Admins can manage adjustments" ON point_adjustments
    FOR ALL USING (is_admin());

-- Tier credit claims policies
-- Users can view their own claims
CREATE POLICY "Users can view own tier claims" ON tier_credit_claims
    FOR SELECT USING (auth.uid() = user_id);

-- Admins can manage all tier claims
CREATE POLICY "Admins can manage tier claims" ON tier_credit_claims
    FOR ALL USING (is_admin());

-- Social bonus claims policies
-- Users can view their own social claims
CREATE POLICY "Users can view own social claims" ON social_bonus_claims
    FOR SELECT USING (auth.uid() = user_id);

-- Admins can manage all social claims
CREATE POLICY "Admins can manage social claims" ON social_bonus_claims
    FOR ALL USING (is_admin());

-- HOF recurring credits policies
-- Users can view their own HOF credits
CREATE POLICY "Users can view own HOF credits" ON hof_recurring_credits
    FOR SELECT USING (auth.uid() = user_id);

-- Admins can manage all HOF credits
CREATE POLICY "Admins can manage HOF credits" ON hof_recurring_credits
    FOR ALL USING (is_admin());
