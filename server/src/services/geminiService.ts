
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey || '');
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" }); // Using a fast, capable model

export class GeminiService {

    static async generateText(prompt: string): Promise<string> {
        if (!apiKey) {
            throw new Error("GEMINI_API_KEY is not set in environment variables.");
        }
        try {
            const result = await model.generateContent(prompt);
            const response = await result.response;
            return response.text();
        } catch (error) {
            console.error("Gemini API Error:", error);
            throw new Error(`Failed to generate content from Gemini: ${error instanceof Error ? error.message : String(error)}`);
        }
    }

    static async generateJSON(prompt: string): Promise<any> {
        if (!apiKey) {
            throw new Error("GEMINI_API_KEY is not set.");
        }
        try {
            // Force JSON response by appending instruction
            const jsonPrompt = `${prompt} \n\n respond with valid JSON only. Do not wrap in markdown code blocks.`;
            const result = await model.generateContent(jsonPrompt);
            const response = await result.response;
            let text = response.text();

            // Clean up markdown code blocks if present (common issue)
            text = text.replace(/```json/g, '').replace(/```/g, '').trim();

            return JSON.parse(text);
        } catch (error) {
            console.error("Gemini JSON Error:", error);
            throw new Error("Failed to generate JSON from Gemini.");
        }
    }
}
