<script>
  import { onMount } from "svelte";
  import { Mascot } from "./Mascot.svelte.js";
  import { Dialogue, DEFAULT_DIALOGUE } from "./Dialogue.svelte.js";

  let mascot = new Mascot();
  let dialogue = new Dialogue(DEFAULT_DIALOGUE, mascot);
  onMount(() => {
    mascot.start();
    dialogue.start();
    return () => {
      mascot.destroy();
    };
  });
</script>

<div class="flex gap-8">
  <pre class="font-mono text-3xl font-bold">{mascot.currentFace}</pre>
  <div>
    <p>{mascot.currentDialogueLine}</p>
    {#if !mascot.isSpeaking}
      {#each dialogue.currDialogueNode.options as option}
        <button
          onclick={() => dialogue.goTo(option.next)}
          class="block text-blue-500 underline hover:cursor-pointer"
        >
          > {option.label}</button
        >
      {/each}

      {#if dialogue.dialogueHistory.length > 0}
        <button
          onclick={() => dialogue.goBack()}
          class="block text-gray-500 underline hover:cursor-pointer"
        >
          > back</button
        >
      {/if}
    {/if}
  </div>
</div>

<!-- <button onclick={() => mascot.say("testing! does this work?")}>talk</button> -->
<!-- <button onclick={() => mascot.cheer()}>cheer</button> -->
<!-- <button onclick={() => mascot.stop()}>stop</button> -->
