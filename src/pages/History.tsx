import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { getUserTransactions } from '../lib/supabase';
import { type Transaction, type TransactionType } from '../types';
import {
  ShoppingCart,
  Gift,
  Users,
  Share2,
  AlertCircle,
  Filter,
  ChevronDown,
  TrendingUp,
  DollarSign,
} from 'lucide-react';

const transactionIcons: Record<TransactionType, React.ReactNode> = {
  purchase: <ShoppingCart className="w-4 h-4" />,
  bonus: <Gift className="w-4 h-4" />,
  social: <Share2 className="w-4 h-4" />,
  referral: <Users className="w-4 h-4" />,
  credit_redemption: <Gift className="w-4 h-4" />,
  admin_adjustment: <AlertCircle className="w-4 h-4" />,
};

const transactionLabels: Record<TransactionType, string> = {
  purchase: 'Purchase',
  bonus: 'Bonus',
  social: 'Social',
  referral: 'Referral',
  credit_redemption: 'Credit',
  admin_adjustment: 'Adjustment',
};

export function History() {
  const { profile } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<TransactionType | 'all'>('all');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    if (profile) {
      loadTransactions();
    }
  }, [profile]);

  const loadTransactions = async () => {
    if (!profile) return;
    try {
      const data = await getUserTransactions(profile.id, 100);
      setTransactions(data || []);
    } catch (error) {
      console.error('Error loading transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredTransactions =
    filter === 'all'
      ? transactions
      : transactions.filter((t) => t.type === filter);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  const filterOptions: { value: TransactionType | 'all'; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'purchase', label: 'Purchases' },
    { value: 'bonus', label: 'Bonuses' },
    { value: 'social', label: 'Social' },
    { value: 'referral', label: 'Referrals' },
    { value: 'credit_redemption', label: 'Credits' },
    { value: 'admin_adjustment', label: 'Adjustments' },
  ];

  const totalPoints = transactions.reduce((sum, t) => sum + t.points_earned, 0);
  const totalSpent = transactions.reduce((sum, t) => sum + Number(t.amount_spent), 0);
  const purchaseCount = transactions.filter((t) => t.type === 'purchase').length;

  return (
    <div className="max-w-4xl">
      {/* Header */}
      <div className="mb-10">
        <p className="text-xs text-[#c41e3a] uppercase tracking-[0.2em] mb-2 font-semibold">History</p>
        <h1 className="text-white">Transaction History</h1>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-4 gap-px bg-white/10 mb-8">
        <div className="bg-[#1a2744] p-5">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-white/40" />
            <span className="text-[10px] text-white/40 uppercase tracking-[0.15em]">Total</span>
          </div>
          <p className="text-2xl font-bold text-white" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>{transactions.length}</p>
        </div>

        <div className="bg-[#1a2744] p-5">
          <div className="flex items-center gap-2 mb-2">
            <Gift className="w-4 h-4 text-white/40" />
            <span className="text-[10px] text-white/40 uppercase tracking-[0.15em]">Points</span>
          </div>
          <p className="text-2xl font-bold text-[#c41e3a]" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>+{totalPoints}</p>
        </div>

        <div className="bg-[#1a2744] p-5">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="w-4 h-4 text-white/40" />
            <span className="text-[10px] text-white/40 uppercase tracking-[0.15em]">Spent</span>
          </div>
          <p className="text-2xl font-bold text-white" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>${totalSpent.toFixed(0)}</p>
        </div>

        <div className="bg-[#1a2744] p-5">
          <div className="flex items-center gap-2 mb-2">
            <ShoppingCart className="w-4 h-4 text-white/40" />
            <span className="text-[10px] text-white/40 uppercase tracking-[0.15em]">Purchases</span>
          </div>
          <p className="text-2xl font-bold text-white" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>{purchaseCount}</p>
        </div>
      </div>

      {/* Filter */}
      <div className="border border-white/10 bg-[#1a2744] p-4 mb-8">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 text-sm text-white/60 hover:text-white transition-colors"
        >
          <Filter className="w-4 h-4" />
          <span>Filter by type</span>
          <ChevronDown
            className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`}
          />
        </button>

        {showFilters && (
          <div className="flex flex-wrap gap-px bg-white/10 mt-4">
            {filterOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setFilter(option.value)}
                className={`px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] transition-colors ${
                  filter === option.value
                    ? 'bg-[#c41e3a] text-white'
                    : 'bg-[#1a2744] text-white/50 hover:bg-[#243555]'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Transaction List */}
      <div className="border border-white/10 bg-[#1a2744]">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-white/40">Loading...</div>
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-white/40">No transactions found</p>
          </div>
        ) : (
          <div className="divide-y divide-white/10">
            {filteredTransactions.map((transaction) => (
              <div
                key={transaction.id}
                className="flex items-center justify-between p-5 hover:bg-[#243555] transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 border border-white/10 flex items-center justify-center text-white/50">
                    {transactionIcons[transaction.type]}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">
                      {transaction.description || transactionLabels[transaction.type]}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-white/40 mt-1">
                      <span>{formatDate(transaction.created_at)}</span>
                      <span>·</span>
                      <span>{formatTime(transaction.created_at)}</span>
                      {transaction.sale && (
                        <>
                          <span>·</span>
                          <span>{transaction.sale.sale_name}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p
                    className={`text-sm font-bold ${
                      transaction.points_earned >= 0 ? 'text-[#c41e3a]' : 'text-white'
                    }`}
                  >
                    {transaction.points_earned >= 0 ? '+' : ''}
                    {transaction.points_earned}
                  </p>
                  {Number(transaction.amount_spent) > 0 && (
                    <p className="text-xs text-white/40 mt-1">
                      ${Number(transaction.amount_spent).toFixed(2)}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
