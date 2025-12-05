export enum CalculatorActionType {
  ADD_DIGIT = 'ADD_DIGIT',
  CHOOSE_OPERATION = 'CHOOSE_OPERATION',
  CLEAR = 'CLEAR',
  DELETE_DIGIT = 'DELETE_DIGIT',
  EVALUATE = 'EVALUATE',
  SET_ERROR = 'SET_ERROR',
  SET_AI_RESULT = 'SET_AI_RESULT'
}

export enum Operation {
  ADD = '+',
  SUBTRACT = '-',
  MULTIPLY = '*',
  DIVIDE = '÷'
}

export interface CalculatorState {
  currentOperand: string | null;
  previousOperand: string | null;
  operation: Operation | null;
  overwrite?: boolean;
  error?: string | null;
  isAiMode: boolean;
  aiQuery: string;
  aiLoading: boolean;
}

export interface CalculatorAction {
  type: CalculatorActionType;
  payload?: {
    digit?: string;
    operation?: Operation;
    error?: string;
    aiResult?: string;
    aiQuery?: string;
  };
}
