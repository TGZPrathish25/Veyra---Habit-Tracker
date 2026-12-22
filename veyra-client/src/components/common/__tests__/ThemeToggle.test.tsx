import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeToggle } from '../ThemeToggle';
import { useThemeStore } from '@/store/themeStore';

describe('ThemeToggle', () => {
  beforeEach(() => {
    useThemeStore.getState().setTheme('light');
  });

  it('toggles from light to dark mode on click', () => {
    render(<ThemeToggle />);
    const btn = screen.getByRole('button', { name: /switch to dark mode/i });
    expect(btn).toBeInTheDocument();

    fireEvent.click(btn);
    expect(useThemeStore.getState().theme).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(screen.getByRole('button', { name: /switch to light mode/i })).toBeInTheDocument();
  });

  it('toggles from dark back to light mode and shows label when enabled', () => {
    useThemeStore.getState().setTheme('dark');
    render(<ThemeToggle showLabel />);

    expect(screen.getByText('Light')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /switch to light mode/i }));

    expect(useThemeStore.getState().theme).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(screen.getByText('Dark')).toBeInTheDocument();
  });
});

