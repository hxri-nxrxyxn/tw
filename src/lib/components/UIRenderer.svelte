<script lang="ts">
    import { conversationState, addModelResponse } from '$lib/conversationManager.svelte';

    function handleReply(option: any) {
        // Clear any ongoing speech
        window.speechSynthesis.cancel();

        // Speak Simplified Chinese reply for the other person
        const utterance = new SpeechSynthesisUtterance(option.zh);
        
        // Find a local Mandarin voice to minimize latency on Android
        const voices = window.speechSynthesis.getVoices();
        const localZhVoice = voices.find(v => v.lang.startsWith('zh') && v.localService) 
                           || voices.find(v => v.lang.startsWith('zh'));
        
        if (localZhVoice) {
            utterance.voice = localZhVoice;
            conversationState.playback_engine = `${localZhVoice.name} (${localZhVoice.localService ? 'Local' : 'Web/Network'})`;
        } else {
            utterance.lang = 'zh-CN';
            conversationState.playback_engine = 'Browser Default (zh-CN)';
        }
        
        window.speechSynthesis.speak(utterance);

        // Record in history
        addModelResponse(option);
    }
</script>

<section>
    {#if conversationState.last_meaning}
        <section>
            <h2>Translation (English)</h2>
            <p><strong>{conversationState.last_meaning}</strong></p>
        </section>

        <section>
            <h3>How would you like to respond?</h3>
            <div>
                {#each conversationState.raw_llm_json?.options || [] as option}
                    <button onclick={() => handleReply(option)}>
                        {option.en} <br />
                        <small>({option.zh})</small>
                    </button>
                {/each}
            </div>
        </section>
    {:else}
        <p>Start a conversation to see translations and replies.</p>
    {/if}
</section>
