import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Mail, Lock, User, AlertCircle, ArrowRight } from 'lucide-react';
import { Logo } from '../Logo';

interface AuthFormProps {
  mode: 'login' | 'register';
}

export function AuthForm({ mode }: AuthFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login, register } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        if (!name.trim()) {
          throw new Error('Name is required');
        }
        await register(email, password, name);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1a2744] flex">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#0f1a2e] flex-col justify-between p-12">
        <div className="flex justify-center">
          <Logo size="lg" />
        </div>

        <div className="text-center">
          <h2 className="text-white text-4xl tracking-wide mb-4" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>
            Stack Rewards.<br />Unlock Perks.
          </h2>
          <p className="text-white/50 max-w-md mx-auto leading-relaxed">
            Join the JBM Cards Loyalty Program and start earning points on every purchase.
            Climb the tiers from Minor Leaguer to Hall of Fame.
          </p>
        </div>

        <div className="flex items-center justify-center gap-8 text-sm text-white/30">
          <span>5 Tiers</span>
          <span className="w-1 h-1 bg-white/30 rounded-full" />
          <span>$75+ Credits</span>
          <span className="w-1 h-1 bg-white/30 rounded-full" />
          <span>6 Ways to Earn</span>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden flex justify-center mb-8">
            <Logo size="md" />
          </div>

          <div className="mb-8">
            <p className="text-xs text-[#c41e3a] uppercase tracking-[0.2em] mb-2 font-semibold">
              {mode === 'login' ? 'Sign In' : 'Create Account'}
            </p>
            <h1 className="text-white">
              {mode === 'login' ? 'Welcome Back' : 'Join the Team'}
            </h1>
            <p className="text-sm text-white/40 mt-2">
              {mode === 'login'
                ? 'Sign in to check your rewards'
                : 'Create an account to start earning points'}
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-3 border border-[#c41e3a] bg-[#c41e3a]/10 p-4 mb-6">
              <AlertCircle className="w-5 h-5 text-[#c41e3a] flex-shrink-0 mt-0.5" />
              <p className="text-sm text-[#c41e3a]">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {mode === 'register' && (
              <div>
                <label className="label">Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="input pl-11"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="label">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  required
                  className="input pl-11"
                />
              </div>
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  minLength={6}
                  className="input pl-11"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full flex items-center justify-center gap-2"
            >
              {loading ? (
                'Loading...'
              ) : mode === 'login' ? (
                <>
                  Sign In
                  <ArrowRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  Create Account
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-white/10">
            <p className="text-sm text-white/40 text-center">
              {mode === 'login' ? (
                <>
                  Don't have an account?{' '}
                  <Link to="/register" className="text-white font-semibold hover:text-[#c41e3a] transition-colors">
                    Sign up
                  </Link>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <Link to="/login" className="text-white font-semibold hover:text-[#c41e3a] transition-colors">
                    Sign in
                  </Link>
                </>
              )}
            </p>
          </div>

          <p className="text-xs text-white/30 text-center mt-6">
            By continuing, you agree to JBM Cards' Terms of Service and Privacy Policy
          </p>
        </div>
      </div>
    </div>
  );
}
