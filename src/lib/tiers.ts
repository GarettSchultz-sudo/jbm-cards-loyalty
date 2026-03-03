import { type UserTier, TIER_CONFIG, type TierConfig } from '../types';

/**
 * Get tier configuration by tier name
 */
export function getTierConfig(tier: UserTier): TierConfig {
  return TIER_CONFIG.find((t) => t.name === tier) || TIER_CONFIG[0];
}

/**
 * Determine tier from points
 */
export function getTierFromPoints(points: number): UserTier {
  if (points >= 1000) return 'hof';
  if (points >= 500) return 'mvp';
  if (points >= 250) return 'all_star';
  if (points >= 100) return 'rookie';
  return 'minor_leaguer';
}

/**
 * Check if tier upgrade is available
 */
export function checkTierUpgrade(
  currentTier: UserTier,
  newPoints: number
): { upgraded: boolean; newTier: UserTier | null } {
  const newTier = getTierFromPoints(newPoints);
  const tierOrder: UserTier[] = ['minor_leaguer', 'rookie', 'all_star', 'mvp', 'hof'];

  const currentIndex = tierOrder.indexOf(currentTier);
  const newIndex = tierOrder.indexOf(newTier);

  if (newIndex > currentIndex) {
    return { upgraded: true, newTier };
  }

  return { upgraded: false, newTier: null };
}

/**
 * Check if user can claim tier credit
 */
export function canClaimTierCredit(
  tier: UserTier,
  tierCreditsClaimed: Record<string, boolean>,
  currentYear: number = new Date().getFullYear()
): boolean {
  // Minor Leaguer has no credit to claim
  if (tier === 'minor_leaguer') return false;

  const key = `${tier}_${currentYear}`;
  return !tierCreditsClaimed[key];
}

/**
 * Get available tier credits for a user
 */
export function getAvailableTierCredits(
  currentTier: UserTier,
  tierCreditsClaimed: Record<string, boolean>,
  currentYear: number = new Date().getFullYear()
): { tier: UserTier; amount: number; available: boolean }[] {
  const tierOrder: UserTier[] = ['rookie', 'all_star', 'mvp', 'hof'];
  const currentIndex = tierOrder.indexOf(currentTier);

  return tierOrder.map((tier, index) => {
    const config = getTierConfig(tier);
    const key = `${tier}_${currentYear}`;

    return {
      tier,
      amount: config.creditAmount,
      available: index <= currentIndex && !tierCreditsClaimed[key],
    };
  });
}

/**
 * Get HOF recurring credit amount per sale
 */
export function getHOFRecurringCredit(isHOF: boolean): number {
  return isHOF ? 5 : 0;
}

/**
 * Get tier display name
 */
export function getTierDisplayName(tier: UserTier): string {
  const config = getTierConfig(tier);
  return config.displayName;
}

/**
 * Get tier color class
 */
export function getTierColorClass(tier: UserTier): string {
  const colorMap: Record<UserTier, string> = {
    minor_leaguer: 'text-gray-400',
    rookie: 'text-green-400',
    all_star: 'text-blue-400',
    mvp: 'text-purple-400',
    hof: 'text-amber-400',
  };
  return colorMap[tier];
}

/**
 * Get tier badge class
 */
export function getTierBadgeClass(tier: UserTier): string {
  const badgeMap: Record<UserTier, string> = {
    minor_leaguer: 'tier-minor_leaguer',
    rookie: 'tier-rookie',
    all_star: 'tier-all_star',
    mvp: 'tier-mvp',
    hof: 'tier-hof',
  };
  return badgeMap[tier];
}

/**
 * Get tier progress info
 */
export function getTierProgressInfo(currentPoints: number): {
  currentTier: TierConfig;
  nextTier: TierConfig | null;
  progress: number;
  pointsToNext: number;
} {
  const currentTierName = getTierFromPoints(currentPoints);
  const currentTier = getTierConfig(currentTierName);
  const currentIndex = TIER_CONFIG.findIndex((t) => t.name === currentTierName);
  const nextTier = currentIndex < TIER_CONFIG.length - 1 ? TIER_CONFIG[currentIndex + 1] : null;

  let progress = 0;
  let pointsToNext = 0;

  if (nextTier) {
    const range = nextTier.minPoints - currentTier.minPoints;
    const progress_points = currentPoints - currentTier.minPoints;
    progress = Math.min(100, Math.round((progress_points / range) * 100));
    pointsToNext = nextTier.minPoints - currentPoints;
  } else {
    progress = 100;
    pointsToNext = 0;
  }

  return {
    currentTier,
    nextTier,
    progress,
    pointsToNext,
  };
}

/**
 * Format tier perks for display
 */
export function formatTierPerks(tier: UserTier): string[] {
  const config = getTierConfig(tier);
  return config.perks;
}

/**
 * Calculate total potential credits for a user
 */
export function calculateTotalAvailableCredits(
  currentTier: UserTier,
  tierCreditsClaimed: Record<string, boolean>,
  _isHOF: boolean,
  currentYear: number = new Date().getFullYear()
): number {
  let total = 0;

  // Add one-time tier credits
  const availableCredits = getAvailableTierCredits(currentTier, tierCreditsClaimed, currentYear);
  for (const credit of availableCredits) {
    if (credit.available) {
      total += credit.amount;
    }
  }

  return total;
}
