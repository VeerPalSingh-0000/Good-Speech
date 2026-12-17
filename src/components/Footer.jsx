import React from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="border-t border-border bg-surface mt-auto px-4 lg:px-8 pb-20 lg:pb-0">
      <div className="max-w-[1120px] mx-auto py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-primary text-white flex items-center justify-center shrink-0">
            <MessageCircle size={14} strokeWidth={2} />
          </div>
          <span className="font-display font-semibold text-[15px] text-text">SpeechGood</span>
          <span className="text-[13px] text-muted hidden md:inline">
            · Practice at your own pace
          </span>
        </div>

        <p className="text-[13px] text-muted">
          &copy; {new Date().getFullYear()} SpeechGood
        </p>

        <nav aria-label="Footer links" className="flex items-center gap-5 text-[13px] font-medium text-muted">
          <Link to="/program" className="hover:text-primary-text transition-colors">
            Program
          </Link>
          <Link to="/learn" className="hover:text-primary-text transition-colors">
            Learn
          </Link>
          <a
            href="https://github.com/VeerPalSingh-0000"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary-text transition-colors"
          >
            GitHub
          </a>
        </nav>
      </div>
    </footer>
  );
};

export default Footer;
