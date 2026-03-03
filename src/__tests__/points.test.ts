/**
 * Tests for JBM Cards Loyalty Points System
 */
import { describe, it, expect } from 'vitest';
import {
  calculateBasePoints,
  calculateSpendingBonus,
  calculateBulkClaimBonus,
  calculateFastPayBonus,
  calculateConsecutiveMonthBonus,
  calculatePurchasePoints,
  getPointsToNextTier,
  getTierProgress,
} from '../lib/points';
import { POINTS_CONFIG } from '../types';

describe('Points Calculation Engine', () => {
  describe('calculateBasePoints', () => {
    it('should calculate 1 point per dollar spent', () => {
      expect(calculateBasePoints(50)).toBe(50);
      expect(calculateBasePoints(100)).toBe(100);
      expect(calculateBasePoints(0)).toBe(0);
    });

    it('should floor decimal amounts', () => {
      expect(calculateBasePoints(49.99)).toBe(49);
      expect(calculateBasePoints(100.99)).toBe(100);
    });
  });

  describe('calculateSpendingBonus', () => {
    it('should give 10 bonus points for every $100 spent', () => {
      expect(calculateSpendingBonus(100)).toBe(10);
      expect(calculateSpendingBonus(250)).toBe(20);
      expect(calculateSpendingBonus(500)).toBe(50);
    });

    it('should return 0 for amounts under $100', () => {
      expect(calculateSpendingBonus(50)).toBe(0);
      expect(calculateSpendingBonus(99)).toBe(0);
    });
  });

  describe('calculateBulkClaimBonus', () => {
    it('should give 10 bonus points for 10+ cards claimed', () => {
      expect(calculateBulkClaimBonus(10)).toBe(POINTS_CONFIG.bulkClaimBonus);
      expect(calculateBulkClaimBonus(15)).toBe(POINTS_CONFIG.bulkClaimBonus);
      expect(calculateBulkClaimBonus(100)).toBe(POINTS_CONFIG.bulkClaimBonus);
    });

    it('should return 0 for less than 10 cards', () => {
      expect(calculateBulkClaimBonus(9)).toBe(0);
      expect(calculateBulkClaimBonus(1)).toBe(0);
    });
  });

  describe('calculateFastPayBonus', () => {
    it('should give 10 bonus points for paying within 12 hours', () => {
      expect(calculateFastPayBonus(1)).toBe(POINTS_CONFIG.fastPayBonusPoints);
      expect(calculateFastPayBonus(12)).toBe(POINTS_CONFIG.fastPayBonusPoints);
    });

    it('should return 0 for payments over 12 hours', () => {
      expect(calculateFastPayBonus(13)).toBe(0);
      expect(calculateFastPayBonus(24)).toBe(0);
      expect(calculateFastPayBonus(48)).toBe(0);
    });
  });

  describe('calculateConsecutiveMonthBonus', () => {
    it('should give 5 points per consecutive month', () => {
      const currentMonth = '2024-03-01';
      const lastMonth = '2024-02-01';

      expect(
        calculateConsecutiveMonthBonus(2, currentMonth, lastMonth)
      ).toBe(15); // 3 months x 5 = 15
    });

    it('should return 0 if same month', () => {
      const currentMonth = '2024-03-01';
      const lastMonth = '2024-03-01';

      expect(
        calculateConsecutiveMonthBonus(2, currentMonth, lastMonth)
      ).toBe(0);
    });

    it('should return 0 if streak is broken', () => {
      const currentMonth = '2024-03-01';
      const lastMonth = '2024-01-01'; // Gap of 1 month

      expect(
        calculateConsecutiveMonthBonus(2, currentMonth, lastMonth)
      ).toBe(0);
    });

    it('should return 0 for first purchase', () => {
      expect(
        calculateConsecutiveMonthBonus(0, '2024-03-01', null)
      ).toBe(0);
    });
  });

  describe('calculatePurchasePoints', () => {
    it('should calculate full purchase points correctly', () => {
      const result = calculatePurchasePoints(150, {
        cardsClaimed: 12,
        hoursToPay: 10,
        consecutiveMonths: 2,
        lastPurchaseMonth: '2024-02-01',
      });

      // Base: 150
      // Spending bonus: 10 (1 x $100)
      // Bulk claim: 10 (12 cards)
      // Fast pay: 10 (<12 hours)
      // Consecutive: 0 (not consecutive month since test uses default current month)
      // Total: 180

      expect(result.basePoints).toBe(150);
      expect(result.spendingBonus).toBe(10);
      expect(result.bulkClaimBonus).toBe(10);
      expect(result.fastPayBonus).toBe(10);
      expect(result.totalPoints).toBe(180);
    });

    it('should return breakdown of all bonuses', () => {
      const result = calculatePurchasePoints(250, {
        cardsClaimed: 15,
        hoursToPay: 8,
      });

      expect(result.breakdown.length).toBeGreaterThan(1);
      expect(result.breakdown[0].type).toBe('base');
    });
  });

  describe('getPointsToNextTier', () => {
    it('should show Rookie as next tier for 50 points', () => {
      const result = getPointsToNextTier(50);
      expect(result.nextTier).toBe('Rookie');
      expect(result.pointsNeeded).toBe(50);
    });

    it('should show All-Star as next tier for 150 points', () => {
      const result = getPointsToNextTier(150);
      expect(result.nextTier).toBe('All-Star');
      expect(result.pointsNeeded).toBe(100);
    });

    it('should show HOF as next tier for 750 points', () => {
      const result = getPointsToNextTier(750);
      expect(result.nextTier).toBe('Hall of Fame');
      expect(result.pointsNeeded).toBe(250);
    });

    it('should return null for max tier', () => {
      const result = getPointsToNextTier(1500);
      expect(result.nextTier).toBeNull();
      expect(result.pointsNeeded).toBe(0);
    });
  });

  describe('getTierProgress', () => {
    it('should return 50% for 50 points in Minor Leaguer', () => {
      expect(getTierProgress(50)).toBe(50);
    });

    it('should return 100% for HOF members', () => {
      expect(getTierProgress(1000)).toBe(100);
      expect(getTierProgress(2000)).toBe(100);
    });

    it('should calculate mid-tier progress correctly', () => {
      // Rookie: 100-250 points range (150 point range)
      // 175 points = 50% through Rookie
      expect(getTierProgress(175)).toBe(50);
    });
  });
});
