# Taiwan Student Assistant - Conversation Engine

A real-time, low-latency translation and conversational assistant designed for students living in Taiwan. This app enables non-Mandarin speakers to communicate effectively with locals in Traditional Chinese (zh-TW) while understanding the conversation in English.

## Key Features

- **Real-time Transcription:** Uses the Web Speech API configured for Traditional Chinese (Taiwan) with auto-restart logic for persistent listening.
- **Context-Aware AI:** Powered by `gemini-2.5-flash`, the assistant uses conversation history, scenarios (Help, Buying, Directions), and locations (Market, University, Restaurant) to provide tailored translations and replies.
- **Simplified Reply System:** Gemini generates 5 minimalist Simplified Chinese (zh-CN) reply options (1-4 words) that are easy for students to read back or play via TTS.
- **Low-Latency Speech Synthesis:** Prioritizes local on-device voices to eliminate audio lag on Chrome Android.
- **Structured Conversation Engine:** Built with a clean architecture separating state management (`conversationManager`), API logic (`geminiService`), and modular UI components.
- **Developer Debug Panel:** Always-visible live-updating table showing raw LLM JSON, detected intents, and engine states.

## Technical Mandates

- **No CSS:** The project strictly prohibits CSS and `style` attributes. All UI is built using raw semantic HTML for maximum performance and clarity.
- **Framework:** SvelteKit with Svelte 5 (Runes).
- **Type Safety:** Fully implemented in TypeScript.

## Getting Started

1.  Clone the repository.
2.  Install dependencies: `npm install`.
3.  Run in development: `npm run dev`.
4.  Build for production: `npm run build`.

## Requirements

- A modern browser with Web Speech API support (Chrome recommended).
- A Google Gemini API Key (already configured in `src/lib/geminiService.ts`).
