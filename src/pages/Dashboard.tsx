import { useAuth } from '../hooks/useAuth';
import { getTierProgressInfo } from '../lib/tiers';
import { getPointsToNextTier } from '../lib/points';
import { TIER_CONFIG } from '../types';
import { ChevronRight, TrendingUp, Gift, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Dashboard() {
  const { profile, refreshProfile } = useAuth();

  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-white/40">Loading...</div>
      </div>
    );
  }

  const progressInfo = getTierProgressInfo(profile.current_points);
  const nextTierInfo = getPointsToNextTier(profile.current_points);
  const tierConfig = TIER_CONFIG.find(t => t.name === profile.current_tier);

  return (
    <div className="max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-10">
        <div>
          <p className="text-xs text-[#c41e3a] uppercase tracking-[0.2em] mb-2 font-semibold">Dashboard</p>
          <h1 className="text-white">Welcome back, {profile.name?.split(' ')[0] || 'Collector'}</h1>
        </div>
        <button onClick={refreshProfile} className="btn btn-secondary text-sm py-2 px-4">
          Refresh
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-px bg-white/10 mb-8">
        <div className="bg-[#1a2744] p-6">
          <div className="flex items-center gap-3 mb-3">
            <TrendingUp className="w-5 h-5 text-[#c41e3a]" />
            <span className="text-xs text-white/40 uppercase tracking-[0.15em]">Current Points</span>
          </div>
          <p className="text-3xl font-bold text-white" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>
            {profile.current_points.toLocaleString()}
          </p>
          <p className="text-xs text-white/30 mt-1">This year</p>
        </div>

        <div className="bg-[#1a2744] p-6">
          <div className="flex items-center gap-3 mb-3">
            <Trophy className="w-5 h-5 text-white/40" />
            <span className="text-xs text-white/40 uppercase tracking-[0.15em]">Lifetime Points</span>
          </div>
          <p className="text-3xl font-bold text-white" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>
            {profile.lifetime_points.toLocaleString()}
          </p>
          <p className="text-xs text-white/30 mt-1">All time</p>
        </div>

        <div className="bg-[#1a2744] p-6">
          <div className="flex items-center gap-3 mb-3">
            <Gift className="w-5 h-5 text-white/40" />
            <span className="text-xs text-white/40 uppercase tracking-[0.15em]">Current Tier</span>
          </div>
          <span className={`tier-badge tier-${profile.current_tier.replace('_', '-')}`}>
            {progressInfo.currentTier.displayName}
          </span>
          <p className="text-xs text-white/30 mt-2">
            {profile.consecutive_months_purchased} month streak
          </p>
        </div>
      </div>

      {/* Tier Progress */}
      <div className="border border-white/10 bg-[#1a2744] p-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white tracking-wide">Tier Progress</h3>
          {progressInfo.nextTier && (
            <span className="text-sm text-white/40">
              {nextTierInfo.pointsNeeded} pts to {progressInfo.nextTier.displayName}
            </span>
          )}
        </div>

        {progressInfo.nextTier ? (
          <>
            <div className="progress-track mb-3">
              <div
                className="progress-fill"
                style={{ width: `${progressInfo.progress}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-white/40">
              <span>{progressInfo.currentTier.displayName}</span>
              <span>{progressInfo.progress}%</span>
              <span>{progressInfo.nextTier?.displayName}</span>
            </div>
          </>
        ) : (
          <div className="text-center py-4 border border-[#c41e3a] bg-[#c41e3a]/10">
            <p className="text-[#c41e3a] font-semibold">You've reached Hall of Fame!</p>
            <p className="text-white/50 text-sm">Enjoy your elite benefits</p>
          </div>
        )}
      </div>

      {/* Perks */}
      <div className="border border-white/10 bg-[#1a2744] p-6 mb-8">
        <h3 className="text-white mb-4 tracking-wide">Your Unlocked Perks</h3>
        <div className="grid md:grid-cols-2 gap-px bg-white/10">
          {tierConfig?.perks.map((perk, index) => (
            <div key={index} className="flex items-center gap-3 p-4 bg-[#1a2744]">
              <div className="w-5 h-5 border border-[#c41e3a] flex items-center justify-center flex-shrink-0">
                <svg className="w-3 h-3 text-[#c41e3a]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <span className="text-sm text-white/70">{perk}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Tier Overview */}
      <div className="border border-white/10 bg-[#1a2744] p-6 mb-8">
        <h3 className="text-white mb-4 tracking-wide">Tier Overview</h3>
        <div className="space-y-px bg-white/10">
          {TIER_CONFIG.map((tier) => {
            const isCurrentTier = tier.name === profile.current_tier;

            return (
              <div
                key={tier.name}
                className={`flex items-center justify-between p-4 ${
                  isCurrentTier ? 'bg-[#c41e3a]/10' : 'bg-[#1a2744]'
                }`}
              >
                <div className="flex items-center gap-4">
                  <span className={`tier-badge tier-${tier.name}`}>
                    {tier.displayName}
                  </span>
                  <span className="text-xs text-white/40">
                    {tier.minPoints.toLocaleString()}+ pts
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  {tier.creditAmount > 0 && (
                    <span className="text-sm text-[#c41e3a] font-semibold">
                      ${tier.creditAmount} credit
                    </span>
                  )}
                  {isCurrentTier && (
                    <span className="text-xs font-semibold uppercase tracking-[0.15em] text-[#c41e3a]">
                      Current
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid md:grid-cols-2 gap-px bg-white/10">
        <Link to="/history" className="flex items-center justify-between p-6 bg-[#1a2744] hover:bg-[#243555] transition-colors group">
          <div>
            <p className="font-semibold text-white">View History</p>
            <p className="text-sm text-white/40">See all your transactions</p>
          </div>
          <ChevronRight className="w-5 h-5 text-white/20 group-hover:text-white transition-colors" />
        </Link>

        <Link to="/how-to-earn" className="flex items-center justify-between p-6 bg-[#1a2744] hover:bg-[#243555] transition-colors group">
          <div>
            <p className="font-semibold text-white">How to Earn Points</p>
            <p className="text-sm text-white/40">Learn all earning methods</p>
          </div>
          <ChevronRight className="w-5 h-5 text-white/20 group-hover:text-white transition-colors" />
        </Link>
      </div>
    </div>
  );
}
