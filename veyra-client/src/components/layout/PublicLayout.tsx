/** PublicLayout — layout for unauthenticated pages (landing, login, etc.). */
import React from 'react';
import { BackgroundOrbs } from '@/components/glass/BackgroundOrbs';
import { ThemeToggle } from '@/components/common/ThemeToggle';

interface PublicLayoutProps { children: React.ReactNode; }

export const PublicLayout: React.FC<PublicLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col relative" style={{ background: 'var(--color-bg)' }}>
      <BackgroundOrbs />
      <div className="fixed top-4 right-4 z-40">
        <ThemeToggle className="shadow-sm" />
      </div>
      <main className="flex-1 flex flex-col">{children}</main>
    </div>
  );
};
