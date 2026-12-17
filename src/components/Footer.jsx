import React from 'react';
import { MessageCircle } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="border-t border-border bg-surface mt-auto">
      <div className="max-w-[1120px] mx-auto px-4 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-primary text-white flex items-center justify-center">
            <MessageCircle size={14} strokeWidth={2} />
          </div>
          <span className="font-display font-semibold text-[16px] text-text">SpeechGood</span>
        </div>

        <p className="text-[13px] text-muted">
          &copy; {new Date().getFullYear()} SpeechGood. Practice at your own pace.
        </p>

        <a
          href="https://github.com/VeerPalSingh-0000"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[13px] font-medium text-muted hover:text-primary-text transition-colors"
        >
          GitHub
        </a>
      </div>
    </footer>
  );
};

export default Footer;
