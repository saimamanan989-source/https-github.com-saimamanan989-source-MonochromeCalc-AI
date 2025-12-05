import React from 'react';
import { INTEGER_FORMATTER } from '../constants';

interface DisplayProps {
  previousOperand: string | null;
  operation: string | null;
  currentOperand: string | null;
  error?: string | null;
}

const formatOperand = (operand: string | null): string => {
  if (operand == null) return "";
  const [integer, decimal] = operand.split(".");
  if (decimal == null) {
    return INTEGER_FORMATTER.format(parseFloat(integer));
  }
  return `${INTEGER_FORMATTER.format(parseFloat(integer))}.${decimal}`;
};

const Display: React.FC<DisplayProps> = ({ previousOperand, operation, currentOperand, error }) => {
  return (
    <div className="w-full bg-neutral-950 p-6 rounded-3xl mb-4 flex flex-col items-end justify-end h-32 sm:h-40 break-all shadow-inner border border-neutral-900">
      <div className="text-neutral-500 text-sm sm:text-lg h-6 mb-1 font-mono">
        {error ? '' : `${formatOperand(previousOperand)} ${operation || ''}`}
      </div>
      <div className={`text-4xl sm:text-6xl font-light font-mono ${error ? 'text-red-400 text-2xl' : 'text-white'}`}>
        {error ? error : formatOperand(currentOperand) || "0"}
      </div>
    </div>
  );
};

export default Display;
