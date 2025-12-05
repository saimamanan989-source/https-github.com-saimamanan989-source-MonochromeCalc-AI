import { Operation } from './types';

export const INTEGER_FORMATTER = new Intl.NumberFormat("en-us", {
  maximumFractionDigits: 0,
});

export const ACTIONS = {
  ADD_DIGIT: 'add-digit',
  CHOOSE_OPERATION: 'choose-operation',
  CLEAR: 'clear',
  DELETE_DIGIT: 'delete-digit',
  EVALUATE: 'evaluate',
};

// Button configuration for the grid layout
export const CALCULATOR_BUTTONS = [
  { label: 'AC', type: 'function', action: 'CLEAR', span: 2 },
  { label: 'DEL', type: 'function', action: 'DELETE' },
  { label: '÷', type: 'operation', value: Operation.DIVIDE },
  { label: '7', type: 'digit', value: '7' },
  { label: '8', type: 'digit', value: '8' },
  { label: '9', type: 'digit', value: '9' },
  { label: '*', type: 'operation', value: Operation.MULTIPLY },
  { label: '4', type: 'digit', value: '4' },
  { label: '5', type: 'digit', value: '5' },
  { label: '6', type: 'digit', value: '6' },
  { label: '-', type: 'operation', value: Operation.SUBTRACT },
  { label: '1', type: 'digit', value: '1' },
  { label: '2', type: 'digit', value: '2' },
  { label: '3', type: 'digit', value: '3' },
  { label: '+', type: 'operation', value: Operation.ADD },
  { label: '0', type: 'digit', value: '0', span: 2 }, // 0 usually spans 2
  { label: '.', type: 'digit', value: '.' },
  { label: '=', type: 'evaluate', action: 'EVALUATE' },
];
