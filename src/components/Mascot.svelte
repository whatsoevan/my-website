<script>
  import { onMount } from "svelte";
  let eye = $state("'");
  const EYE_OPEN = "'";
  const EYE_CLOSED = " ̌";

  let mouth = $state("ᵕ");
  const MOUTH_CLOSED = "ᵕ";
  const MOUTH_OPEN = "·";
  let faceOverride = $state("");

  let currentDialogueLine = $state("");

  let currentFace = $derived(
    faceOverride ? faceOverride : `(${eye}${mouth}${eye})`,
  );

  let abortController;
  let blinkTicket;
  let idleTicket;

  function pause(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function blink() {
    if (faceOverride) {
      return;
    } else {
      eye = EYE_CLOSED;
      await pause(150);
      eye = EYE_OPEN;
    }
  }

  function randomInterval(min, max) {
    return min + Math.random() * (max - min);
  }

  async function blinkAlarm() {
    await blink();
    blinkTicket = setTimeout(blinkAlarm, randomInterval(2000, 6000));
  }

  onMount(() => {
    blinkAlarm();
    return () => {
      clearTimeout(blinkTicket);
      clearTimeout(idleTicket);
    };
  });

  function sleep(ms, signal) {
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(resolve, ms);
      signal.addEventListener("abort", () => {
        clearTimeout(timeout);
        reject(new DOMException("stopped", "AbortError"));
      });
    });
  }

  async function startAct(act) {
    abortController?.abort();
    let myAbortController = new AbortController();
    abortController = myAbortController;
    faceOverride = "";
    clearTimeout(idleTicket);
    try {
      await act(myAbortController.signal);
    } catch (error) {
      if (error.name === "AbortError") {
      } else {
        throw error;
      }
    } finally {
      if (myAbortController === abortController) {
        faceOverride = "";
        mouth = MOUTH_CLOSED;
        idleTicket = setTimeout(
          () => startAct(yawn),
          randomInterval(5000, 10000),
        );
      }
    }
  }

  const YAWN = [
    { face: "(-o-)", ms: 1000 },
    { face: "(-O-)", ms: 1000 },
    { face: "(-o-)💤", ms: 1000 },
    { face: "(-_-)", ms: 1000 },
  ];

  async function yawn(signal) {
    for (let elem of YAWN) {
      faceOverride = elem.face;
      await sleep(elem.ms, signal);
    }
    faceOverride = "";
  }

  async function cheer(signal) {
    faceOverride = "(^o^)";
    await sleep(3000, signal);
  }

  async function talk(str, signal) {
    currentDialogueLine = "";
    for (let char of str) {
      if (/[.,?!;:]/.test(char)) {
        currentDialogueLine += char;
        mouth = MOUTH_CLOSED;
        await sleep(200, signal);
      } else {
        currentDialogueLine += char;
        mouth = MOUTH_OPEN;
        await sleep(40, signal);
      }
    }
  }

  function stop() {
    abortController?.abort();
  }
</script>

<pre class="font-mono text-3xl font-bold">{currentFace}</pre>
<p>{currentDialogueLine}</p>

<button
  onclick={() =>
    startAct((signal) =>
      talk(
        "Hey! Just testing out this rewrite from memory. Does this work?",
        signal,
      ),
    )}>talk</button
>
<button onclick={() => startAct(cheer)}>cheer</button>
<button onclick={stop}>stop</button>
