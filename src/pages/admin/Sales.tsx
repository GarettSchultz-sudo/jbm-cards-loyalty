import { useState, useEffect } from 'react';
import { supabase, getAllSales } from '../../lib/supabase';
import { type Sale, type User, type SaleStatus } from '../../types';
import { calculatePurchasePoints } from '../../lib/points';
import {
  Plus,
  ShoppingCart,
  Calendar,
  Gift,
  CheckCircle,
  Clock,
  AlertCircle,
  X,
} from 'lucide-react';

interface PurchaseFormData {
  user_id: string;
  sale_id: string;
  amount_spent: number;
  cards_claimed: number;
  hours_to_pay: number;
  is_fast_pay: boolean;
}

export function AdminSales() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewSaleModal, setShowNewSaleModal] = useState(false);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [selectedSaleId, setSelectedSaleId] = useState<string | null>(null);

  const [newSale, setNewSale] = useState({ sale_name: '', sale_date: '' });

  const [purchaseForm, setPurchaseForm] = useState<PurchaseFormData>({
    user_id: '',
    sale_id: '',
    amount_spent: 0,
    cards_claimed: 1,
    hours_to_pay: 24,
    is_fast_pay: false,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [salesData, usersData] = await Promise.all([getAllSales(), supabase.from('users').select('*')]);
      setSales(salesData || []);
      setUsers(usersData.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const createSale = async () => {
    if (!newSale.sale_name || !newSale.sale_date) return;

    try {
      const { error } = await supabase.from('sales').insert({
        sale_name: newSale.sale_name,
        sale_date: newSale.sale_date,
        status: 'upcoming',
      });

      if (error) throw error;

      setNewSale({ sale_name: '', sale_date: '' });
      setShowNewSaleModal(false);
      loadData();
    } catch (error) {
      console.error('Error creating sale:', error);
    }
  };

  const updateSaleStatus = async (saleId: string, status: SaleStatus) => {
    try {
      const { error } = await supabase.from('sales').update({ status }).eq('id', saleId);
      if (error) throw error;
      loadData();
    } catch (error) {
      console.error('Error updating sale:', error);
    }
  };

  const recordPurchase = async () => {
    if (!purchaseForm.user_id || !selectedSaleId || purchaseForm.amount_spent <= 0) return;

    try {
      const user = users.find((u) => u.id === purchaseForm.user_id);
      if (!user) return;

      const pointsCalc = calculatePurchasePoints(purchaseForm.amount_spent, {
        cardsClaimed: purchaseForm.cards_claimed,
        hoursToPay: purchaseForm.is_fast_pay ? purchaseForm.hours_to_pay : 999,
        consecutiveMonths: user.consecutive_months_purchased,
        lastPurchaseMonth: user.last_purchase_month,
      });

      await supabase.from('transactions').insert({
        user_id: purchaseForm.user_id,
        sale_id: selectedSaleId,
        type: 'purchase',
        amount_spent: purchaseForm.amount_spent,
        points_earned: pointsCalc.totalPoints,
        description: `Purchase: $${purchaseForm.amount_spent.toFixed(2)} (${purchaseForm.cards_claimed} cards)`,
      });

      if (pointsCalc.spendingBonus > 0) {
        await supabase.from('transactions').insert({
          user_id: purchaseForm.user_id,
          sale_id: selectedSaleId,
          type: 'bonus',
          points_earned: pointsCalc.spendingBonus,
          description: `Spending bonus`,
        });
      }

      if (pointsCalc.bulkClaimBonus > 0) {
        await supabase.from('transactions').insert({
          user_id: purchaseForm.user_id,
          sale_id: selectedSaleId,
          type: 'bonus',
          points_earned: pointsCalc.bulkClaimBonus,
          description: `Bulk claim bonus`,
        });
      }

      if (pointsCalc.fastPayBonus > 0) {
        await supabase.from('transactions').insert({
          user_id: purchaseForm.user_id,
          sale_id: selectedSaleId,
          type: 'bonus',
          points_earned: pointsCalc.fastPayBonus,
          description: `Fast pay bonus`,
        });
      }

      if (pointsCalc.consecutiveMonthBonus > 0) {
        await supabase.from('transactions').insert({
          user_id: purchaseForm.user_id,
          sale_id: selectedSaleId,
          type: 'bonus',
          points_earned: pointsCalc.consecutiveMonthBonus,
          description: `Consecutive month streak`,
        });
      }

      const currentMonth = new Date().toISOString().slice(0, 7) + '-01';
      let newConsecutiveMonths = user.consecutive_months_purchased;

      if (user.last_purchase_month) {
        const lastDate = new Date(user.last_purchase_month);
        const currentDate = new Date(currentMonth);
        const monthsDiff =
          (currentDate.getFullYear() - lastDate.getFullYear()) * 12 +
          (currentDate.getMonth() - lastDate.getMonth());

        if (monthsDiff === 1) {
          newConsecutiveMonths += 1;
        } else if (monthsDiff > 1) {
          newConsecutiveMonths = 1;
        }
      } else {
        newConsecutiveMonths = 1;
      }

      await supabase
        .from('users')
        .update({
          current_points: user.current_points + pointsCalc.totalPoints,
          lifetime_points: user.lifetime_points + pointsCalc.totalPoints,
          consecutive_months_purchased: newConsecutiveMonths,
          last_purchase_month: currentMonth,
        })
        .eq('id', purchaseForm.user_id);

      setPurchaseForm({
        user_id: '',
        sale_id: '',
        amount_spent: 0,
        cards_claimed: 1,
        hours_to_pay: 24,
        is_fast_pay: false,
      });
      setShowPurchaseModal(false);
      setSelectedSaleId(null);
      loadData();
    } catch (error) {
      console.error('Error recording purchase:', error);
    }
  };

  const openPurchaseModal = (saleId: string) => {
    setSelectedSaleId(saleId);
    setPurchaseForm({ ...purchaseForm, sale_id: saleId });
    setShowPurchaseModal(true);
  };

  const getStatusBadge = (status: SaleStatus) => {
    switch (status) {
      case 'upcoming':
        return <span className="tag tag-neutral"><Clock className="w-3 h-3 mr-1" />Upcoming</span>;
      case 'active':
        return <span className="tag" style={{ backgroundColor: '#FFFBEB', color: '#92400E', borderColor: '#FCD34D' }}><AlertCircle className="w-3 h-3 mr-1" />Active</span>;
      case 'completed':
        return <span className="tag" style={{ backgroundColor: '#F0FDF4', color: '#166534', borderColor: '#86EFAC' }}><CheckCircle className="w-3 h-3 mr-1" />Completed</span>;
    }
  };

  return (
    <div className="max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-10">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#737373] mb-2">Admin</p>
          <h1 className="text-[#171717]">Sale Management</h1>
        </div>
        <button onClick={() => setShowNewSaleModal(true)} className="btn text-sm" style={{ backgroundColor: '#9F1239', color: 'white', borderColor: '#9F1239' }}>
          <Plus className="w-4 h-4" />
          New Sale
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-px bg-[#D4D4D4] mb-8">
        <div className="bg-white p-5">
          <div className="flex items-center gap-3 mb-2">
            <Calendar className="w-4 h-4 text-[#737373]" />
            <span className="text-[10px] font-semibold uppercase tracking-widest text-[#737373]">Upcoming</span>
          </div>
          <p className="text-2xl font-bold text-[#171717]">{sales.filter((s) => s.status === 'upcoming').length}</p>
        </div>

        <div className="bg-white p-5">
          <div className="flex items-center gap-3 mb-2">
            <AlertCircle className="w-4 h-4 text-[#737373]" />
            <span className="text-[10px] font-semibold uppercase tracking-widest text-[#737373]">Active</span>
          </div>
          <p className="text-2xl font-bold text-[#171717]">{sales.filter((s) => s.status === 'active').length}</p>
        </div>

        <div className="bg-white p-5">
          <div className="flex items-center gap-3 mb-2">
            <CheckCircle className="w-4 h-4 text-[#737373]" />
            <span className="text-[10px] font-semibold uppercase tracking-widest text-[#737373]">Completed</span>
          </div>
          <p className="text-2xl font-bold text-[#171717]">{sales.filter((s) => s.status === 'completed').length}</p>
        </div>

        <div className="bg-white p-5">
          <div className="flex items-center gap-3 mb-2">
            <ShoppingCart className="w-4 h-4 text-[#737373]" />
            <span className="text-[10px] font-semibold uppercase tracking-widest text-[#737373]">Total</span>
          </div>
          <p className="text-2xl font-bold text-[#171717]">{sales.length}</p>
        </div>
      </div>

      {/* Sales List */}
      <div className="border border-[#D4D4D4] bg-white">
        <div className="p-6 border-b border-[#D4D4D4]">
          <h2 className="text-[#171717]">All Sales</h2>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-[#737373]">Loading...</div>
          </div>
        ) : (
          <div className="divide-y divide-[#D4D4D4]">
            {sales.map((sale) => (
              <div
                key={sale.id}
                className="flex items-center justify-between p-5 hover:bg-[#F5F5F5] transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 border border-[#D4D4D4] flex items-center justify-center">
                    {getStatusBadge(sale.status)}
                  </div>
                  <div>
                    <p className="font-medium text-[#171717]">{sale.sale_name}</p>
                    <p className="text-xs text-[#737373]">
                      {new Date(sale.sale_date).toLocaleDateString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {sale.status !== 'completed' && (
                    <button
                      onClick={() => openPurchaseModal(sale.id)}
                      className="btn btn-secondary text-xs py-2 px-3"
                    >
                      <Gift className="w-3 h-3" />
                      Record Purchase
                    </button>
                  )}

                  <select
                    value={sale.status}
                    onChange={(e) => updateSaleStatus(sale.id, e.target.value as SaleStatus)}
                    className="input text-xs w-32 py-2"
                  >
                    <option value="upcoming">Upcoming</option>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* New Sale Modal */}
      {showNewSaleModal && (
        <div className="fixed inset-0 bg-black/20 flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-[#171717] w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-[#D4D4D4]">
              <h3 className="text-[#171717]">Create New Sale</h3>
              <button onClick={() => setShowNewSaleModal(false)} className="text-[#737373] hover:text-[#171717]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="label">Sale Name</label>
                <input
                  type="text"
                  value={newSale.sale_name}
                  onChange={(e) => setNewSale({ ...newSale, sale_name: e.target.value })}
                  placeholder="e.g., Spring Break Sale 2024"
                  className="input"
                />
              </div>
              <div>
                <label className="label">Sale Date</label>
                <input
                  type="date"
                  value={newSale.sale_date}
                  onChange={(e) => setNewSale({ ...newSale, sale_date: e.target.value })}
                  className="input"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 p-6 border-t border-[#D4D4D4]">
              <button onClick={() => setShowNewSaleModal(false)} className="btn btn-secondary text-sm">
                Cancel
              </button>
              <button onClick={createSale} className="btn text-sm" style={{ backgroundColor: '#9F1239', color: 'white', borderColor: '#9F1239' }}>
                Create Sale
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Purchase Modal */}
      {showPurchaseModal && (
        <div className="fixed inset-0 bg-black/20 flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-[#171717] w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-[#D4D4D4]">
              <h3 className="text-[#171717]">Record Purchase</h3>
              <button onClick={() => setShowPurchaseModal(false)} className="text-[#737373] hover:text-[#171717]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="label">Select User</label>
                <select
                  value={purchaseForm.user_id}
                  onChange={(e) => setPurchaseForm({ ...purchaseForm, user_id: e.target.value })}
                  className="input"
                >
                  <option value="">Choose a user...</option>
                  {users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name || user.email} ({user.current_points} pts)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Amount Spent ($)</label>
                <input
                  type="number"
                  value={purchaseForm.amount_spent}
                  onChange={(e) => setPurchaseForm({ ...purchaseForm, amount_spent: parseFloat(e.target.value) })}
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  className="input"
                />
              </div>

              <div>
                <label className="label">Cards Claimed</label>
                <input
                  type="number"
                  value={purchaseForm.cards_claimed}
                  onChange={(e) => setPurchaseForm({ ...purchaseForm, cards_claimed: parseInt(e.target.value) })}
                  min="1"
                  className="input"
                />
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="fastPay"
                  checked={purchaseForm.is_fast_pay}
                  onChange={(e) => setPurchaseForm({ ...purchaseForm, is_fast_pay: e.target.checked })}
                  className="w-4 h-4 border border-[#D4D4D4]"
                />
                <label htmlFor="fastPay" className="text-sm text-[#404040]">
                  Fast pay bonus (paid within 12 hours)
                </label>
              </div>

              {purchaseForm.amount_spent > 0 && (
                <div className="border border-[#D4D4D4] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#737373] mb-3">Points to be earned</p>
                  {(() => {
                    const user = users.find((u) => u.id === purchaseForm.user_id);
                    const calc = calculatePurchasePoints(purchaseForm.amount_spent, {
                      cardsClaimed: purchaseForm.cards_claimed,
                      hoursToPay: purchaseForm.is_fast_pay ? 10 : 999,
                      consecutiveMonths: user?.consecutive_months_purchased || 0,
                      lastPurchaseMonth: user?.last_purchase_month || null,
                    });
                    return (
                      <div className="space-y-1">
                        {calc.breakdown.map((item, i) => (
                          <div key={i} className="flex justify-between text-sm">
                            <span className="text-[#404040]">{item.description}</span>
                            <span className="text-[#9F1239] font-semibold">+{item.points}</span>
                          </div>
                        ))}
                        <div className="flex justify-between font-bold pt-2 border-t border-[#D4D4D4]">
                          <span className="text-[#171717]">Total</span>
                          <span className="text-[#9F1239]">+{calc.totalPoints} pts</span>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2 p-6 border-t border-[#D4D4D4]">
              <button onClick={() => setShowPurchaseModal(false)} className="btn btn-secondary text-sm">
                Cancel
              </button>
              <button onClick={recordPurchase} className="btn text-sm" style={{ backgroundColor: '#9F1239', color: 'white', borderColor: '#9F1239' }}>
                Record Purchase
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
