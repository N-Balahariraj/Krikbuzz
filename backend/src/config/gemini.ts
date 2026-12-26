import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({});

export const MODERATION_MODELS = ["gemini-3.5-flash-lite"];
export const COMMENTARY_MODELS = ["gemini-3.1-flash-lite", "gemini-3.6-flash", "gemini-3.8-flash"];

export async function askGemini(prompt: string, models: string[]): Promise<string> {
    for (const model of models) {
        try {
            const result = await ai.interactions.create({
                model,
                input: prompt,
                store: false,
            });

            if (result.output_text) return result.output_text;
        } 
        catch (error) {
            console.error(`${model} failed:`, error);
        }
    }
    throw new Error("All AI models failed");
}