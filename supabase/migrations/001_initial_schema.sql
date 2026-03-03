-- JBM Cards Loyalty Rewards Program Database Schema
-- Run this in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Custom types
CREATE TYPE user_tier AS ENUM ('minor_leaguer', 'rookie', 'all_star', 'mvp', 'hof');
CREATE TYPE transaction_type AS ENUM ('purchase', 'bonus', 'social', 'referral', 'credit_redemption', 'admin_adjustment');
CREATE TYPE sale_status AS ENUM ('upcoming', 'active', 'completed');
CREATE TYPE social_bonus_type AS ENUM ('retweet', 'tag_potential_buyer', 'tagged_buyer_purchased', 'post_received_stack');

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255),
    discord_handle VARCHAR(255),
    twitter_handle VARCHAR(255),
    current_points INTEGER DEFAULT 0,
    lifetime_points INTEGER DEFAULT 0,
    current_tier user_tier DEFAULT 'minor_leaguer',
    tier_credits_claimed JSONB DEFAULT '{}',
    consecutive_months_purchased INTEGER DEFAULT 0,
    last_purchase_month DATE,
    is_admin BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Sales table
CREATE TABLE sales (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sale_name VARCHAR(255) NOT NULL,
    sale_date DATE NOT NULL,
    status sale_status DEFAULT 'upcoming',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Transactions table
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type transaction_type NOT NULL,
    amount_spent DECIMAL(10, 2) DEFAULT 0,
    points_earned INTEGER DEFAULT 0,
    description TEXT,
    sale_id UUID REFERENCES sales(id),
    social_bonus_type social_bonus_type,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Point Adjustments table (admin manual adjustments)
CREATE TABLE point_adjustments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    points INTEGER NOT NULL,
    reason TEXT NOT NULL,
    admin_id UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tier Credit Claims table (tracks one-time credit redemptions)
CREATE TABLE tier_credit_claims (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    tier user_tier NOT NULL,
    year INTEGER NOT NULL,
    claimed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, tier, year)
);

-- Social Bonus Claims table (limits one per sale)
CREATE TABLE social_bonus_claims (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    sale_id UUID NOT NULL REFERENCES sales(id),
    bonus_type social_bonus_type NOT NULL,
    claimed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, sale_id, bonus_type)
);

-- HOF Recurring Credits table (tracks $5 HOF credits per sale)
CREATE TABLE hof_recurring_credits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    sale_id UUID NOT NULL REFERENCES sales(id),
    credit_amount DECIMAL(10, 2) DEFAULT 5.00,
    applied_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, sale_id)
);

-- Indexes for performance
CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_transactions_sale_id ON transactions(sale_id);
CREATE INDEX idx_transactions_created_at ON transactions(created_at);
CREATE INDEX idx_sales_status ON sales(status);
CREATE INDEX idx_sales_date ON sales(sale_date);
CREATE INDEX idx_users_tier ON users(current_tier);
CREATE INDEX idx_users_points ON users(current_points);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_sales_updated_at BEFORE UPDATE ON sales
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to recalculate user tier based on current_points
CREATE OR REPLACE FUNCTION calculate_tier(points INTEGER)
RETURNS user_tier AS $$
BEGIN
    IF points >= 1000 THEN
        RETURN 'hof';
    ELSIF points >= 500 THEN
        RETURN 'mvp';
    ELSIF points >= 250 THEN
        RETURN 'all_star';
    ELSIF points >= 100 THEN
        RETURN 'rookie';
    ELSE
        RETURN 'minor_leaguer';
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Function to automatically update tier when points change
CREATE OR REPLACE FUNCTION update_user_tier()
RETURNS TRIGGER AS $$
BEGIN
    NEW.current_tier := calculate_tier(NEW.current_points);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_tier BEFORE UPDATE OF current_points ON users
    FOR EACH ROW EXECUTE FUNCTION update_user_tier();

-- Insert default admin user (change email after first deployment)
INSERT INTO users (email, name, is_admin, current_tier)
VALUES ('admin@jbmcards.com', 'Admin', TRUE, 'hof');
