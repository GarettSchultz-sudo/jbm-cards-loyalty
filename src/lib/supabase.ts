import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase environment variables not set. Using demo mode.');
}

export const supabase = createClient(
  supabaseUrl || 'https://demo.supabase.co',
  supabaseAnonKey || 'demo-key'
);

// Auth helpers
export const signUp = async (email: string, password: string, name: string) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { name },
    },
  });

  if (error) throw error;

  // Create user record in users table
  if (data.user) {
    const { error: profileError } = await supabase.from('users').insert({
      id: data.user.id,
      email,
      name,
      current_points: 0,
      lifetime_points: 0,
      current_tier: 'minor_leaguer',
      tier_credits_claimed: {},
      consecutive_months_purchased: 0,
      is_admin: false,
    });

    if (profileError) {
      console.error('Error creating user profile:', profileError);
    }
  }

  return data;
};

export const signIn = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;
  return data;
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};

export const getCurrentUser = async () => {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
};

export const getUserProfile = async (userId: string) => {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) throw error;
  return data;
};

// Transaction helpers
export const getUserTransactions = async (userId: string, limit = 50) => {
  const { data, error } = await supabase
    .from('transactions')
    .select(`
      *,
      sale:sales(id, sale_name)
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data;
};

export const getAllTransactions = async (limit = 100) => {
  const { data, error } = await supabase
    .from('transactions')
    .select(`
      *,
      user:users(id, name, email),
      sale:sales(id, sale_name)
    `)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data;
};

// Sale helpers
export const getActiveSales = async () => {
  const { data, error } = await supabase
    .from('sales')
    .select('*')
    .in('status', ['upcoming', 'active'])
    .order('sale_date', { ascending: true });

  if (error) throw error;
  return data;
};

export const getAllSales = async () => {
  const { data, error } = await supabase
    .from('sales')
    .select('*')
    .order('sale_date', { ascending: false });

  if (error) throw error;
  return data;
};

// Admin helpers
export const getAllUsers = async () => {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .order('current_points', { ascending: false });

  if (error) throw error;
  return data;
};

export const isAdmin = async (userId: string): Promise<boolean> => {
  const { data, error } = await supabase
    .from('users')
    .select('is_admin')
    .eq('id', userId)
    .single();

  if (error) return false;
  return data?.is_admin ?? false;
};
