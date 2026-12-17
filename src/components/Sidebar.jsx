import React, { memo } from 'react';
import {
  House,
  CalendarDays,
  AudioLines,
  BookOpen,
  Feather,
  Wind,
  Repeat,
  Video,
  BarChart3,
  GraduationCap,
  Flame,
  MessageCircle,
} from 'lucide-react';

const MAIN_NAV = [
  { key: 'home', label: 'Home', icon: House },
  { key: 'program', label: 'Program', icon: CalendarDays },
  { key: 'varnmala', label: 'Varnmala', icon: AudioLines },
  { key: 'stories', label: 'Stories', icon: BookOpen },
];

const PRACTICE_NAV = [
  { key: 'easy-onset', label: 'Easy Onset', icon: Feather },
  { key: 'breathing', label: 'Breathing', icon: Wind },
  { key: 'twisters', label: 'Twisters', icon: Repeat },
  { key: 'mirror', label: 'Mirror', icon: Video },
];

const YOU_NAV = [
  { key: 'history', label: 'Analytics', icon: BarChart3 },
  { key: 'learn', label: 'Learn', icon: GraduationCap },
];

const SidebarItem = memo(({ item, isActive, onClick }) => {
  const Icon = item.icon;
  return (
    <button
      type="button"
      onClick={() => onClick(item.key)}
      aria-current={isActive ? 'page' : undefined}
      className={`w-full flex items-center gap-3 px-3 min-h-10 py-2 rounded-control text-[15px] leading-tight transition-colors cursor-pointer ${
        isActive
          ? 'bg-primary-soft text-primary-text font-semibold'
          : 'text-muted font-medium hover:bg-surface-soft hover:text-text'
      }`}
    >
      <Icon size={19} strokeWidth={1.75} className="shrink-0" />
      <span className="truncate">{item.label}</span>
    </button>
  );
});

SidebarItem.displayName = 'SidebarItem';

const Sidebar = ({ currentView, setCurrentView, streak = 0 }) => {
  const isViewActive = (key) => {
    if (key === 'program' && currentView.startsWith('program')) return true;
    return currentView === key;
  };

  return (
    <aside
      aria-label="Primary navigation"
      className="app-shell-chrome hidden lg:flex flex-col w-[248px] shrink-0 bg-surface border-r border-border h-dvh sticky top-0 z-40 transition-opacity duration-300"
    >
      {/* Top Brand Header aligned to 64px Header height */}
      <div className="h-16 px-5 border-b border-border flex items-center shrink-0">
        <button
          type="button"
          onClick={() => setCurrentView('home')}
          className="flex items-center gap-2.5 text-left w-full rounded-control py-1 cursor-pointer"
        >
          <div className="w-9 h-9 rounded-tile bg-primary text-white flex items-center justify-center shrink-0">
            <MessageCircle size={18} strokeWidth={2} />
          </div>
          <span className="text-[21px] font-bold font-display text-text tracking-normal leading-none">
            SpeechGood
          </span>
        </button>
      </div>

      {/* Scrollable Nav Sections */}
      <div className="px-3.5 py-4 flex-1 overflow-y-auto space-y-5">
        <nav aria-label="Main sections" className="space-y-0.5">
          {MAIN_NAV.map((item) => (
            <SidebarItem
              key={item.key}
              item={item}
              isActive={isViewActive(item.key)}
              onClick={setCurrentView}
            />
          ))}
        </nav>

        <div className="pt-3 border-t border-border/70 space-y-1">
          <p className="px-3 pb-0.5 text-[12px] font-semibold text-muted">Practice</p>
          <nav aria-label="Practice tools" className="space-y-0.5">
            {PRACTICE_NAV.map((item) => (
              <SidebarItem
                key={item.key}
                item={item}
                isActive={isViewActive(item.key)}
                onClick={setCurrentView}
              />
            ))}
          </nav>
        </div>

        <div className="pt-3 border-t border-border/70 space-y-1">
          <p className="px-3 pb-0.5 text-[12px] font-semibold text-muted">You</p>
          <nav aria-label="Personal tools" className="space-y-0.5">
            {YOU_NAV.map((item) => (
              <SidebarItem
                key={item.key}
                item={item}
                isActive={isViewActive(item.key)}
                onClick={setCurrentView}
              />
            ))}
          </nav>
        </div>
      </div>

      {/* Compact Streak Footer */}
      <div className="px-3.5 py-3 border-t border-border shrink-0">
        <div className="flex items-center justify-between px-3 py-2 rounded-control bg-surface-soft">
          <div className="flex items-center gap-2">
            <Flame size={17} strokeWidth={2} className="text-reward shrink-0" />
            <span className="text-[14px] font-semibold text-text tabular-nums">
              {streak} {streak === 1 ? 'day' : 'days'}
            </span>
          </div>
          <span className="text-[12px] text-muted">Streak</span>
        </div>
      </div>
    </aside>
  );
};

export default memo(Sidebar);
