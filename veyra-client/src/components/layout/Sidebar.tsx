/** Sidebar — persistent on desktop (lg+), hidden on mobile. */
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { BrandLogo } from '@/components/common/BrandLogo';
import { UserAvatar } from '@/components/common/UserAvatar';
import {
  LayoutDashboard,
  CalendarCheck,
  CalendarRange,
  Target,
  Calendar,
  History,
  Users,
  Trophy,
  Award,
  Bell,
  Settings,
  LogOut,
  User as UserIcon,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/daily', label: 'Daily Habits', icon: CalendarCheck },
    { to: '/weekly', label: 'Weekly Plan', icon: CalendarRange },
    { to: '/monthly', label: 'Monthly Goals', icon: Target },
    { to: '/calendar', label: 'Calendar', icon: Calendar },
    { to: '/history', label: 'History', icon: History },
    { to: '/friends', label: 'Friends', icon: Users },
    { to: '/challenges', label: 'Challenges', icon: Trophy },
    { to: '/leaderboard', label: 'Leaderboard', icon: Award },
    { to: '/notifications', label: 'Notifications', icon: Bell },
    { to: '/profile', label: 'Profile', icon: UserIcon },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside
      className="fixed inset-y-0 left-0 z-40 hidden lg:flex flex-col glass-heavy border-r"
      style={{ width: 'var(--sidebar-width)', borderColor: 'var(--color-border)' }}
    >
      {/* Brand Header */}
      <div className="p-6 flex items-center gap-3 border-b" style={{ borderColor: 'var(--color-border)' }}>
        <BrandLogo size="lg" showWordmark subtitle="Build & Track" />
      </div>

      {/* Nav List */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-fluid-sm font-medium transition-all border ${
                  isActive
                    ? 'border-[var(--color-border-strong)]'
                    : 'border-transparent'
                }`
              }
              style={({ isActive }) => ({
                background: isActive ? 'var(--color-primary-soft)' : 'transparent',
                color: isActive ? 'var(--color-primary)' : 'var(--color-text-muted)',
              })}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* User Footer */}
      {user && (
        <div className="p-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
          <div className="flex items-center justify-between gap-3">
            <NavLink to="/profile" className="flex items-center gap-3 min-w-0 hover:opacity-80 transition-opacity">
              <UserAvatar
                src={user.avatarUrl}
                name={user.name || user.email || 'User'}
                size="md"
              />
              <div className="min-w-0">
                <div className="text-fluid-xs font-semibold truncate" style={{ color: 'var(--color-text)' }}>
                  {user.name || 'User'}
                </div>
                <div className="text-[11px]" style={{ color: 'var(--color-primary)' }}>Level {user.level || 1}</div>
              </div>
            </NavLink>

            <button
              onClick={handleLogout}
              className="p-2 rounded-lg transition-colors"
              title="Sign Out"
              aria-label="Sign Out"
              style={{ color: 'var(--color-text-muted)' }}
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      )}
    </aside>
  );
};
