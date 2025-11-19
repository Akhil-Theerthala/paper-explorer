import { GoogleGenerativeAI } from "@google/generative-ai";
import type { PaperAnalysis } from "../types";

export const analyzePaper = async (
    apiKey: string,
    modelName: string,
    paperContent: string
): Promise<PaperAnalysis> => {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: modelName });

    const prompt = `
    Analyze the following academic paper content and extract the key information to build a "Bento Grid" summary.
    
    Paper Content (Truncated):
    ${paperContent.substring(0, 60000)}
    
    Output a JSON object with the following structure:
    {
      "title": "Paper Title",
      "overview": "A brief 2-3 sentence overview of the paper.",
      "cards": [
        {
          "id": "unique_id",
          "title": "Key Concept/Finding Title",
          "summary": "Short description (1-2 sentences).",
          "importance": 1, // 1 (Small), 2 (Medium), or 3 (Large) based on significance. Total grid should have a mix.
          "type": "concept", // or 'finding', 'methodology', 'metric'
          "promptForDetail": "A specific prompt to ask you later to get a deep dive explanation of this specific concept based on the paper."
        }
      ]
    }
    
    Generate 5-8 cards. Ensure a good mix of importance levels for a dynamic layout.
    Return ONLY valid JSON.
  `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Clean up markdown code blocks if present
    const jsonStr = text.replace(/```json/g, "").replace(/```/g, "").trim();

    try {
        return JSON.parse(jsonStr) as PaperAnalysis;
    } catch (e) {
        console.error("Failed to parse Gemini response:", text);
        throw new Error("Failed to parse Gemini response as JSON");
    }
};

export const expandCard = async (
    apiKey: string,
    modelName: string,
    paperContent: string,
    cardPrompt: string
): Promise<string> => {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: modelName });

    const prompt = `
    Referencing the following paper content:
    ${paperContent.substring(0, 40000)}
    
    Task: ${cardPrompt}
    
    Provide a detailed, engaging explanation suitable for a "Bento Card" expansion. 
    Include specific details, context, and caveats (e.g. dataset specifics, limitations).
    Format with Markdown. Keep it under 400 words.
  `;

    const result = await model.generateContent(prompt);
    return result.response.text();
};
