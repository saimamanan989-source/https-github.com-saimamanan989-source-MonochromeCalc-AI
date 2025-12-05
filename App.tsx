import React, { useReducer, useState } from 'react';
import { CalculatorState, CalculatorAction, CalculatorActionType, Operation } from './types';
import { CALCULATOR_BUTTONS } from './constants';
import Button from './components/Button';
import Display from './components/Display';
import { solveWithGemini } from './services/geminiService';
import { GoogleGenAI } from "@google/genai";

// Helper for math logic
const evaluate = ({ currentOperand, previousOperand, operation }: CalculatorState): string => {
  const prev = parseFloat(previousOperand || '0');
  const current = parseFloat(currentOperand || '0');
  if (isNaN(prev) || isNaN(current)) return "";
  
  let computation = 0;
  switch (operation) {
    case Operation.ADD:
      computation = prev + current;
      break;
    case Operation.SUBTRACT:
      computation = prev - current;
      break;
    case Operation.MULTIPLY:
      computation = prev * current;
      break;
    case Operation.DIVIDE:
      if (current === 0) return "Error";
      computation = prev / current;
      break;
  }
  return computation.toString();
};

const reducer = (state: CalculatorState, action: CalculatorAction): CalculatorState => {
  switch (action.type) {
    case CalculatorActionType.ADD_DIGIT:
      if (state.overwrite) {
        return {
          ...state,
          currentOperand: action.payload?.digit || null,
          overwrite: false,
          error: null
        };
      }
      if (action.payload?.digit === "0" && state.currentOperand === "0") return state;
      if (action.payload?.digit === "." && state.currentOperand?.includes(".")) return state;
      
      return {
        ...state,
        currentOperand: `${state.currentOperand || ""}${action.payload?.digit}`,
        error: null
      };
      
    case CalculatorActionType.CHOOSE_OPERATION:
      if (state.currentOperand == null && state.previousOperand == null) return state;

      if (state.currentOperand == null) {
        return {
          ...state,
          operation: action.payload?.operation || null,
        };
      }

      if (state.previousOperand == null) {
        return {
          ...state,
          operation: action.payload?.operation || null,
          previousOperand: state.currentOperand,
          currentOperand: null,
        };
      }

      return {
        ...state,
        previousOperand: evaluate(state),
        operation: action.payload?.operation || null,
        currentOperand: null,
      };

    case CalculatorActionType.CLEAR:
      return {
        ...state,
        currentOperand: null,
        previousOperand: null,
        operation: null,
        error: null,
        aiQuery: "",
      };

    case CalculatorActionType.DELETE_DIGIT:
      if (state.overwrite) {
        return {
          ...state,
          overwrite: false,
          currentOperand: null,
        };
      }
      if (state.currentOperand == null) return state;
      if (state.currentOperand.length === 1) {
        return { ...state, currentOperand: null };
      }

      return {
        ...state,
        currentOperand: state.currentOperand.slice(0, -1),
      };

    case CalculatorActionType.EVALUATE:
      if (
        state.operation == null ||
        state.currentOperand == null ||
        state.previousOperand == null
      ) {
        return state;
      }
      
      const result = evaluate(state);
      if (result === "Error") {
         return {
             ...state,
             error: "Cannot divide by zero",
             currentOperand: null,
             previousOperand: null,
             operation: null,
             overwrite: true
         }
      }

      return {
        ...state,
        overwrite: true,
        previousOperand: null,
        operation: null,
        currentOperand: result,
      };

    case CalculatorActionType.SET_AI_RESULT:
       return {
           ...state,
           currentOperand: action.payload?.aiResult || null,
           previousOperand: null,
           operation: null,
           overwrite: true,
           error: null
       }
       
    default:
      return state;
  }
};

const initialState: CalculatorState = {
  currentOperand: null,
  previousOperand: null,
  operation: null,
  overwrite: false,
  isAiMode: false,
  aiQuery: "",
  aiLoading: false,
};

