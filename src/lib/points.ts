import { POINTS_CONFIG, type SocialBonusType } from '../types';

export interface PointsCalculation {
  basePoints: number;
  spendingBonus: number;
  bulkClaimBonus: number;
  fastPayBonus: number;
  consecutiveMonthBonus: number;
  socialBonus: number;
  totalPoints: number;
  breakdown: PointsBreakdownItem[];
}

export interface PointsBreakdownItem {
  type: string;
  description: string;
  points: number;
}

/**
 * Calculate base points from purchase amount
 * $1 spent = 1 point
 */
export function calculateBasePoints(amountSpent: number): number {
  return Math.floor(amountSpent * POINTS_CONFIG.basePointsPerDollar);
}

/**
 * Calculate spending bonus
 * 10 bonus points for every $100 spent per sale
 */
export function calculateSpendingBonus(amountSpent: number): number {
  const hundreds = Math.floor(amountSpent / POINTS_CONFIG.spendingBonusThreshold);
  return hundreds * POINTS_CONFIG.spendingBonusPoints;
}

/**
 * Calculate bulk claim bonus
 * 10 bonus points for claiming 10+ cards in a single sale
 */
export function calculateBulkClaimBonus(cardsClaimed: number): number {
  return cardsClaimed >= POINTS_CONFIG.bulkClaimThreshold
    ? POINTS_CONFIG.bulkClaimBonus
    : 0;
}

/**
 * Calculate fast pay bonus
 * 10 bonus points for paying within 12 hours of invoice
 */
export function calculateFastPayBonus(hoursToPay: number): number {
  return hoursToPay <= POINTS_CONFIG.fastPayBonusHours
    ? POINTS_CONFIG.fastPayBonusPoints
    : 0;
}

/**
 * Calculate consecutive month bonus
 * 5 bonus points for each consecutive month
 */
export function calculateConsecutiveMonthBonus(
  consecutiveMonths: number,
  currentMonth: string,
  lastPurchaseMonth: string | null
): number {
  // If no previous purchase, streak starts at 1
  if (!lastPurchaseMonth) {
    return 0;
  }

  const lastDate = new Date(lastPurchaseMonth);
  const currentDate = new Date(currentMonth);

  // Check if it's the next consecutive month
  const monthsDiff =
    (currentDate.getFullYear() - lastDate.getFullYear()) * 12 +
    (currentDate.getMonth() - lastDate.getMonth());

  if (monthsDiff === 1) {
    // Consecutive month - bonus based on streak
    return (consecutiveMonths + 1) * POINTS_CONFIG.consecutiveMonthBonus;
  } else if (monthsDiff === 0) {
    // Same month - no additional streak bonus
    return 0;
  }

  // Streak broken
  return 0;
}

/**
 * Calculate social media bonus
 */
export function calculateSocialBonus(bonusType: SocialBonusType): number {
  return POINTS_CONFIG.socialBonuses[bonusType] || 0;
}

/**
 * Full points calculation for a purchase
 */
export function calculatePurchasePoints(
  amountSpent: number,
  options: {
    cardsClaimed?: number;
    hoursToPay?: number;
    consecutiveMonths?: number;
    currentMonth?: string;
    lastPurchaseMonth?: string | null;
  } = {}
): PointsCalculation {
  const {
    cardsClaimed = 1,
    hoursToPay = Infinity,
    consecutiveMonths = 0,
    currentMonth = new Date().toISOString().slice(0, 7),
    lastPurchaseMonth = null,
  } = options;

  const basePoints = calculateBasePoints(amountSpent);
  const spendingBonus = calculateSpendingBonus(amountSpent);
  const bulkClaimBonus = calculateBulkClaimBonus(cardsClaimed);
  const fastPayBonus = calculateFastPayBonus(hoursToPay);
  const consecutiveMonthBonus = calculateConsecutiveMonthBonus(
    consecutiveMonths,
    currentMonth,
    lastPurchaseMonth
  );

  const totalPoints =
    basePoints +
    spendingBonus +
    bulkClaimBonus +
    fastPayBonus +
    consecutiveMonthBonus;

  const breakdown: PointsBreakdownItem[] = [
    { type: 'base', description: `Base points ($${amountSpent.toFixed(2)} spent)`, points: basePoints },
  ];

  if (spendingBonus > 0) {
    breakdown.push({
      type: 'spending_bonus',
      description: `Spending bonus (${Math.floor(amountSpent / 100)} x $100 thresholds)`,
      points: spendingBonus,
    });
  }

  if (bulkClaimBonus > 0) {
    breakdown.push({
      type: 'bulk_claim',
      description: `Bulk claim bonus (${cardsClaimed} cards)`,
      points: bulkClaimBonus,
    });
  }

  if (fastPayBonus > 0) {
    breakdown.push({
      type: 'fast_pay',
      description: `Fast pay bonus (${hoursToPay} hours)`,
      points: fastPayBonus,
    });
  }

  if (consecutiveMonthBonus > 0) {
    breakdown.push({
      type: 'consecutive_month',
      description: `Consecutive month streak (${consecutiveMonths + 1} months)`,
      points: consecutiveMonthBonus,
    });
  }

  return {
    basePoints,
    spendingBonus,
    bulkClaimBonus,
    fastPayBonus,
    consecutiveMonthBonus,
    socialBonus: 0,
    totalPoints,
    breakdown,
  };
}

/**
 * Points needed to reach next tier
 */
export function getPointsToNextTier(currentPoints: number): {
  nextTier: string | null;
  pointsNeeded: number;
} {
  const thresholds = [
    { tier: 'Rookie', minPoints: 100 },
    { tier: 'All-Star', minPoints: 250 },
    { tier: 'MVP', minPoints: 500 },
    { tier: 'Hall of Fame', minPoints: 1000 },
  ];

  for (const threshold of thresholds) {
    if (currentPoints < threshold.minPoints) {
      return {
        nextTier: threshold.tier,
        pointsNeeded: threshold.minPoints - currentPoints,
      };
    }
  }

  return { nextTier: null, pointsNeeded: 0 };
}

/**
 * Calculate progress percentage to next tier
 */
export function getTierProgress(currentPoints: number): number {
  const { nextTier } = getPointsToNextTier(currentPoints);

  if (!nextTier) return 100;

  const thresholds: Record<string, { min: number; max: number }> = {
    'Minor Leaguer': { min: 0, max: 100 },
    'Rookie': { min: 100, max: 250 },
    'All-Star': { min: 250, max: 500 },
    'MVP': { min: 500, max: 1000 },
    'Hall of Fame': { min: 1000, max: 1000 },
  };

  const currentTierRange = thresholds[
    Object.entries(thresholds).find(
      ([_, range]) => currentPoints >= range.min && currentPoints < range.max
    )?.[0] || 'Minor Leaguer'
  ];

  if (!currentTierRange) return 100;

  const range = currentTierRange.max - currentTierRange.min;
  const progress = currentPoints - currentTierRange.min;

  return Math.min(100, Math.round((progress / range) * 100));
}
