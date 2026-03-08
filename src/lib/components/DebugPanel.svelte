<script lang="ts">
    import { conversationState } from '$lib/conversationManager.svelte';
</script>

<hr />
<section>
    <h2>Debug Panel</h2>
    <table border="1">
        <thead>
            <tr>
                <th>Key</th>
                <th>Value (Live)</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td><strong>Last Transcript (zh-TW)</strong></td>
                <td>{conversationState.last_transcript}</td>
            </tr>
            <tr>
                <td><strong>Extracted Meaning (EN)</strong></td>
                <td>{conversationState.last_meaning}</td>
            </tr>
            <tr>
                <td><strong>Detected Intents</strong></td>
                <td>{conversationState.detected_intents.join(', ')}</td>
            </tr>
            <tr>
                <td><strong>Engines</strong></td>
                <td>
                    Rec: {conversationState.recognition_engine} | 
                    Play: {conversationState.playback_engine}
                </td>
            </tr>
            <tr>
                <td><strong>Raw LLM JSON</strong></td>
                <td><pre>{JSON.stringify(conversationState.raw_llm_json, null, 2)}</pre></td>
            </tr>
            <tr>
                <td><strong>Conversation History</strong></td>
                <td>
                    <ul>
                        {#each conversationState.conversation_history as turn}
                            <li>
                                <strong>{turn.role}</strong>: 
                                {typeof turn.content === 'string' ? turn.content : JSON.stringify(turn.content)}
                            </li>
                        {/each}
                    </ul>
                </td>
            </tr>
        </tbody>
    </table>
</section>
