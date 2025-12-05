import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';

const ai = new GoogleGenAI({ apiKey });

export const solveWithGemini = async (query: string): Promise<string> => {
  if (!apiKey) {
    return "Error: API Key missing";
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `You are a helpful mathematical assistant. 
      The user will provide a math question or expression.
      Solve it and provide ONLY the numeric result or a very brief conclusive sentence if it's a word problem.
      Do not show work unless explicitly asked.
      
      User Query: ${query}`,
      config: {
        thinkingConfig: { thinkingBudget: 0 } // Fast response needed
      }
    });

    return response.text?.trim() || "No result";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Error calculating";
  }
};
