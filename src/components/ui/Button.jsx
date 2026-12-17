import React, { forwardRef } from 'react';
import { Link } from 'react-router-dom';

const VARIANTS = {
  primary: 'bg-primary text-white hover:bg-primary-hover min-h-12 px-5',
  secondary: 'bg-surface text-text border border-border hover:bg-surface-soft min-h-12 px-5',
  soft: 'bg-primary-soft text-primary-text hover:opacity-90 min-h-11 px-4',
  ghost: 'bg-transparent text-muted hover:bg-surface-soft hover:text-text min-h-11 px-4',
  danger: 'bg-transparent text-danger hover:bg-danger/10 min-h-11 px-4',
  dangerSolid: 'bg-danger text-white hover:opacity-90 min-h-11 px-4',
  record: 'bg-primary text-white hover:bg-primary-hover w-[72px] h-[72px] !rounded-full p-0 shadow-raised',
};

const BASE =
  'inline-flex items-center justify-center gap-2 rounded-control font-semibold text-[16px] leading-[1.2] ' +
  'transition duration-150 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none cursor-pointer ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary select-none';

const Button = forwardRef(
  ({ variant = 'primary', to, type = 'button', className = '', children, ...props }, ref) => {
    const classes = `${BASE} ${VARIANTS[variant] || VARIANTS.primary} ${className}`.trim();

    if (to) {
      return (
        <Link ref={ref} to={to} className={classes} {...props}>
          {children}
        </Link>
      );
    }

    return (
      <button ref={ref} type={type} className={classes} {...props}>
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';

export default Button;

