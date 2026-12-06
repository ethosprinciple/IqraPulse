import React, { useState } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWA';

interface PWAInstallButtonProps {
  compact?: boolean;
  alwaysShowGuide?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
  alwaysShowGuide = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  if (!isInstallable && !isIOS && !alwaysShowGuide) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10B981] ${
          compact
            ? 'px-3.5 text-sm bg-[#0D9469]/10 text-[#0D9469] hover:bg-[#0D9469]/20 dark:bg-[#34D399]/15 dark:text-[#34D399] dark:hover:bg-[#34D399]/25'
            : 'w-full px-4 text-sm bg-[#0D9469] text-white hover:bg-[#0B7C57] dark:bg-[#10B981] dark:text-[#0B132B] dark:hover:bg-[#34D399]'
        }`}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{isIOS ? 'Install on iOS' : 'Install IqraPulse'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#101A3A] border border-slate-200 dark:border-slate-700/70 p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <h3
                id="pwa-install-title"
                className="text-lg font-semibold text-[#0B132B] dark:text-[#F8FAFC]"
              >
                {isIOS ? 'Install on iPhone or iPad' : 'Install IqraPulse App'}
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="min-w-[48px] min-h-[48px] -mt-2 -mr-2 flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Close install instructions"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {isIOS ? (
              <ol className="mt-3 space-y-2.5 text-sm text-[#475569] dark:text-slate-300 font-prose leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <span className="font-semibold text-[#0D9469] dark:text-[#34D399]">1.</span>
                  <span>
                    Tap the <Share className="inline w-4 h-4 mx-0.5 align-text-bottom" />{' '}
                    <strong>Share</strong> button in the Safari toolbar.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-semibold text-[#0D9469] dark:text-[#34D399]">2.</span>
                  <span>
                    Scroll down and choose <strong>Add to Home Screen</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-semibold text-[#0D9469] dark:text-[#34D399]">3.</span>
                  <span>Tap <strong>Add</strong> for full offline reading and Hifz practice.</span>
                </li>
              </ol>
            ) : (
              <p className="mt-3 text-sm text-[#475569] dark:text-slate-300 font-prose leading-relaxed">
                Open your browser menu and select <strong>Install app</strong> or{' '}
                <strong>Add to Home Screen</strong> to launch IqraPulse in standalone mode with offline Surah access.
              </p>
            )}
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full min-h-[48px] rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-sm font-medium text-[#0B132B] dark:text-[#F8FAFC] transition-colors cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-5 left-4 z-50 flex items-center gap-2.5 rounded-xl bg-[#0B132B] dark:bg-[#101A3A] border border-amber-400/50 px-4 py-2.5 text-xs font-medium text-white shadow-lg"
    >
      <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
      <span>Offline Mode — Using locally cached Surahs</span>
    </div>
  );
};
