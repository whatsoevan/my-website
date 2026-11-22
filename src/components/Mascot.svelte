<script>
  import { onMount } from "svelte";
  import { Mascot } from "./Mascot.svelte.js";

  let mascot = new Mascot();
  onMount(() => {
    mascot.start();
    return () => {
      mascot.destroy();
    };
  });
</script>

<pre class="font-mono text-3xl font-bold">{mascot.currentFace}</pre>
<p>{mascot.currentDialogueLine}</p>

<button onclick={() => mascot.say("testing! does this work?")}>talk</button>
<button onclick={() => mascot.cheer()}>cheer</button>
<button onclick={() => mascot.stop()}>stop</button>
