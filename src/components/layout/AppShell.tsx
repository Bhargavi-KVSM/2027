import React from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  Sun,
  CalendarDays,
  Compass,
  Images,
  BarChart3,
  Settings,
  Feather,
} from 'lucide-react';
import { db } from '../../db/database';
import { getThemeById } from '../../data/themes';
import type { NavTab } from '../../types';
import { ActiveTimerBar } from './ActiveTimerBar';
import { ThemeBackdrop } from './ThemeBackdrop';

interface AppShellProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'today', label: 'Today', shortLabel: 'Today', icon: Sun },
  { id: 'calendar', label: 'Calendar', shortLabel: 'Calendar', icon: CalendarDays },
  { id: 'vision', label: '2027 Vision', shortLabel: 'Vision', icon: Compass },
  { id: 'gallery', label: 'Gallery', shortLabel: 'Gallery', icon: Images },
  { id: 'summary', label: 'Monthly Summary', shortLabel: 'Summary', icon: BarChart3 },
  { id: 'settings', label: 'Settings', shortLabel: 'Settings', icon: Settings },
];

export function AppShell({ activeTab, onSelectTab, children }: AppShellProps) {
  const settings = useLiveQuery(() => db.settings.get('app'), []);
  const activeTheme = getThemeById(settings?.themeId);

  return (
    <div className="relative min-h-dvh flex flex-col md:flex-row text-[#3B2F2F]">
      <ThemeBackdrop
        themeId={activeTheme.id}
        customBannerUrl={settings?.customThemeBanners?.[activeTheme.id]}
      />

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:flex-col md:w-64 lg:w-72 md:fixed md:inset-y-0 md:left-0 z-20 bg-[#F3ECE1]/70 border-r border-[#E8DEC8] px-5 py-7">
        <button
          type="button"
          onClick={() => onSelectTab('today')}
          className="flex items-center gap-3 text-left mb-8 group"
        >
          <div className="w-11 h-11 rounded-2xl bg-[#C86D3B] text-[#FAF6F0] flex items-center justify-center shadow-warm group-hover:scale-[1.03] transition">
            <Feather className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-serif text-xl font-semibold text-[#3B2F2F] leading-none">
              Dear 2027
            </h1>
            <p className="text-[11px] text-[#6E5D5D] mt-1 tracking-wide">
              Plan a little. Grow a little.
            </p>
          </div>
        </button>

        <nav className="flex flex-col gap-1.5 flex-1" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all ${
                  active
                    ? 'bg-[#C86D3B] text-[#FAF6F0] shadow-warm'
                    : 'text-[#6E5D5D] hover:bg-[#FAF6F0]/80 hover:text-[#3B2F2F]'
                }`}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-6 p-4 rounded-2xl bg-[#FAF6F0] border border-[#E8DEC8]">
          <p className="font-serif italic text-xs text-[#6E5D5D] leading-relaxed">
            “{activeTheme.tagline}”
          </p>
          <p className="text-[10px] text-[#6E5D5D]/80 mt-2">
            {activeTheme.emoji} {activeTheme.name} • Dec 25, 2026 — Dec 31, 2027
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="relative z-10 flex-1 min-w-0 md:pl-64 lg:pl-72 flex flex-col min-h-dvh">
        {/* Compact Mobile Top Brand Bar */}
        <header className="md:hidden sticky top-0 z-30 bg-[#FAF6F0]/92 backdrop-blur-md border-b border-[#E8DEC8]/70 px-4 pt-safe pb-2.5 flex items-center justify-between">
          <button
            type="button"
            onClick={() => onSelectTab('today')}
            className="flex items-center gap-2.5"
          >
            <div className="w-8 h-8 rounded-xl bg-[#C86D3B] text-[#FAF6F0] flex items-center justify-center shadow-warm">
              <Feather className="w-4 h-4" />
            </div>
            <div className="text-left">
              <span className="font-serif text-lg font-semibold text-[#3B2F2F] leading-none block">
                Dear 2027
              </span>
              <span className="text-[10px] text-[#6E5D5D] leading-none">
                Plan a little. Grow a little. Live a lot.
              </span>
            </div>
          </button>
        </header>

        <main className="flex-1 w-full min-w-0 max-w-4xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-3.5 sm:pt-7 pb-28 md:pb-12 overflow-x-hidden">
          {children}
        </main>
      </div>

      {/* Floating Focus Timer Bar */}
      <ActiveTimerBar />

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FAF6F0]/95 backdrop-blur-md border-t border-[#E8DEC8] px-1.5 pt-1.5 pb-safe shadow-[0_-4px_20px_rgba(59,47,47,0.06)]"
      >
        <div className="grid grid-cols-6 gap-0.5 max-w-lg mx-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all ${
                  active
                    ? 'text-[#C86D3B] bg-[#F3ECE1]'
                    : 'text-[#6E5D5D] hover:text-[#3B2F2F]'
                }`}
              >
                <Icon className={`w-[19px] h-[19px] ${active ? 'stroke-[2.25]' : 'stroke-[1.75]'}`} />
                <span className={`text-[10px] mt-0.5 leading-tight ${active ? 'font-semibold' : 'font-medium'}`}>
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
