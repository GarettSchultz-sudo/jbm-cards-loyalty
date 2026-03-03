import { POINTS_CONFIG, TIER_CONFIG } from '../types';
import {
  DollarSign,
  ShoppingCart,
  Clock,
  Calendar,
  Share2,
  Tag,
  Users,
  Camera,
  CheckCircle,
} from 'lucide-react';

export function HowToEarn() {
  return (
    <div className="max-w-4xl">
      {/* Header */}
      <div className="mb-10">
        <p className="text-xs text-[#c41e3a] uppercase tracking-[0.2em] mb-2 font-semibold">Guide</p>
        <h1 className="text-white">How to Earn Points</h1>
      </div>

      {/* Points Overview */}
      <div className="border-2 border-[#c41e3a] bg-[#1a2744] p-8 mb-8">
        <p className="text-xs text-[#c41e3a] uppercase tracking-[0.2em] mb-3 font-semibold">Points System</p>
        <h2 className="text-white mb-4 tracking-wide">Earn on Every Purchase</h2>
        <p className="text-white/50 max-w-xl leading-relaxed">
          Points reset annually on January 1st, but your tier credit history carries over.
          Keep earning to unlock bigger and better rewards.
        </p>
      </div>

      {/* Earning Methods */}
      <div className="border border-white/10 bg-[#1a2744] p-6 mb-8">
        <h2 className="text-white mb-6 tracking-wide">Ways to Earn Points</h2>
        <div className="space-y-px bg-white/10">
          {/* Base Points */}
          <div className="flex items-start gap-6 p-6 bg-[#1a2744]">
            <div className="w-12 h-12 border border-white/20 flex items-center justify-center flex-shrink-0">
              <DollarSign className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-white tracking-wide">Base Points</h3>
                <span className="text-sm font-bold text-[#c41e3a]">1 pt / $1</span>
              </div>
              <p className="text-sm text-white/50">
                Earn {POINTS_CONFIG.basePointsPerDollar} point for every $1 spent
              </p>
              <p className="text-xs text-white/30 mt-2">
                Example: Spend $50 = 50 points
              </p>
            </div>
          </div>

          {/* Spending Bonus */}
          <div className="flex items-start gap-6 p-6 bg-[#1a2744]">
            <div className="w-12 h-12 border border-white/20 flex items-center justify-center flex-shrink-0">
              <ShoppingCart className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-white tracking-wide">Spending Bonus</h3>
                <span className="text-sm font-bold text-[#c41e3a]">+{POINTS_CONFIG.spendingBonusPoints} pts</span>
              </div>
              <p className="text-sm text-white/50">
                Get {POINTS_CONFIG.spendingBonusPoints} bonus points for every ${POINTS_CONFIG.spendingBonusThreshold} spent per sale
              </p>
              <p className="text-xs text-white/30 mt-2">
                Example: Spend $250 = 250 base + 20 bonus = 270 points
              </p>
            </div>
          </div>

          {/* Bulk Claim Bonus */}
          <div className="flex items-start gap-6 p-6 bg-[#1a2744]">
            <div className="w-12 h-12 border border-white/20 flex items-center justify-center flex-shrink-0">
              <Tag className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-white tracking-wide">Bulk Claim Bonus</h3>
                <span className="text-sm font-bold text-[#c41e3a]">+{POINTS_CONFIG.bulkClaimBonus} pts</span>
              </div>
              <p className="text-sm text-white/50">
                Claim {POINTS_CONFIG.bulkClaimThreshold}+ cards in a single sale
              </p>
              <p className="text-xs text-white/30 mt-2">
                Stock up and save!
              </p>
            </div>
          </div>

          {/* Fast Pay Bonus */}
          <div className="flex items-start gap-6 p-6 bg-[#1a2744]">
            <div className="w-12 h-12 border border-white/20 flex items-center justify-center flex-shrink-0">
              <Clock className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-white tracking-wide">Fast Pay Bonus</h3>
                <span className="text-sm font-bold text-[#c41e3a]">+{POINTS_CONFIG.fastPayBonusPoints} pts</span>
              </div>
              <p className="text-sm text-white/50">
                Pay within {POINTS_CONFIG.fastPayBonusHours} hours of invoice
              </p>
              <p className="text-xs text-white/30 mt-2">
                Quick payments get rewarded!
              </p>
            </div>
          </div>

          {/* Consecutive Month Bonus */}
          <div className="flex items-start gap-6 p-6 bg-[#1a2744]">
            <div className="w-12 h-12 border border-white/20 flex items-center justify-center flex-shrink-0">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-white tracking-wide">Monthly Streak</h3>
                <span className="text-sm font-bold text-[#c41e3a]">+{POINTS_CONFIG.consecutiveMonthBonus} pts/mo</span>
              </div>
              <p className="text-sm text-white/50">
                {POINTS_CONFIG.consecutiveMonthBonus} bonus points for each consecutive month you purchase
              </p>
              <p className="text-xs text-white/30 mt-2">
                Example: 3 months in a row = 15 bonus points
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Social Media Bonuses */}
      <div className="border border-white/10 bg-[#1a2744] p-6 mb-8">
        <div className="flex items-center gap-3 mb-6">
          <Share2 className="w-5 h-5 text-white" />
          <h2 className="text-white tracking-wide">Social Media Bonuses</h2>
        </div>
        <p className="text-xs text-white/30 mb-4 tracking-wide">
          Limit one tag/retweet bonus per stack sale
        </p>
        <div className="divide-y divide-white/10">
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center gap-3">
              <Share2 className="w-4 h-4 text-white/40" />
              <span className="text-sm text-white/60">Retweet a sale preview post</span>
            </div>
            <span className="text-sm font-bold text-[#c41e3a]">+{POINTS_CONFIG.socialBonuses.retweet} pts</span>
          </div>

          <div className="flex items-center justify-between py-4">
            <div className="flex items-center gap-3">
              <Tag className="w-4 h-4 text-white/40" />
              <span className="text-sm text-white/60">Tag a potential buyer on a card post</span>
            </div>
            <span className="text-sm font-bold text-[#c41e3a]">+{POINTS_CONFIG.socialBonuses.tag_potential_buyer} pts</span>
          </div>

          <div className="flex items-center justify-between py-4">
            <div className="flex items-center gap-3">
              <Users className="w-4 h-4 text-white/40" />
              <span className="text-sm text-white/60">Tagged buyer actually purchases</span>
            </div>
            <span className="text-sm font-bold text-[#c41e3a]">+{POINTS_CONFIG.socialBonuses.tagged_buyer_purchased} pts</span>
          </div>

          <div className="flex items-center justify-between py-4">
            <div className="flex items-center gap-3">
              <Camera className="w-4 h-4 text-white/40" />
              <span className="text-sm text-white/60">Post received stack and tag JBM</span>
            </div>
            <span className="text-sm font-bold text-[#c41e3a]">+{POINTS_CONFIG.socialBonuses.post_received_stack} pts</span>
          </div>
        </div>
      </div>

      {/* Tier Rewards */}
      <div className="border border-white/10 bg-[#1a2744] p-6 mb-8">
        <h2 className="text-white mb-2 tracking-wide">Tier Rewards</h2>
        <p className="text-sm text-white/40 mb-6">
          Unlock rewards as you earn points throughout the year
        </p>
        <div className="space-y-px bg-white/10">
          {TIER_CONFIG.map((tier) => (
            <div
              key={tier.name}
              className="p-5 bg-[#1a2744]"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-4">
                  <span className={`tier-badge tier-${tier.name}`}>
                    {tier.displayName}
                  </span>
                  <span className="text-xs text-white/40">
                    {tier.minPoints.toLocaleString()}+ pts
                  </span>
                </div>
                {tier.creditAmount > 0 && (
                  <span className="text-sm font-bold text-[#c41e3a]">
                    ${tier.creditAmount} credit
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {tier.perks.map((perk, i) => (
                  <span
                    key={i}
                    className="flex items-center gap-1.5 text-xs text-white/50"
                  >
                    <CheckCircle className="w-3 h-3 text-[#c41e3a]" />
                    {perk}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* FAQ */}
      <div className="border border-white/10 bg-[#1a2744] p-6">
        <h2 className="text-white mb-6 tracking-wide">Frequently Asked Questions</h2>
        <div className="space-y-6">
          <div>
            <h3 className="text-sm font-semibold text-white mb-2">When do points reset?</h3>
            <p className="text-sm text-white/50 leading-relaxed">
              Points reset on January 1st each year. Your tier credit history carries over,
              so you can still claim one-time credits for tiers you've already reached.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-2">Can I claim tier credits more than once?</h3>
            <p className="text-sm text-white/50 leading-relaxed">
              One-time tier credits can only be claimed once per year per tier.
              However, HOF members get a $5 credit on EVERY sale after reaching HOF status!
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-2">What happens to my streak if I skip a month?</h3>
            <p className="text-sm text-white/50 leading-relaxed">
              Your consecutive month streak breaks if you skip a calendar month.
              Start building a new streak with your next purchase!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
