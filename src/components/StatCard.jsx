import React, { memo } from 'react';
import Card from './ui/Card';

const StatCard = memo(({ title, value, subtitle, icon, tone = 'primary' }) => {
  const toneClasses = {
    primary: 'bg-primary-soft text-primary-text',
    reward: 'bg-reward/15 text-reward',
    success: 'bg-success-soft text-success',
  };

  return (
    <Card className="flex items-center gap-4">
      {icon && (
        <div
          className={`w-12 h-12 shrink-0 rounded-tile flex items-center justify-center ${
            toneClasses[tone] || toneClasses.primary
          }`}
        >
          {icon}
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-medium text-muted truncate">{title}</p>
        <p className="text-[22px] font-semibold font-display text-text tabular-nums leading-tight truncate">
          {value}
        </p>
        {subtitle && <p className="text-[13px] text-muted truncate mt-0.5">{subtitle}</p>}
      </div>
    </Card>
  );
});

StatCard.displayName = 'StatCard';

export default StatCard;
