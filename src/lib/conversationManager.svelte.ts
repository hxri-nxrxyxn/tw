export const conversationState = $state({
    user_profile: {
        name: "Student",
        role: "Language Learner in Taiwan",
        preferred_language: "English"
    },
    conversation_history: [] as { role: "user" | "model", content: any }[],
    detected_intents: [] as string[],
    last_transcript: "",
    last_meaning: "",
    last_ui_action: null as any,
    raw_llm_json: null as any,
    recognition_engine: "Browser Default",
    playback_engine: "Not used yet",
    context: {
        scenario: "generic",
        location: "general",
        additional_info: ""
    }
});

export function updateConversation(transcript: string, geminiResult: any) {
    conversationState.last_transcript = transcript;
    conversationState.last_meaning = geminiResult.translation;
    conversationState.raw_llm_json = geminiResult;
    
    // Update intent if present in LLM response (assuming future-proofing)
    if (geminiResult.intent) {
        conversationState.detected_intents.push(geminiResult.intent);
    }

    // Add to history
    conversationState.conversation_history.push({
        role: "user",
        content: { transcript, translation: geminiResult.translation }
    });
}

export function addModelResponse(selectedReply: any) {
    conversationState.conversation_history.push({
        role: "model",
        content: selectedReply
    });
}
