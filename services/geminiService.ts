import { GoogleGenAI } from "@google/genai";
import { TravelFormData, GroundingChunk } from "../types";

// Safety check for API key
const getApiKey = () => {
  if (!process.env.API_KEY) {
    console.error("API_KEY is missing from environment variables.");
    throw new Error("API Key not found. Please checks your env configuration.");
  }
  return process.env.API_KEY;
};

export async function generateTravelPlan(formData: TravelFormData): Promise<{ text: string, groundingChunks: GroundingChunk[] }> {
  const ai = new GoogleGenAI({ apiKey: getApiKey() });
  
  const { destination, days, interests, budget, lang } = formData;
  
  const prompt = `Act as an expert travel planner. Create a detailed ${days}-day itinerary for a trip to ${destination}.
  
  Constraints & Preferences:
  - Language: ${lang === 'zh' ? 'Traditional Chinese (Taiwan)' : lang === 'ja' ? 'Japanese' : 'English'}
  - Budget: ${budget} (Total or daily average, assume local currency if not specified)
  - Interests: ${interests}
  
  Requirements:
  1. Break down the plan by Day (Day 1, Day 2...).
  2. For each day, suggest specific real places, attractions, and restaurants.
  3. Include a "Where to Stay" section with specific hotel recommendations.
  4. Provide a brief budget breakdown.
  5. Use bullet points and bold text for readability.
  
  Crucial: Use the provided Google Maps and Search tools to find REAL, currently open places and up-to-date information. Do not hallucinate places.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        tools: [{ googleMaps: {} }, { googleSearch: {} }],
        // responseSchema is NOT allowed when using Search/Maps tools
      }
    });

    const text = response.text || "Sorry, I couldn't generate a plan at this time.";
    
    // Extract grounding chunks (Maps/Search results)
    // The SDK structure for grounding chunks can be nested in candidates
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    return {
      text,
      groundingChunks: groundingChunks as GroundingChunk[]
    };

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
}