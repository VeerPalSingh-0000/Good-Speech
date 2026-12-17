import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Button from './Button';

const BackButton = ({ onClick, label = 'Back', className = '' }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      navigate(-1);
    }
  };

  return (
    <Button
      variant="secondary"
      onClick={handleClick}
      className={`!min-h-11 !px-4 text-[14px] ${className}`}
    >
      <ArrowLeft size={18} strokeWidth={1.75} />
      <span>{label}</span>
    </Button>
  );
};

export default BackButton;
