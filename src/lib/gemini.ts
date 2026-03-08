import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = "AIzaSyCq_NbeUavh1cr_p2xjOQTRXSTjYpnYMk8";
const genAI = new GoogleGenerativeAI(API_KEY);

function cleanAndParseJSON(raw: string) {
    try {
        const jsonMatch = raw.match(/\{[\s\S]*\}/);
        const cleanJson = jsonMatch ? jsonMatch[0] : raw;
        return JSON.parse(cleanJson);
    } catch (e) {
        console.error("JSON Parsing failed. Raw output was:", raw);
        return { 
            translation: "Error parsing response.", 
            options: [{ en: "Could you repeat that?", zh: "請再說一遍？" }] 
        };
    }
}

/**
 * Sends transcribed Chinese to Gemini and returns 5 curated English/Chinese responses.
 */
export async function getTranslationAndReplies(chineseInput: string) {
    const model = genAI.getGenerativeModel({ 
        model: "gemini-2.5-flash-lite",
        generationConfig: { responseMimeType: "application/json" }
    });

    const systemPrompt = `
        You are a real-time translation assistant for a student living in Taiwan. 
        Input: A string of transcribed Traditional Chinese (zh-TW).
        
        Task:
        1. Provide a direct English translation of what was said.
        2. Provide exactly 5 reply options in English for the user to choose from.
        3. For each English reply, provide the corresponding Simplified Chinese (zh-CN) translation (to make it easier for the user to read back/communicate).
        
        Tones for the 5 options:
        - Option 1: Casual/Friendly
        - Option 2: Formal/Polite
        - Option 3: Curious/Follow-up question
        - Option 4: Brief/Minimalist (Yes/No/Thanks)
        - Option 5: Redirect/Exit (I don't understand/I'm a student)

        OUTPUT ONLY VALID JSON in this structure:
        {
            "translation": "English meaning here",
            "options": [
                { "en": "Reply 1 English", "zh": "Reply 1 Simplified Chinese" },
                ... up to 5
            ]
        }
    `;

    try {
        const result = await model.generateContent([systemPrompt, `Input: ${chineseInput}`]);
        const responseText = result.response.text();
        return cleanAndParseJSON(responseText);
    } catch (error) {
        console.error("Gemini API Error:", error);
        return null;
    }
}
