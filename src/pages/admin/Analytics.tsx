import { useState, useEffect } from 'react';
import { getAllUsers, getAllTransactions } from '../../lib/supabase';
import { type User, type Transaction, TIER_CONFIG } from '../../types';
import {
  TrendingUp,
  Users,
  Trophy,
  DollarSign,
  Calendar,
} from 'lucide-react';

export function AdminAnalytics() {
  const [users, setUsers] = useState<User[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [_loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [usersData, txData] = await Promise.all([getAllUsers(), getAllTransactions(500)]);
      setUsers(usersData || []);
      setTransactions(txData || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalPoints = users.reduce((sum, u) => sum + u.current_points, 0);
  const totalLifetime = users.reduce((sum, u) => sum + u.lifetime_points, 0);
  const totalSpent = transactions
    .filter((t) => t.type === 'purchase')
    .reduce((sum, t) => sum + Number(t.amount_spent), 0);

  const tierDistribution = TIER_CONFIG.map((tier) => ({
    tier: tier.displayName,
    count: users.filter((u) => u.current_tier === tier.name).length,
    percentage: Math.round(
      (users.filter((u) => u.current_tier === tier.name).length / users.length) * 100
    ) || 0,
  }));

  const topUsers = [...users]
    .sort((a, b) => b.current_points - a.current_points)
    .slice(0, 10);

  const monthlySpending = Array.from({ length: 6 }, (_, i) => {
    const date = new Date();
    date.setMonth(date.getMonth() - i);
    const month = date.toLocaleString('default', { month: 'short' });
    const year = date.getFullYear();

    const monthTotal = transactions
      .filter((t) => {
        const txDate = new Date(t.created_at);
        return (
          t.type === 'purchase' &&
          txDate.getMonth() === date.getMonth() &&
          txDate.getFullYear() === year
        );
      })
      .reduce((sum, t) => sum + Number(t.amount_spent), 0);

    return { month, total: monthTotal };
  }).reverse();

  const maxMonthlySpending = Math.max(...monthlySpending.map((m) => m.total), 1);

  return (
    <div className="max-w-5xl">
      {/* Header */}
      <div className="mb-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#737373] mb-2">Admin</p>
        <h1 className="text-[#171717]">Analytics Dashboard</h1>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-4 gap-px bg-[#D4D4D4] mb-8">
        <div className="bg-white p-6">
          <div className="flex items-center gap-3 mb-3">
            <Users className="w-5 h-5 text-[#737373]" />
            <span className="text-xs font-semibold uppercase tracking-wider text-[#737373]">Users</span>
          </div>
          <p className="text-3xl font-bold text-[#171717]">{users.length}</p>
        </div>

        <div className="bg-white p-6">
          <div className="flex items-center gap-3 mb-3">
            <TrendingUp className="w-5 h-5 text-[#9F1239]" />
            <span className="text-xs font-semibold uppercase tracking-wider text-[#737373]">Active</span>
          </div>
          <p className="text-3xl font-bold text-[#9F1239]">{totalPoints.toLocaleString()}</p>
        </div>

        <div className="bg-white p-6">
          <div className="flex items-center gap-3 mb-3">
            <Trophy className="w-5 h-5 text-[#737373]" />
            <span className="text-xs font-semibold uppercase tracking-wider text-[#737373]">Lifetime</span>
          </div>
          <p className="text-3xl font-bold text-[#171717]">{totalLifetime.toLocaleString()}</p>
        </div>

        <div className="bg-white p-6">
          <div className="flex items-center gap-3 mb-3">
            <DollarSign className="w-5 h-5 text-[#737373]" />
            <span className="text-xs font-semibold uppercase tracking-wider text-[#737373]">Revenue</span>
          </div>
          <p className="text-3xl font-bold text-[#171717]">${totalSpent.toLocaleString()}</p>
        </div>
      </div>

      {/* Tier Distribution & Top Users */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Tier Distribution */}
        <div className="border border-[#D4D4D4] bg-white p-6">
          <h2 className="text-[#171717] mb-6">Tier Distribution</h2>
          <div className="space-y-4">
            {tierDistribution.map((tier) => (
              <div key={tier.tier}>
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-[#404040]">{tier.tier}</span>
                  <span className="text-[#737373]">
                    {tier.count} ({tier.percentage}%)
                  </span>
                </div>
                <div className="h-2 bg-[#F5F5F5]">
                  <div
                    className="h-full bg-[#171717] transition-all duration-500"
                    style={{ width: `${tier.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Users */}
        <div className="border border-[#D4D4D4] bg-white p-6">
          <h2 className="text-[#171717] mb-6">Top Users This Year</h2>
          <div className="space-y-px bg-[#D4D4D4]">
            {topUsers.map((user, index) => (
              <div
                key={user.id}
                className="flex items-center justify-between p-4 bg-white"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-8 h-8 border flex items-center justify-center font-bold text-sm ${
                      index === 0
                        ? 'border-[#FCD34D] text-[#92400E] bg-[#FFFBEB]'
                        : index === 1
                        ? 'border-[#D4D4D4] text-[#737373]'
                        : index === 2
                        ? 'border-[#D4D4D4] text-[#737373] bg-[#F5F5F5]'
                        : 'border-[#D4D4D4] text-[#737373]'
                    }`}
                  >
                    {index + 1}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[#171717]">{user.name || user.email}</p>
                    <p className="text-xs text-[#737373]">{user.email}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-[#9F1239]">{user.current_points.toLocaleString()}</p>
                  <p className="text-xs text-[#737373]">points</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Monthly Spending Trend */}
      <div className="border border-[#D4D4D4] bg-white p-6 mb-8">
        <h2 className="text-[#171717] mb-6">Monthly Spending Trend</h2>
        <div className="flex items-end gap-4 h-48">
          {monthlySpending.map((month, index) => (
            <div key={index} className="flex-1 flex flex-col items-center gap-2">
              <div className="w-full bg-[#F5F5F5] flex-1 flex items-end">
                <div
                  className="w-full bg-[#171717] transition-all duration-500"
                  style={{ height: `${(month.total / maxMonthlySpending) * 100}%` }}
                />
              </div>
              <div className="text-center">
                <p className="text-xs text-[#737373]">{month.month}</p>
                <p className="text-sm font-semibold text-[#171717]">${month.total.toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Annual Reset Info */}
      <div className="border-2 border-[#171717] p-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 border border-[#171717] flex items-center justify-center flex-shrink-0">
            <Calendar className="w-5 h-5 text-[#171717]" />
          </div>
          <div>
            <h3 className="text-[#171717] font-semibold">Annual Points Reset</h3>
            <p className="text-sm text-[#737373] mt-1">
              Points reset annually on January 1st. Run the annual reset function to archive the
              previous year's data and zero out current points.
            </p>
            <p className="text-xs text-[#737373] mt-3">
              Use the SQL function: <code className="bg-[#F5F5F5] px-2 py-1 border border-[#D4D4D4]">SELECT perform_annual_reset();</code>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
