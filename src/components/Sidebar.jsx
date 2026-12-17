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
  Disc,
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
  { key: 'records', label: 'Records', icon: Disc },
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
      className={`w-full flex items-center gap-3 px-3.5 min-h-11 rounded-control text-[15px] font-medium transition-colors cursor-pointer ${
        isActive
          ? 'bg-primary-soft text-primary-text font-semibold'
          : 'text-muted hover:bg-surface-soft hover:text-text'
      }`}
    >
      <Icon size={20} strokeWidth={1.75} className="shrink-0" />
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
      className="app-shell-chrome hidden lg:flex flex-col w-[248px] shrink-0 bg-surface border-r border-border h-screen sticky top-0 z-40 transition-opacity duration-300"
    >
      <div className="p-5 flex-1 overflow-y-auto space-y-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => setCurrentView('home')}
          className="flex items-center gap-2.5 text-left w-full rounded-control py-1 cursor-pointer"
        >
          <div className="w-9 h-9 rounded-tile bg-primary text-white flex items-center justify-center shrink-0">
            <MessageCircle size={18} strokeWidth={2} />
          </div>
          <span className="text-[22px] font-bold font-display text-text tracking-normal">
            SpeechGood
          </span>
        </button>

        {/* Main */}
        <nav aria-label="Main sections" className="space-y-1">
          {MAIN_NAV.map((item) => (
            <SidebarItem
              key={item.key}
              item={item}
              isActive={isViewActive(item.key)}
              onClick={setCurrentView}
            />
          ))}
        </nav>

        {/* Practice */}
        <div className="space-y-1.5">
          <p className="px-3.5 text-[13px] font-medium text-muted">Practice</p>
          <nav aria-label="Practice tools" className="space-y-1">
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

        {/* You */}
        <div className="space-y-1.5">
          <p className="px-3.5 text-[13px] font-medium text-muted">You</p>
          <nav aria-label="Personal tools" className="space-y-1">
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

      {/* Bottom Streak Badge */}
      <div className="p-4 border-t border-border">
        <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-tile bg-surface-soft">
          <Flame size={18} strokeWidth={2} className="text-reward shrink-0" />
          <span className="text-[14px] font-semibold text-text tabular-nums">
            {streak} {streak === 1 ? 'day' : 'days'}
          </span>
        </div>
      </div>
    </aside>
  );
};

export default memo(Sidebar);
