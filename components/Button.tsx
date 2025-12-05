import React from 'react';

interface ButtonProps {
  label: string;
  onClick: () => void;
  className?: string;
  variant?: 'default' | 'operation' | 'function' | 'evaluate';
  span?: number;
}

const Button: React.FC<ButtonProps> = ({ 
  label, 
  onClick, 
  className = '', 
  variant = 'default',
  span = 1 
}) => {
  
  const baseStyles = "h-16 sm:h-20 text-xl sm:text-2xl font-medium rounded-2xl transition-all duration-200 active:scale-95 flex items-center justify-center select-none shadow-lg";
  
  const variants = {
    default: "bg-neutral-800 text-neutral-200 hover:bg-neutral-700 active:bg-neutral-600", // Numbers
    operation: "bg-black text-neutral-200 hover:bg-neutral-900 border border-neutral-800", // +, -, *, /
    function: "bg-neutral-400 text-black hover:bg-neutral-300 font-semibold", // AC, DEL
    evaluate: "bg-white text-black hover:bg-neutral-200 font-bold", // =
  };

  const spanClass = span === 2 ? 'col-span-2' : 'col-span-1';

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${spanClass} ${className}`}
      onClick={onClick}
    >
      {label}
    </button>
  );
};

export default Button;
