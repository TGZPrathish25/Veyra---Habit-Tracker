/**
 * InstallAppPrompt — Smart PWA installation banner capturing beforeinstallprompt event.
 */
import React, { useState, useEffect } from 'react';
import { Download, X, Sparkles } from 'lucide-react';
import { GlassButton } from '@/components/glass/GlassButton';
import { usePwa } from '@/lib/pwa';
import { BrandLogo } from '@/components/common/BrandLogo';

export const InstallAppPrompt: React.FC = () => {
  const { isStandalone, isIos, hasPrompt, promptInstall } = usePwa();
  const [isVisible, setIsVisible] = useState(false);
  const [isIosPromptVisible, setIsIosPromptVisible] = useState(false);

  useEffect(() => {
    if (isStandalone) {
      setIsVisible(false);
      setIsIosPromptVisible(false);
      return;
    }

    // Check if dismissed in this session
    if (sessionStorage.getItem('veyra_install_dismissed')) return;

    if (isIos) {
      // Don't show immediately to prevent intrusive feeling; wait 6 seconds
      const timer = setTimeout(() => setIsIosPromptVisible(true), 6000);
      return () => clearTimeout(timer);
    }

    if (hasPrompt) {
      setIsVisible(true);
    }
  }, [isStandalone, isIos, hasPrompt]);

  const handleInstallClick = async () => {
    const outcome = await promptInstall();
    if (outcome === 'accepted') {
      setIsVisible(false);
    }
  };

  const handleDismiss = () => {
    sessionStorage.setItem('veyra_install_dismissed', 'true');
    setIsVisible(false);
    setIsIosPromptVisible(false);
  };

  if (isStandalone || (!isVisible && !isIosPromptVisible)) return null;

  return (
    <aside
      role="banner"
      aria-label="Install Veyra Application"
      className="fixed bottom-[calc(var(--bottom-nav-height,64px)+env(safe-area-inset-bottom,0px)+0.75rem)] lg:bottom-6 left-4 sm:left-6 z-40 max-w-sm w-[calc(100%-2rem)] glass p-4 rounded-2xl border border-[var(--glass-border)] shadow-2xl animate-slideUp"
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <BrandLogo size="xs" />
          <span className="text-fluid-xs font-bold text-primary flex items-center gap-1">
            <Sparkles size={13} className="text-amber-500 dark:text-yellow-400" />
            Install Veyra App
          </span>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss install banner"
          className="p-1 rounded-lg text-gray-500 dark:text-zinc-400 hover:text-gray-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
        >
          <X size={15} />
        </button>
      </div>

      <p className="text-fluid-xs text-gray-600 dark:text-zinc-300 mb-3">
        {isIosPromptVisible
          ? 'Tap the Share icon in Safari, then select "Add to Home Screen" for instant offline habit tracking.'
          : 'Install Veyra on your device for fast access, native sound chimes, and offline habit tracking.'}
      </p>

      {isVisible && (
        <div className="flex items-center gap-2">
          <GlassButton
            variant="primary"
            size="sm"
            onClick={handleInstallClick}
            className="flex-1 flex items-center justify-center gap-1.5 py-1.5"
          >
            <Download size={14} />
            <span>Install Now</span>
          </GlassButton>
          <button
            type="button"
            onClick={handleDismiss}
            className="px-3 py-1.5 rounded-xl text-fluid-xs text-gray-500 dark:text-zinc-400 hover:text-gray-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            Maybe Later
          </button>
        </div>
      )}
    </aside>
  );
};
