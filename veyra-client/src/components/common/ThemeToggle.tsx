/**
 * ThemeToggle — accessible 1-click switch between Light and Dark mode.
 */
import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useThemeStore } from '@/store/themeStore';
import { cn } from '@/lib/cn';

interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ className, showLabel = false }) => {
  const { theme, toggleTheme } = useThemeStore();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      className={cn(
        'p-2 rounded-xl transition-all flex items-center justify-center gap-2 hover:opacity-85 active:scale-95',
        className
      )}
      style={{
        color: 'var(--color-text-muted)',
        border: '1px solid var(--color-border)',
        background: 'var(--color-surface)',
      }}
    >
      {isDark ? <Sun size={18} style={{ color: 'var(--color-primary)' }} /> : <Moon size={18} />}
      {showLabel && (
        <span className="text-fluid-xs font-medium" style={{ color: 'var(--color-text)' }}>
          {isDark ? 'Light' : 'Dark'}
        </span>
      )}
    </button>
  );
};

