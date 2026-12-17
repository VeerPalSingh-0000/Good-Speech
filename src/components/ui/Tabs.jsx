import React, { useId } from 'react';
import { motion } from 'framer-motion';

const Tabs = ({ items = [], value, onChange, ariaLabel = 'Sections', className = '' }) => {
  const layoutGroupId = useId();

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex p-1 bg-surface-soft border border-border rounded-full gap-1 max-w-full overflow-x-auto hide-scrollbar ${className}`}
    >
      {items.map((item) => {
        const isActive = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.value)}
            className={`relative z-10 inline-flex items-center justify-center gap-2 min-h-10 px-4 py-2 rounded-full text-[15px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              isActive ? 'text-text' : 'text-muted hover:text-text'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={`tab-pill-${layoutGroupId}`}
                transition={{ type: 'spring', stiffness: 400, damping: 32, duration: 0.25 }}
                className="absolute inset-0 bg-surface rounded-full border border-border/60 shadow-sm -z-10"
              />
            )}
            {item.icon && <span className="shrink-0 flex items-center">{item.icon}</span>}
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
};

export default Tabs;

