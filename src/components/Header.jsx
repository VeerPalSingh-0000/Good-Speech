import React, { useState, memo, useCallback, useEffect } from 'react';
import { ChevronDown, LogOut, User, MessageCircle } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';
import DarkModeToggle from './ui/DarkModeToggle';

const VIEW_TITLES = {
  home: 'Home',
  program: 'Your program',
  varnmala: 'Varnmala & Swar',
  stories: 'Stories',
  'easy-onset': 'Easy Onset',
  breathing: 'Breathing',
  twisters: 'Tongue Twisters',
  mirror: 'Mirror',
  records: 'My records',
  history: 'Analytics',
  learn: 'Learn',
  profile: 'Profile',
};

const getPageTitle = (currentView) => {
  if (currentView.startsWith('program/day/')) {
    const day = currentView.split('/').pop();
    return `Day ${day}`;
  }
  return VIEW_TITLES[currentView] || 'SpeechGood';
};

const Header = ({ user, onLogout, currentView, setCurrentView }) => {
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  const handleLogout = useCallback(() => {
    setProfileMenuOpen(false);
    onLogout();
  }, [onLogout]);

  useEffect(() => {
    if (!profileMenuOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') setProfileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [profileMenuOpen]);

  const userName = user?.displayName || user?.email?.split('@')[0] || 'User';
  const userInitial = userName.charAt(0).toUpperCase();
  const pageTitle = getPageTitle(currentView);

  return (
    <header className="app-shell-chrome sticky top-0 z-40 w-full bg-bg/95 backdrop-blur-sm border-b border-border transition-opacity duration-300">
      <div className="max-w-[1120px] mx-auto px-4 lg:px-8 h-14 lg:h-16 flex items-center justify-between gap-3">
        {/* Mobile Brand */}
        <button
          type="button"
          onClick={() => setCurrentView('home')}
          className="lg:hidden flex items-center gap-2 min-h-11 pr-2 cursor-pointer"
        >
          <div className="w-8 h-8 rounded-tile bg-primary text-white flex items-center justify-center shrink-0">
            <MessageCircle size={16} strokeWidth={2} />
          </div>
          <span className="text-[18px] font-bold font-display text-text">SpeechGood</span>
        </button>

        {/* Desktop Page Title */}
        <div className="hidden lg:flex items-center">
          <p className="text-[18px] font-semibold font-display text-text">{pageTitle}</p>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5 ml-auto">
          <DarkModeToggle isDark={theme === 'dark'} onToggle={toggleTheme} />

          {/* Avatar Menu */}
          <div className="relative">
            {profileMenuOpen && (
              <div
                className="fixed inset-0 z-10"
                aria-hidden="true"
                onClick={() => setProfileMenuOpen(false)}
              />
            )}

            <button
              type="button"
              aria-label="Open account menu"
              aria-expanded={profileMenuOpen}
              aria-haspopup="menu"
              onClick={() => setProfileMenuOpen((v) => !v)}
              className="relative z-20 flex items-center gap-2 min-h-11 pl-1.5 pr-2.5 rounded-full bg-surface border border-border hover:bg-surface-soft transition cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-primary-soft text-primary-text font-semibold text-[14px] flex items-center justify-center overflow-hidden shrink-0">
                {user?.photoURL ? (
                  <img src={user.photoURL} alt={userName} className="w-full h-full object-cover" />
                ) : (
                  <span>{userInitial}</span>
                )}
              </div>
              <span className="hidden sm:inline text-[14px] font-medium text-text max-w-[120px] truncate">
                {userName}
              </span>
              <ChevronDown
                size={16}
                strokeWidth={1.75}
                className={`text-muted transition-transform duration-150 ${
                  profileMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {profileMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 top-full mt-2 w-60 bg-surface border border-border rounded-[20px] shadow-floating overflow-hidden z-30"
              >
                <div className="px-4 py-3 border-b border-border">
                  <p className="text-[15px] font-semibold text-text truncate">{userName}</p>
                  <p className="text-[13px] text-muted truncate">{user?.email}</p>
                </div>

                <div className="p-1.5 space-y-0.5">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      setCurrentView('profile');
                    }}
                    className="w-full flex items-center gap-3 px-3 min-h-11 rounded-control text-[15px] font-medium text-text hover:bg-surface-soft transition cursor-pointer"
                  >
                    <User size={18} strokeWidth={1.75} className="text-muted" />
                    <span>Profile</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-3 min-h-11 rounded-control text-[15px] font-medium text-danger hover:bg-danger/10 transition cursor-pointer"
                  >
                    <LogOut size={18} strokeWidth={1.75} />
                    <span>Sign out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default memo(Header);
