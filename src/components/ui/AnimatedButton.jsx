import React from 'react';
import Button from './Button';

const AnimatedButton = ({ children, onClick, className = '', icon = null, disabled = false, ...props }) => {
  return (
    <Button onClick={onClick} disabled={disabled} className={className} {...props}>
      {icon && <span className="shrink-0 flex items-center">{icon}</span>}
      <span>{children}</span>
    </Button>
  );
};

export default AnimatedButton;
