import { useState, useEffect } from 'react';
import { getAllUsers } from '../../lib/supabase';
import { type User, TIER_CONFIG } from '../../types';
import { Search, Download, ChevronRight, Users as UsersIcon, TrendingUp } from 'lucide-react';

export function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTier, setSelectedTier] = useState<string>('all');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const data = await getAllUsers();
      setUsers(data || []);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTier = selectedTier === 'all' || user.current_tier === selectedTier;
    return matchesSearch && matchesTier;
  });

  const exportToCSV = () => {
    const headers = ['Name', 'Email', 'Current Points', 'Lifetime Points', 'Tier', 'Consecutive Months'];
    const rows = filteredUsers.map((user) => [
      user.name || '',
      user.email,
      user.current_points,
      user.lifetime_points,
      user.current_tier,
      user.consecutive_months_purchased,
    ]);

    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jbm-users-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalPoints = users.reduce((sum, u) => sum + u.current_points, 0);
  const tierDistribution = TIER_CONFIG.map((tier) => ({
    tier: tier.name,
    displayName: tier.displayName,
    count: users.filter((u) => u.current_tier === tier.name).length,
  }));

  return (
    <div className="max-w-6xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-10">
        <div>
          <p className="text-xs text-[#c41e3a] uppercase tracking-[0.2em] mb-2 font-semibold">Admin</p>
          <h1 className="text-white">User Management</h1>
        </div>
        <button onClick={exportToCSV} className="btn btn-secondary flex items-center gap-2 text-sm">
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-px bg-white/10 mb-8">
        <div className="bg-[#1a2744] p-6">
          <div className="flex items-center gap-3 mb-3">
            <UsersIcon className="w-5 h-5 text-white/40" />
            <span className="text-xs text-white/40 uppercase tracking-[0.15em]">Total Users</span>
          </div>
          <p className="text-3xl font-bold text-white" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>{users.length}</p>
        </div>

        <div className="bg-[#1a2744] p-6">
          <div className="flex items-center gap-3 mb-3">
            <TrendingUp className="w-5 h-5 text-[#c41e3a]" />
            <span className="text-xs text-white/40 uppercase tracking-[0.15em]">Total Points</span>
          </div>
          <p className="text-3xl font-bold text-[#c41e3a]" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>{totalPoints.toLocaleString()}</p>
        </div>

        <div className="bg-[#1a2744] p-6">
          <span className="text-xs text-white/40 uppercase tracking-[0.15em] block mb-3">Tier Distribution</span>
          <div className="flex flex-wrap gap-2">
            {tierDistribution.map((t) => (
              <span key={t.tier} className={`tier-badge tier-${t.tier}`}>
                {t.displayName}: {t.count}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="border border-white/10 bg-[#1a2744] p-4 mb-8">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input pl-11"
            />
          </div>
          <select
            value={selectedTier}
            onChange={(e) => setSelectedTier(e.target.value)}
            className="input w-full md:w-48"
          >
            <option value="all">All Tiers</option>
            {TIER_CONFIG.map((tier) => (
              <option key={tier.name} value={tier.name}>
                {tier.displayName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="border border-white/10 bg-[#1a2744]">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-white/40">Loading...</div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Tier</th>
                  <th className="text-right">Points</th>
                  <th className="text-right">Lifetime</th>
                  <th className="text-center">Streak</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <p className="font-medium text-white">{user.name || 'No name'}</p>
                      <p className="text-xs text-white/40">{user.email}</p>
                    </td>
                    <td>
                      <span className={`tier-badge tier-${user.current_tier}`}>
                        {TIER_CONFIG.find((t) => t.name === user.current_tier)?.displayName}
                      </span>
                    </td>
                    <td className="text-right">
                      <span className="font-semibold text-[#c41e3a]">{user.current_points.toLocaleString()}</span>
                    </td>
                    <td className="text-right">
                      <span className="text-white/50">{user.lifetime_points.toLocaleString()}</span>
                    </td>
                    <td className="text-center">
                      <span className="text-white/50">{user.consecutive_months_purchased} mo</span>
                    </td>
                    <td className="text-right">
                      <button className="text-white/20 hover:text-white transition-colors">
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && filteredUsers.length === 0 && (
          <div className="text-center py-16">
            <p className="text-white/40">No users found</p>
          </div>
        )}
      </div>
    </div>
  );
}
