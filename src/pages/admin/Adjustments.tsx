import { useState, useEffect } from 'react';
import { supabase, getAllUsers, getAllTransactions } from '../../lib/supabase';
import { type User, type Transaction, type SocialBonusType } from '../../types';
import { POINTS_CONFIG } from '../../types';
import { Plus, Share2, X } from 'lucide-react';

export function AdminAdjustments() {
  const [users, setUsers] = useState<User[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdjustmentModal, setShowAdjustmentModal] = useState(false);
  const [showSocialModal, setShowSocialModal] = useState(false);

  const [adjustmentForm, setAdjustmentForm] = useState({
    user_id: '',
    points: 0,
    reason: '',
  });

  const [socialForm, setSocialForm] = useState({
    user_id: '',
    bonus_type: 'retweet' as SocialBonusType,
    description: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [usersData, txData] = await Promise.all([getAllUsers(), getAllTransactions(50)]);
      setUsers(usersData || []);
      setTransactions(txData || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const createAdjustment = async () => {
    if (!adjustmentForm.user_id || !adjustmentForm.reason) return;

    try {
      const { error: adjError } = await supabase.from('point_adjustments').insert({
        user_id: adjustmentForm.user_id,
        points: adjustmentForm.points,
        reason: adjustmentForm.reason,
        admin_id: (await supabase.auth.getUser()).data.user?.id,
      });

      if (adjError) throw adjError;

      const { error: txError } = await supabase.from('transactions').insert({
        user_id: adjustmentForm.user_id,
        type: 'admin_adjustment',
        points_earned: adjustmentForm.points,
        description: adjustmentForm.reason,
      });

      if (txError) throw txError;

      const user = users.find((u) => u.id === adjustmentForm.user_id);
      if (user) {
        const newPoints = Math.max(0, user.current_points + adjustmentForm.points);
        const newLifetime = adjustmentForm.points > 0
          ? user.lifetime_points + adjustmentForm.points
          : user.lifetime_points;

        await supabase
          .from('users')
          .update({
            current_points: newPoints,
            lifetime_points: newLifetime,
          })
          .eq('id', adjustmentForm.user_id);
      }

      setAdjustmentForm({ user_id: '', points: 0, reason: '' });
      setShowAdjustmentModal(false);
      loadData();
    } catch (error) {
      console.error('Error creating adjustment:', error);
    }
  };

  const createSocialBonus = async () => {
    if (!socialForm.user_id) return;

    try {
      const points = POINTS_CONFIG.socialBonuses[socialForm.bonus_type];

      const { error: txError } = await supabase.from('transactions').insert({
        user_id: socialForm.user_id,
        type: 'social',
        points_earned: points,
        description: socialForm.description || `Social bonus: ${socialForm.bonus_type.replace(/_/g, ' ')}`,
        social_bonus_type: socialForm.bonus_type,
      });

      if (txError) throw txError;

      const user = users.find((u) => u.id === socialForm.user_id);
      if (user) {
        await supabase
          .from('users')
          .update({
            current_points: user.current_points + points,
            lifetime_points: user.lifetime_points + points,
          })
          .eq('id', socialForm.user_id);
      }

      setSocialForm({ user_id: '', bonus_type: 'retweet', description: '' });
      setShowSocialModal(false);
      loadData();
    } catch (error) {
      console.error('Error creating social bonus:', error);
    }
  };

  return (
    <div className="max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-10">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#737373] mb-2">Admin</p>
          <h1 className="text-[#171717]">Points Adjustments</h1>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowSocialModal(true)} className="btn btn-secondary flex items-center gap-2 text-sm">
            <Share2 className="w-4 h-4" />
            Social Bonus
          </button>
          <button onClick={() => setShowAdjustmentModal(true)} className="btn text-sm" style={{ backgroundColor: '#9F1239', color: 'white', borderColor: '#9F1239' }}>
            <Plus className="w-4 h-4" />
            Add Adjustment
          </button>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="border border-[#D4D4D4] bg-white">
        <div className="p-6 border-b border-[#D4D4D4]">
          <h2 className="text-[#171717]">Recent Transactions</h2>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-[#737373]">Loading...</div>
          </div>
        ) : (
          <div className="divide-y divide-[#D4D4D4]">
            {transactions.slice(0, 20).map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between p-5 hover:bg-[#F5F5F5] transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-10 h-10 border flex items-center justify-center text-sm font-bold ${
                      tx.points_earned >= 0
                        ? 'border-[#9F1239] text-[#9F1239]'
                        : 'border-[#171717] text-[#171717]'
                    }`}
                  >
                    {tx.points_earned >= 0 ? '+' : '-'}
                  </div>
                  <div>
                    <p className="text-sm text-[#171717]">{tx.description || tx.type}</p>
                    <p className="text-xs text-[#737373]">
                      {tx.user?.name || tx.user?.email} · {new Date(tx.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <span
                  className={`text-sm font-bold ${
                    tx.points_earned >= 0 ? 'text-[#9F1239]' : 'text-[#171717]'
                  }`}
                >
                  {tx.points_earned >= 0 ? '+' : ''}{tx.points_earned} pts
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Adjustment Modal */}
      {showAdjustmentModal && (
        <div className="fixed inset-0 bg-black/20 flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-[#171717] w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-[#D4D4D4]">
              <h3 className="text-[#171717]">Add Point Adjustment</h3>
              <button onClick={() => setShowAdjustmentModal(false)} className="text-[#737373] hover:text-[#171717]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="label">Select User</label>
                <select
                  value={adjustmentForm.user_id}
                  onChange={(e) => setAdjustmentForm({ ...adjustmentForm, user_id: e.target.value })}
                  className="input"
                >
                  <option value="">Choose a user...</option>
                  {users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name || user.email}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Points (+ or -)</label>
                <input
                  type="number"
                  value={adjustmentForm.points}
                  onChange={(e) => setAdjustmentForm({ ...adjustmentForm, points: parseInt(e.target.value) })}
                  placeholder="e.g., 50 or -25"
                  className="input"
                />
              </div>

              <div>
                <label className="label">Reason</label>
                <textarea
                  value={adjustmentForm.reason}
                  onChange={(e) => setAdjustmentForm({ ...adjustmentForm, reason: e.target.value })}
                  placeholder="Explain the adjustment..."
                  rows={3}
                  className="input"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 p-6 border-t border-[#D4D4D4]">
              <button onClick={() => setShowAdjustmentModal(false)} className="btn btn-secondary text-sm">
                Cancel
              </button>
              <button onClick={createAdjustment} className="btn text-sm" style={{ backgroundColor: '#9F1239', color: 'white', borderColor: '#9F1239' }}>
                Apply Adjustment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Social Bonus Modal */}
      {showSocialModal && (
        <div className="fixed inset-0 bg-black/20 flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-[#171717] w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-[#D4D4D4]">
              <h3 className="text-[#171717]">Award Social Bonus</h3>
              <button onClick={() => setShowSocialModal(false)} className="text-[#737373] hover:text-[#171717]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="label">Select User</label>
                <select
                  value={socialForm.user_id}
                  onChange={(e) => setSocialForm({ ...socialForm, user_id: e.target.value })}
                  className="input"
                >
                  <option value="">Choose a user...</option>
                  {users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name || user.email}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Bonus Type</label>
                <select
                  value={socialForm.bonus_type}
                  onChange={(e) => setSocialForm({ ...socialForm, bonus_type: e.target.value as SocialBonusType })}
                  className="input"
                >
                  <option value="retweet">Retweet (+{POINTS_CONFIG.socialBonuses.retweet} pts)</option>
                  <option value="tag_potential_buyer">
                    Tag Potential Buyer (+{POINTS_CONFIG.socialBonuses.tag_potential_buyer} pts)
                  </option>
                  <option value="tagged_buyer_purchased">
                    Tagged Buyer Purchased (+{POINTS_CONFIG.socialBonuses.tagged_buyer_purchased} pts)
                  </option>
                  <option value="post_received_stack">
                    Post Received Stack (+{POINTS_CONFIG.socialBonuses.post_received_stack} pts)
                  </option>
                </select>
              </div>

              <div>
                <label className="label">Description (Optional)</label>
                <input
                  type="text"
                  value={socialForm.description}
                  onChange={(e) => setSocialForm({ ...socialForm, description: e.target.value })}
                  placeholder="e.g., Tweet link or description"
                  className="input"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 p-6 border-t border-[#D4D4D4]">
              <button onClick={() => setShowSocialModal(false)} className="btn btn-secondary text-sm">
                Cancel
              </button>
              <button onClick={createSocialBonus} className="btn text-sm" style={{ backgroundColor: '#9F1239', color: 'white', borderColor: '#9F1239' }}>
                Award Bonus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
