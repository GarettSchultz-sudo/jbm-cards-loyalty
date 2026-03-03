import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { LogOut, Menu, X, Users, BarChart3, ShoppingCart, LayoutDashboard, History, HelpCircle } from 'lucide-react';
import { useState } from 'react';
import { LogoCompact } from '../Logo';

export function Layout({ children }: { children: React.ReactNode }) {
  const { profile, logout, isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const customerLinks = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/history', icon: History, label: 'History' },
    { to: '/how-to-earn', icon: HelpCircle, label: 'How to Earn' },
  ];

  const adminLinks = [
    { to: '/admin/users', icon: Users, label: 'Users' },
    { to: '/admin/sales', icon: ShoppingCart, label: 'Sales' },
    { to: '/admin/adjustments', icon: BarChart3, label: 'Adjustments' },
    { to: '/admin/analytics', icon: BarChart3, label: 'Analytics' },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-[#0f1a2e]">
      {/* Mobile header */}
      <div className="lg:hidden flex items-center justify-between h-16 px-4 border-b border-white/10 bg-[#1a2744]">
        <LogoCompact />
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 text-white/70 hover:text-white">
          {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      <div className="flex">
        {/* Sidebar */}
        <aside
          className={`
            fixed lg:static inset-y-0 left-0 z-50
            w-64 bg-[#1a2744] border-r border-white/10
            transform transition-transform duration-200 ease-in-out
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          `}
        >
          <div className="p-6 h-full flex flex-col">
            {/* Logo */}
            <div className="hidden lg:block mb-8">
              <LogoCompact />
            </div>

            {/* User info */}
            {profile && (
              <div className="border border-white/10 p-4 mb-6 bg-[#0f1a2e]">
                <p className="font-semibold text-white truncate">{profile.name}</p>
                <p className="text-xs text-white/40 truncate mb-3">{profile.email}</p>
                <div className="flex items-center justify-between">
                  <span className={`tier-badge tier-${profile.current_tier.replace('_', '-')}`}>
                    {profile.current_tier.replace('_', ' ')}
                  </span>
                  <span className="text-sm font-bold text-[#c41e3a]">
                    {profile.current_points.toLocaleString()} pts
                  </span>
                </div>
              </div>
            )}

            {/* Navigation */}
            <nav className="flex-1 space-y-1">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/30 mb-3 px-3">
                Menu
              </p>
              {customerLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3 py-3 text-sm transition-colors ${
                    isActive(link.to)
                      ? 'bg-[#c41e3a] text-white'
                      : 'text-white/60 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <link.icon className="w-4 h-4" />
                  {link.label}
                </Link>
              ))}

              {isAdmin && (
                <>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/30 mt-6 mb-3 px-3">
                    Admin
                  </p>
                  {adminLinks.map((link) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center gap-3 px-3 py-3 text-sm transition-colors ${
                        isActive(link.to)
                          ? 'bg-[#c41e3a] text-white'
                          : 'text-white/60 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <link.icon className="w-4 h-4" />
                      {link.label}
                    </Link>
                  ))}
                </>
              )}
            </nav>

            {/* Logout */}
            <div className="pt-4 border-t border-white/10">
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 text-sm text-white/40 hover:text-white transition-colors w-full px-3 py-2"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
        </aside>

        {/* Mobile overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main content */}
        <main className="flex-1 p-6 lg:p-10">{children}</main>
      </div>
    </div>
  );
}
