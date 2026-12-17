import React, { memo, useState } from 'react';
import {
  House,
  CalendarDays,
  AudioLines,
  BookOpen,
  LayoutGrid,
  Feather,
  Wind,
  Repeat,
  Video,
  Disc,
  BarChart3,
  GraduationCap,
  User,
  LogOut,
} from 'lucide-react';
import Modal from './ui/Modal';

const TABS = [
  { key: 'home', label: 'Home', icon: House },
  { key: 'program', label: 'Program', icon: CalendarDays },
  { key: 'varnmala', label: 'Practice', icon: AudioLines },
  { key: 'stories', label: 'Stories', icon: BookOpen },
];

const MORE_ITEMS = [
  { key: 'easy-onset', label: 'Easy Onset', icon: Feather, tileBg: 'bg-[#FBE1EE] dark:bg-[#B12F72]/20', iconColor: 'text-[#B12F72] dark:text-[#F48FB1]' },
  { key: 'breathing', label: 'Breathing', icon: Wind, tileBg: 'bg-[#D9F0F2] dark:bg-[#0E7180]/20', iconColor: 'text-[#0E7180] dark:text-[#5FD3E2]' },
  { key: 'twisters', label: 'Twisters', icon: Repeat, tileBg: 'bg-[#DFE9FB] dark:bg-[#2D5FC4]/20', iconColor: 'text-[#2D5FC4] dark:text-[#82A8F8]' },
  { key: 'mirror', label: 'Mirror', icon: Video, tileBg: 'bg-[#DDF2E8] dark:bg-[#1D7A55]/20', iconColor: 'text-[#1D7A55] dark:text-[#5FCB9C]' },
  { key: 'records', label: 'Records', icon: Disc, tileBg: 'bg-primary-soft', iconColor: 'text-primary-text' },
  { key: 'history', label: 'Stats', icon: BarChart3, tileBg: 'bg-primary-soft', iconColor: 'text-primary-text' },
  { key: 'learn', label: 'Learn', icon: GraduationCap, tileBg: 'bg-[#FCEBD5] dark:bg-[#A8520A]/20', iconColor: 'text-[#A8520A] dark:text-[#FDBA74]' },
  { key: 'profile', label: 'Profile', icon: User, tileBg: 'bg-surface-soft', iconColor: 'text-text' },
];

const BottomNav = ({ currentView, setCurrentView, onLogout }) => {
  const [moreOpen, setMoreOpen] = useState(false);

  const isTabActive = (key) => {
    if (key === 'program' && currentView.startsWith('program')) return true;
    return currentView === key;
  };

  const isMoreActive = MORE_ITEMS.some((item) => item.key === currentView);

  const handleMoreSelect = (key) => {
    setMoreOpen(false);
    setCurrentView(key);
  };

  return (
    <>
      <nav
        aria-label="Mobile navigation"
        className="app-shell-chrome lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface border-t border-border pb-[env(safe-area-inset-bottom)] transition-opacity duration-300"
      >
        <div className="flex items-center justify-around h-16 px-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = isTabActive(tab.key);
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setCurrentView(tab.key)}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col items-center justify-center flex-1 h-full gap-1 cursor-pointer transition-colors ${
                  active ? 'text-primary-text' : 'text-muted hover:text-text'
                }`}
              >
                <span
                  className={`flex items-center justify-center w-12 h-8 rounded-full transition-colors ${
                    active ? 'bg-primary-soft' : ''
                  }`}
                >
                  <Icon size={22} strokeWidth={1.75} />
                </span>
                <span className={`text-[12px] leading-none ${active ? 'font-semibold' : 'font-medium'}`}>
                  {tab.label}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            aria-expanded={moreOpen}
            className={`flex flex-col items-center justify-center flex-1 h-full gap-1 cursor-pointer transition-colors ${
              isMoreActive ? 'text-primary-text' : 'text-muted hover:text-text'
            }`}
          >
            <span
              className={`flex items-center justify-center w-12 h-8 rounded-full transition-colors ${
                isMoreActive ? 'bg-primary-soft' : ''
              }`}
            >
              <LayoutGrid size={22} strokeWidth={1.75} />
            </span>
            <span className={`text-[12px] leading-none ${isMoreActive ? 'font-semibold' : 'font-medium'}`}>
              More
            </span>
          </button>
        </div>
      </nav>

      <Modal
        open={moreOpen}
        onClose={() => setMoreOpen(false)}
        title="More tools"
      >
        <div className="grid grid-cols-3 gap-3 pb-2">
          {MORE_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = currentView === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleMoreSelect(item.key)}
                className={`flex flex-col items-center justify-center gap-2 p-3 min-h-[88px] rounded-tile border transition cursor-pointer ${
                  active
                    ? 'border-primary bg-primary-soft/50'
                    : 'border-border bg-surface hover:bg-surface-soft'
                }`}
              >
                <div className={`w-10 h-10 rounded-tile flex items-center justify-center ${item.tileBg} ${item.iconColor}`}>
                  <Icon size={20} strokeWidth={1.75} />
                </div>
                <span className="text-[13px] font-medium text-text text-center leading-tight">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {onLogout && (
          <div className="mt-4 pt-3 border-t border-border">
            <button
              type="button"
              onClick={() => {
                setMoreOpen(false);
                onLogout();
              }}
              className="w-full flex items-center justify-center gap-2 min-h-11 rounded-control text-[15px] font-semibold text-danger hover:bg-danger/10 transition cursor-pointer"
            >
              <LogOut size={18} strokeWidth={1.75} />
              <span>Sign out</span>
            </button>
          </div>
        )}
      </Modal>
    </>
  );
};

export default memo(BottomNav);
