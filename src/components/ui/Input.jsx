import React, { forwardRef, useId } from 'react';

const Input = forwardRef(
  ({ label, error, hint, id, className = '', wrapperClassName = '', rightSlot = null, leftSlot = null, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    const errorId = error ? `${inputId}-error` : undefined;
    const hintId = hint ? `${inputId}-hint` : undefined;
    const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

    return (
      <div className={`space-y-1.5 ${wrapperClassName}`}>
        {label && (
          <label htmlFor={inputId} className="block text-[14px] font-semibold text-text">
            {label}
          </label>
        )}
        {hint && (
          <p id={hintId} className="text-[13px] text-muted">
            {hint}
          </p>
        )}
        <div className="relative flex items-center">
          {leftSlot && (
            <span className="absolute left-3.5 text-muted pointer-events-none flex items-center">
              {leftSlot}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={describedBy}
            className={`w-full min-h-12 bg-surface-soft text-text placeholder:text-muted rounded-control border transition ${
              error ? 'border-danger focus:ring-2 focus:ring-danger/25' : 'border-border focus:border-primary focus:ring-2 focus:ring-primary/20'
            } ${leftSlot ? 'pl-11' : 'px-4'} ${rightSlot ? 'pr-12' : 'pr-4'} py-2.5 text-[16px] focus:outline-none ${className}`}
            {...props}
          />
          {rightSlot && (
            <div className="absolute right-2.5 flex items-center">
              {rightSlot}
            </div>
          )}
        </div>
        {error && (
          <p id={errorId} role="alert" className="text-[13px] font-medium text-danger">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;

