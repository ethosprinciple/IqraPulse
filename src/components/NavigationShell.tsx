import React from 'react';
import {
  BookOpen,
  Feather,
  GraduationCap,
  Home,
  Moon,
  Repeat,
  Search,
  Settings,
  Sun,
  WifiOff,
} from 'lucide-react';
import { NavModule, ThemeMode } from '../types/quran';
import { IqraPulseLogo } from './IslamicDecor';
import { PWAInstallButton } from './PWAControls';
import { useOnlineStatus } from '../hooks/usePWA';

interface NavigationShellProps {
  activeModule: NavModule;
  onSelectModule: (mod: NavModule) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
  onOpenSearch: () => void;
  cachedCount: number;
  children: React.ReactNode;
}

const NAV_ITEMS: {
  id: NavModule;
  label: string;
  arabicSub: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'home', label: 'Home', arabicSub: 'Daily Pulse', icon: Home },
  { id: 'learn', label: 'Learn', arabicSub: "Iqra' 1–6", icon: GraduationCap },
  { id: 'read', label: 'Read', arabicSub: 'Mushaf', icon: BookOpen },
  { id: 'memorize', label: 'Memorize', arabicSub: 'Hifz', icon: Repeat },
  { id: 'reflect', label: 'Reflect', arabicSub: 'Tadabbur', icon: Feather },
];

export const NavigationShell: React.FC<NavigationShellProps> = ({
  activeModule,
  onSelectModule,
  theme,
  onToggleTheme,
  onOpenSettings,
  onOpenSearch,
  cachedCount,
  children,
}) => {
  const isOnline = useOnlineStatus();

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#FAF8F5] dark:bg-[#0B132B] text-[#0B132B] dark:text-[#F8FAFC]">
      {/* Desktop Left Navigation Rail */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen border-r border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#0E1733] px-4 py-6 justify-between">
        <div className="space-y-8">
          {/* Brand Header */}
          <button
            type="button"
            onClick={() => onSelectModule('home')}
            className="flex items-center gap-3 px-2 text-left w-full rounded-xl min-h-[48px] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#10B981]"
          >
            <IqraPulseLogo className="w-10 h-10 shrink-0" />
            <div className="min-w-0">
              <span className="block font-display text-xl font-bold tracking-tight text-[#0B132B] dark:text-[#F8FAFC] leading-tight">
                IqraPulse
              </span>
              <span className="block text-xs text-[#475569] dark:text-slate-400 truncate">
                Al-Quran Companion
              </span>
            </div>
          </button>

          {/* 5 Primary Modules: Home -> Learn -> Read -> Memorize -> Reflect */}
          <nav aria-label="Primary Navigation" className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectModule(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full min-h-[48px] flex items-center gap-3.5 px-3.5 rounded-xl text-left transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#10B981] ${
                    isActive
                      ? 'bg-[#0D9469]/12 text-[#0D9469] dark:bg-[#34D399]/15 dark:text-[#34D399] font-semibold'
                      : 'text-[#475569] hover:bg-slate-100/80 hover:text-[#0B132B] dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-[#F8FAFC] font-medium'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  <span className="flex-1 text-sm">{item.label}</span>
                  <span
                    className={`text-xs ${
                      isActive
                        ? 'text-[#0D9469]/80 dark:text-[#34D399]/80'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {item.arabicSub}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Utility Actions */}
        <div className="space-y-2.5 pt-4 border-t border-slate-200/80 dark:border-slate-800/80">
          {!isOnline && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300 text-xs font-medium">
              <WifiOff className="w-4 h-4 shrink-0" />
              <span>Offline mode active</span>
            </div>
          )}

          <PWAInstallButton />

          <button
            type="button"
            onClick={onOpenSearch}
            className="w-full min-h-[48px] flex items-center justify-between px-3.5 rounded-xl text-sm font-medium text-[#475569] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-3">
              <Search className="w-5 h-5 text-[#0D9469] dark:text-[#34D399]" />
              <span>Search Quran</span>
            </span>
            <kbd className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-700 rounded px-1.5 py-0.5">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="w-full min-h-[48px] flex items-center justify-between px-3.5 rounded-xl text-sm font-medium text-[#475569] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-3">
              {theme === 'dark' ? (
                <Sun className="w-5 h-5 text-[#34D399]" />
              ) : (
                <Moon className="w-5 h-5 text-[#0D9469]" />
              )}
              <span>{theme === 'dark' ? 'Daylight Mode' : 'Tahajjud Night'}</span>
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="w-full min-h-[48px] flex items-center justify-between px-3.5 rounded-xl text-sm font-medium text-[#475569] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-3">
              <Settings className="w-5 h-5" />
              <span>Offline & Settings</span>
            </span>
            <span className="text-xs tabular-nums text-slate-400 dark:text-slate-500">
              {cachedCount}/114
            </span>
          </button>
        </div>
      </aside>

      {/* Mobile Compact Top Header (56px max) */}
      <header className="lg:hidden sticky top-0 z-30 h-14 px-4 flex items-center justify-between bg-[#FAF8F5]/92 dark:bg-[#0B132B]/92 backdrop-blur-md border-b border-slate-200/70 dark:border-slate-800/70">
        <button
          type="button"
          onClick={() => onSelectModule('home')}
          className="flex items-center gap-2.5 min-h-[48px] cursor-pointer"
        >
          <IqraPulseLogo className="w-8 h-8 shrink-0" />
          <span className="font-display text-lg font-bold tracking-tight text-[#0B132B] dark:text-[#F8FAFC] whitespace-nowrap">
            IqraPulse
          </span>
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search Al-Quran"
            className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-xl text-[#475569] dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Search className="w-5 h-5 text-[#0D9469] dark:text-[#34D399]" />
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to Daylight Parchment Mode' : 'Switch to Tahajjud Night Mode'}
            className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-xl text-[#475569] dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="w-5 h-5 text-[#34D399]" />
            ) : (
              <Moon className="w-5 h-5 text-[#0D9469]" />
            )}
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open Offline Downloads and Settings"
            className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-xl text-[#475569] dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Scrollable Content Area */}
      <main className="flex-1 min-w-0 pb-24 lg:pb-12">{children}</main>

      {/* Mobile Fixed Thumb-Friendly 5-Item Bottom Tab Bar: Home -> Learn -> Read -> Memorize -> Reflect */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#0E1733]/95 backdrop-blur-md border-t border-slate-200/80 dark:border-slate-800/80 pb-safe"
      >
        <div className="grid grid-cols-5 h-16 max-w-lg mx-auto px-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectModule(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 min-h-[48px] px-1 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#0D9469] dark:text-[#34D399] font-semibold'
                    : 'text-[#475569] dark:text-slate-400 font-medium'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span className="text-[10.5px] leading-tight whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
