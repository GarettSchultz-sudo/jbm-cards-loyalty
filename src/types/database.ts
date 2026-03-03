// Database types for JBM Cards Loyalty Program

export type UserTier = 'minor_leaguer' | 'rookie' | 'all_star' | 'mvp' | 'hof';
export type TransactionType = 'purchase' | 'bonus' | 'social' | 'referral' | 'credit_redemption' | 'admin_adjustment';
export type SaleStatus = 'upcoming' | 'active' | 'completed';
export type SocialBonusType = 'retweet' | 'tag_potential_buyer' | 'tagged_buyer_purchased' | 'post_received_stack';

export interface User {
  id: string;
  email: string;
  name: string | null;
  discord_handle: string | null;
  twitter_handle: string | null;
  current_points: number;
  lifetime_points: number;
  current_tier: UserTier;
  tier_credits_claimed: Record<string, boolean>;
  consecutive_months_purchased: number;
  last_purchase_month: string | null;
  is_admin: boolean;
  created_at: string;
  updated_at: string;
}

export interface Sale {
  id: string;
  sale_name: string;
  sale_date: string;
  status: SaleStatus;
  created_at: string;
  updated_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  type: TransactionType;
  amount_spent: number;
  points_earned: number;
  description: string | null;
  sale_id: string | null;
  social_bonus_type: SocialBonusType | null;
  created_at: string;
  // Joined data
  user?: Pick<User, 'id' | 'name' | 'email'>;
  sale?: Pick<Sale, 'id' | 'sale_name'>;
}

export interface PointAdjustment {
  id: string;
  user_id: string;
  points: number;
  reason: string;
  admin_id: string;
  created_at: string;
  // Joined data
  user?: Pick<User, 'id' | 'name' | 'email'>;
  admin?: Pick<User, 'id' | 'name' | 'email'>;
}

export interface TierCreditClaim {
  id: string;
  user_id: string;
  tier: UserTier;
  year: number;
  claimed_at: string;
}

export interface SocialBonusClaim {
  id: string;
  user_id: string;
  sale_id: string;
  bonus_type: SocialBonusType;
  claimed_at: string;
}

export interface HOFRecurringCredit {
  id: string;
  user_id: string;
  sale_id: string;
  credit_amount: number;
  applied_at: string;
}

export interface YearlyPointHistory {
  id: string;
  user_id: string;
  year: number;
  final_points: number;
  final_tier: UserTier;
  total_spent: number;
  transactions_count: number;
  archived_at: string;
}

// Tier configuration
export interface TierConfig {
  name: UserTier;
  displayName: string;
  minPoints: number;
  maxPoints: number;
  creditAmount: number;
  perks: string[];
  color: string;
}

export const TIER_CONFIG: TierConfig[] = [
  {
    name: 'minor_leaguer',
    displayName: 'Minor Leaguer',
    minPoints: 0,
    maxPoints: 99,
    creditAmount: 0,
    perks: ['First look at new inventory', 'Free Discord access'],
    color: 'gray',
  },
  {
    name: 'rookie',
    displayName: 'Rookie',
    minPoints: 100,
    maxPoints: 249,
    creditAmount: 5,
    perks: ['$5 stack credit (one-time)', 'Discord pre-claim before sale'],
    color: 'green',
  },
  {
    name: 'all_star',
    displayName: 'All-Star',
    minPoints: 250,
    maxPoints: 499,
    creditAmount: 10,
    perks: ['$10 stack credit (one-time)', 'Discord discount sales access'],
    color: 'blue',
  },
  {
    name: 'mvp',
    displayName: 'MVP',
    minPoints: 500,
    maxPoints: 999,
    creditAmount: 20,
    perks: ['$20 stack credit (one-time)', 'Exclusive sourcing', 'Private claims'],
    color: 'purple',
  },
  {
    name: 'hof',
    displayName: 'Hall of Fame',
    minPoints: 1000,
    maxPoints: Infinity,
    creditAmount: 40,
    perks: ['$40 stack credit (one-time)', '$5 stack credit on EVERY sale'],
    color: 'amber',
  },
];

// Points earning configuration
export interface PointsConfig {
  basePointsPerDollar: number;
  spendingBonusThreshold: number;
  spendingBonusPoints: number;
  bulkClaimThreshold: number;
  bulkClaimBonus: number;
  fastPayBonusHours: number;
  fastPayBonusPoints: number;
  consecutiveMonthBonus: number;
  socialBonuses: {
    retweet: number;
    tag_potential_buyer: number;
    tagged_buyer_purchased: number;
    post_received_stack: number;
  };
}

export const POINTS_CONFIG: PointsConfig = {
  basePointsPerDollar: 1,
  spendingBonusThreshold: 100,
  spendingBonusPoints: 10,
  bulkClaimThreshold: 10,
  bulkClaimBonus: 10,
  fastPayBonusHours: 12,
  fastPayBonusPoints: 10,
  consecutiveMonthBonus: 5,
  socialBonuses: {
    retweet: 5,
    tag_potential_buyer: 5,
    tagged_buyer_purchased: 10,
    post_received_stack: 15,
  },
};
