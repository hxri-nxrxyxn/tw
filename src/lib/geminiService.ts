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
            intent: "unknown",
            options: [{ en: "Could you repeat that?", zh: "请再说一遍？" }] 
        };
    }
}

/**
 * Sends transcript + context to Gemini and returns structured JSON
 */
export async function getTranslationAndReplies(chineseInput: string, history: any[], contextState: any) {
    const model = genAI.getGenerativeModel({ 
        model: "gemini-2.5-flash",
        generationConfig: { responseMimeType: "application/json" }
    });

    const contextHistory = history.map(h => `${h.role === 'user' ? 'They said' : 'I said'}: ${JSON.stringify(h.content)}`).join('\n');

    const systemPrompt = `
        You are a real-time translation assistant for an Indian student living in Taiwan. 
        Current Scenario: ${contextState.scenario}
        Current Location: ${contextState.location}
        Additional Context: ${contextState.additional_info || "None provided."}
        Recent History: ${contextHistory || "New conversation start."}
        
        Input: A string of transcribed Traditional Chinese (zh-TW).
...
        Task:
        1. Provide a direct English translation of what was said.
        2. Extract the intent (e.g., greeting, asking for price, ordering food, direction, generic).
        3. Provide exactly 5 reply options in English.
        4. For each English reply, provide the corresponding Simplified Chinese (zh-CN) translation.
        
        CRITICAL: Chinese replies must be extremely brief (1-4 words). Use the simplest possible vocabulary.
        
        QUANTITY/WEIGHT LOGIC: If the user is asked about quantity, weight, or numbers, ensure the 5 options include specific numeric/unit values relevant to the context (e.g., "1kg", "2kg", "500g", or "1", "2", "3") as the primary replies.
        
        Tones for the 5 options:
        - Option 1: Casual/Friendly
        - Option 2: Formal/Polite
        - Option 3: Curious/Follow-up question
        - Option 4: Brief/Minimalist (Yes/No/Thanks)
        - Option 5: Redirect/Exit (I don't understand/I'm a student)

        OUTPUT ONLY VALID JSON in this structure:
        {
            "translation": "English meaning here",
            "intent": "extracted intent here",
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
