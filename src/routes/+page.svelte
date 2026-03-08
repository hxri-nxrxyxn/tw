<script lang="ts">
    import { transcript, isListening, toggleListening, stableTranscript } from '$lib/transcription';
    import { getTranslationAndReplies } from '$lib/geminiService';
    import { conversationState, updateConversation } from '$lib/conversationManager.svelte';
    import UIRenderer from '$lib/components/UIRenderer.svelte';
    import DebugPanel from '$lib/components/DebugPanel.svelte';

    let loading = $state(false);

    // Watch stable transcript for changes to trigger Gemini
    $effect(() => {
        const text = $stableTranscript;
        if (text) {
            // Clear it immediately to prevent loops or multiple triggers
            stableTranscript.set("");
            handleConversationTurn(text);
        }
    });

    async function handleConversationTurn(text: string) {
        loading = true;
        
        // Pass current history and context to Gemini
        const geminiResult = await getTranslationAndReplies(
            text, 
            conversationState.conversation_history,
            conversationState.context
        );

        if (geminiResult) {
            // Update state through manager
            updateConversation(text, geminiResult);
            // Automatic playback of English translation removed as requested
        }
        
        loading = false;
    }
</script>

<h1>Taiwan Conversation Engine</h1>

<button onclick={toggleListening}>
    {#if $isListening}
        Stop Listening
    {:else}
        Start Listening (Taiwan Mandarin)
    {/if}
</button>

<section>
    <h3>Conversation Context</h3>
    <div>
        <strong>Scenario:</strong><br />
        <input type="radio" id="help" name="scenario" bind:group={conversationState.context.scenario} value="asking_for_help" />
        <label for="help">Asking for Help</label>
        <input type="radio" id="buying" name="scenario" bind:group={conversationState.context.scenario} value="buying" />
        <label for="buying">Buying/Ordering</label>
        <input type="radio" id="directions" name="scenario" bind:group={conversationState.context.scenario} value="asking_directions" />
        <label for="directions">Directions</label>
        <input type="radio" id="generic" name="scenario" bind:group={conversationState.context.scenario} value="generic" />
        <label for="generic">Generic</label>
    </div>

    <div>
        <strong>Location:</strong><br />
        <input type="radio" id="market" name="location" bind:group={conversationState.context.location} value="market" />
        <label for="market">Traditional Market</label>
        <input type="radio" id="university" name="location" bind:group={conversationState.context.location} value="university" />
        <label for="university">University</label>
        <input type="radio" id="restaurant" name="location" bind:group={conversationState.context.location} value="restaurant" />
        <label for="restaurant">Restaurant</label>
        <input type="radio" id="general" name="location" bind:group={conversationState.context.location} value="general" />
        <label for="general">General/Outside</label>
    </div>

    <div>
        <strong>Additional Context:</strong><br />
        <input 
            type="text" 
            placeholder="e.g. I am looking for bubble tea" 
            bind:value={conversationState.context.additional_info} 
        />
    </div>
</section>

<section>
    <h2>Live Transcription</h2>
    <p>{$transcript || "Waiting..."}</p>
</section>

{#if loading}
    <p>Processing turn...</p>
{/if}

<!-- Main Structured UI -->
<UIRenderer />

<!-- Always Visible Debug Panel -->
<DebugPanel />