function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [aiMode, setAiMode] = useState(false);
  const [aiQuery, setAiQuery] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  // Gemini Integration
  const handleAiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiQuery.trim()) return;

    setAiLoading(true);
    const result = await solveWithGemini(aiQuery);
    setAiLoading(false);
    
    // Check if result is a number to put in calculator, otherwise just show it
    const isNum = !isNaN(parseFloat(result));
    
    if (isNum) {
        dispatch({ type: CalculatorActionType.SET_AI_RESULT, payload: { aiResult: result }});
        setAiMode(false); // Switch back to calculator view to show result
    } else {
        // For text results, we might want to stay in AI mode or display an error in the calc
        // For this simple app, let's just alert or set the display to the text if it fits
        // If it's too long, maybe keep it in the input area?
        // Let's set it as error/text on display
        dispatch({ type: CalculatorActionType.SET_AI_RESULT, payload: { aiResult: "See AI Input" }});
        setAiQuery(result); // Show the explanation in the text box
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-black">
      <div className="w-full max-w-md bg-neutral-900 rounded-[2.5rem] p-6 sm:p-8 shadow-2xl border border-neutral-800 relative overflow-hidden">
        
        {/* Toggle AI Mode */}
        <div className="absolute top-4 right-6 z-10">
            <button 
                onClick={() => setAiMode(!aiMode)}
                className={`text-xs font-bold px-3 py-1 rounded-full transition-colors ${
                    aiMode ? 'bg-white text-black' : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700'
                }`}
            >
                {aiMode ? 'STANDARD' : 'ASK AI'}
            </button>
        </div>

        <div className="mb-2 text-neutral-500 font-medium tracking-widest text-xs uppercase pl-2">
            {aiMode ? "Natural Language Mode" : "Standard Mode"}
        </div>

        {aiMode ? (
            <div className="h-[500px] flex flex-col justify-between pt-8">
                 <div className="flex-grow flex flex-col items-center justify-center text-center space-y-4">
                     <div className="text-6xl text-neutral-700">
                         ✨
                     </div>
                     <p className="text-neutral-400 text-sm px-4">
                         Type a complex math problem or question. <br/>
                         E.g., "Square root of 144 plus 10%"
                     </p>
                 </div>
                 
                 <form onSubmit={handleAiSubmit} className="mt-6 flex flex-col gap-3">
                     <textarea
                        value={aiQuery}
                        onChange={(e) => setAiQuery(e.target.value)}
                        placeholder="Ask me anything math related..."
                        className="w-full bg-neutral-800 text-white rounded-2xl p-4 resize-none h-32 focus:outline-none focus:ring-2 focus:ring-neutral-600 placeholder-neutral-500 font-mono text-sm"
                     />
                     <button 
                        type="submit" 
                        disabled={aiLoading}
                        className="w-full h-14 bg-white text-black rounded-xl font-bold text-lg hover:bg-neutral-200 disabled:opacity-50 transition-colors flex items-center justify-center"
                     >
                         {aiLoading ? (
                             <span className="animate-pulse">Thinking...</span>
                         ) : "Solve"}
                     </button>
                 </form>
            </div>
        ) : (
            <>
                <Display 
                    currentOperand={state.currentOperand} 
                    previousOperand={state.previousOperand} 
                    operation={state.operation} 
                    error={state.error}
                />

                <div className="grid grid-cols-4 gap-3 sm:gap-4">
                    {CALCULATOR_BUTTONS.map((btn) => (
                        <Button
                            key={btn.label}
                            label={btn.label}
                            span={btn.span}
                            variant={btn.type as any}
                            onClick={() => {
                                if (btn.action === 'CLEAR') {
                                    dispatch({ type: CalculatorActionType.CLEAR });
                                } else if (btn.action === 'DELETE') {
                                    dispatch({ type: CalculatorActionType.DELETE_DIGIT });
                                } else if (btn.action === 'EVALUATE') {
                                    dispatch({ type: CalculatorActionType.EVALUATE });
                                } else if (btn.type === 'operation') {
                                    dispatch({ 
                                        type: CalculatorActionType.CHOOSE_OPERATION, 
                                        payload: { operation: btn.value as Operation } 
                                    });
                                } else {
                                    dispatch({ 
                                        type: CalculatorActionType.ADD_DIGIT, 
                                        payload: { digit: btn.value } 
                                    });
                                }
                            }}
                        />
                    ))}
                </div>
            </>
        )}
      </div>
      
      {/* Footer Info */}
      <div className="absolute bottom-4 text-neutral-600 text-xs text-center w-full pointer-events-none">
          React • Tailwind • Gemini
      </div>
    </div>
  );
}

export default App;
