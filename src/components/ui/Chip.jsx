import React from 'react';

const Chip = ({ selected = false, onClick, children, className = '', ...props }) => {
  const base =
    'inline-flex items-center justify-center gap-1.5 h-8 px-3.5 rounded-full text-[14px] font-medium whitespace-nowrap transition border cursor-pointer';

  const stateClasses = selected
    ? 'bg-primary-soft text-primary-text border-primary/30'
    : 'bg-surface-soft text-muted border-transparent hover:text-text hover:border-border';

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`${base} ${stateClasses} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
};

export default Chip;

