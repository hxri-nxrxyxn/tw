import { writable, get } from 'svelte/store';

export const transcript = writable("");
export const stableTranscript = writable("");
export const isListening = writable(false);

let recognition: any = null;
let accumulatedFinal = "";

export function toggleListening() {
    if (typeof window === 'undefined') return;

    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    
    if (!SpeechRecognition) {
        alert("Speech Recognition is not supported in this browser.");
        return;
    }

    const currentlyListening = get(isListening);

    if (currentlyListening) {
        isListening.set(false);
        if (recognition) {
            recognition.stop();
        }
    } else {
        isListening.set(true);
        stableTranscript.set("");
        transcript.set("");
        accumulatedFinal = "";
        
        recognition = new SpeechRecognition();
        recognition.lang = 'zh-TW';
        recognition.interimResults = true;
        recognition.continuous = true;

        recognition.onresult = (event: any) => {
            let interimTranscript = '';
            let currentSessionFinal = '';

            for (let i = event.resultIndex; i < event.results.length; ++i) {
                const result = event.results[i];
                const chunk = result[0].transcript.trim();
                
                if (result.isFinal && result[0].confidence > 0) {
                    currentSessionFinal += chunk + " ";
                } else {
                    interimTranscript += chunk;
                }
            }

            if (currentSessionFinal) {
                accumulatedFinal += currentSessionFinal;
            }

            transcript.set((accumulatedFinal + interimTranscript).trim());
        };

        recognition.onend = () => {
            const listening = get(isListening);
            
            // If the user didn't stop it, but the browser did, we just stop and process what we have
            // This prevents the weird restart loops
            isListening.set(false);

            const finalOutput = accumulatedFinal.trim();
            if (finalOutput) {
                console.log("Recognition ended. Processing final text:", finalOutput);
                stableTranscript.set(finalOutput);
            }
        };

        recognition.start();
    }
}
