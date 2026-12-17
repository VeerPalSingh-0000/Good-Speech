import React from 'react';
import { motion } from 'framer-motion';

const ProgressBar = ({ value = 0, max = 100, label, className = '' }) => {
  const pct = max > 0 ? Math.min(100, Math.max(0, Math.round((value / max) * 100))) : 0;
  const isComplete = pct >= 100;

  return (
    <div
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label || 'Progress'}
      className={`w-full h-2 rounded-full bg-surface-soft overflow-hidden ${className}`}
    >
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className={`h-full rounded-full transition-colors ${isComplete ? 'bg-success' : 'bg-primary'}`}
      />
    </div>
  );
};

export default ProgressBar;

