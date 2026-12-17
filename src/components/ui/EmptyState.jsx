import React from 'react';
import Mascot from './Mascot';
import Button from './Button';

const EmptyState = ({
  mood = 'sleepy',
  message = 'No practice saved yet. Start with one sound.',
  actionLabel,
  onAction,
  actionTo,
  className = '',
}) => (
  <div className={`flex flex-col items-center justify-center text-center p-8 rounded-card bg-surface border border-border ${className}`}>
    <Mascot mood={mood} size={88} className="mb-4" />
    <p className="text-[16px] text-muted max-w-sm mb-5">{message}</p>
    {actionLabel && (onAction || actionTo) && (
      <Button variant="primary" onClick={onAction} to={actionTo}>
        {actionLabel}
      </Button>
    )}
  </div>
);

export default EmptyState;

