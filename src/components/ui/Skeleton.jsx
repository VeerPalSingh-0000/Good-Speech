import React from 'react';

export const Skeleton = ({ className = 'h-4 w-full' }) => (
  <div
    aria-hidden="true"
    className={`animate-pulse bg-surface-soft rounded-control ${className}`}
  />
);

export default Skeleton;

