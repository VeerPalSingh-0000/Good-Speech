import React from 'react';
import { Link } from 'react-router-dom';

const Card = ({
  variant = 'default', // 'default' | 'hero'
  to,
  onClick,
  className = '',
  children,
  ...props
}) => {
  const isInteractive = Boolean(to || onClick);

  const variantClasses =
    variant === 'hero'
      ? 'bg-primary text-white border border-transparent shadow-raised'
      : 'bg-surface text-text border border-border';

  const interactiveClasses = isInteractive
    ? variant === 'hero'
      ? 'hover:bg-primary-hover transition duration-150 active:scale-[0.99] cursor-pointer text-left w-full'
      : 'hover:shadow-raised hover:border-primary/40 transition duration-150 active:scale-[0.99] cursor-pointer text-left w-full'
    : '';

  const classes = `rounded-card p-4 lg:p-6 ${variantClasses} ${interactiveClasses} ${className}`.trim();

  if (to) {
    return (
      <Link to={to} className={`block ${classes}`} {...props}>
        {children}
      </Link>
    );
  }

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={classes} {...props}>
        {children}
      </button>
    );
  }

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
};

export default Card;

