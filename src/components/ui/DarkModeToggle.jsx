import React from 'react';
import { Sun, Moon } from 'lucide-react';

const DarkModeToggle = ({ isDark, onToggle }) => {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-pressed={isDark}
      className="relative flex items-center justify-between w-14 h-9 px-1.5 rounded-full bg-surface-soft border border-border transition-colors duration-200 cursor-pointer"
    >
      <Sun
        size={14}
        strokeWidth={1.75}
        className={`transition-opacity duration-200 ${isDark ? 'opacity-40 text-muted' : 'opacity-0'}`}
      />
      <Moon
        size={14}
        strokeWidth={1.75}
        className={`transition-opacity duration-200 ${isDark ? 'opacity-0' : 'opacity-40 text-muted'}`}
      />

      <span
        aria-hidden="true"
        className={`absolute top-1 left-1 w-6 h-6 rounded-full bg-surface border border-border flex items-center justify-center transition-transform duration-200 shadow-sm ${
          isDark ? 'translate-x-6' : 'translate-x-0'
        }`}
      >
        {isDark ? (
          <Moon size={13} strokeWidth={1.75} className="text-primary-text" />
        ) : (
          <Sun size={13} strokeWidth={1.75} className="text-reward" />
        )}
      </span>
    </button>
  );
};

export default DarkModeToggle;
