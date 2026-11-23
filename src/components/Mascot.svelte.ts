const EYE_OPEN = "'";
const EYE_CLOSED = " ̌";
const MOUTH_CLOSED = "ᵕ";
const MOUTH_OPEN = "·";

const IDLE_ANIMATIONS: Record<string, { face: string; ms: number }[]> = {
  yawn: [
    { face: "(-o-)", ms: 1000 },
    { face: "(-O-)", ms: 1000 },
    { face: "(-o-)💤", ms: 1000 },
    { face: "(-_-)", ms: 1000 },
  ],
  lookAround: [
    { face: "(¬_¬)", ms: 500 },
    { face: "(⌐_⌐)", ms: 500 },
    { face: "(¬_¬)", ms: 500 },
    { face: "(⌐_⌐)", ms: 500 },
  ],
  whistle: [
    { face: "(˘з˘)♪", ms: 1000 },
    { face: "(˘з˘)🎵", ms: 1000 },
    { face: "(˘з˘)♪", ms: 1000 },
  ],
};

function randomInterval(min: number, max: number) {
  return Math.floor(min + Math.random() * (max - min));
}

function sleep(ms: number, signal: AbortSignal) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => {
      clearTimeout(timeout);
      reject(new DOMException("stopped", "AbortError"));
    });
  });
}

function pause(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class Mascot {
  eye = $state("'");
  mouth = $state("ᵕ");
  faceOverride = $state("");
  currentDialogueLine = $state("");
  isSpeaking = $state(false);

  currentFace = $derived(
    this.faceOverride
      ? this.faceOverride
      : `(${this.eye}${this.mouth}${this.eye})`,
  );

  abortController: AbortController | undefined;
  blinkTicket: ReturnType<typeof setTimeout> | undefined;
  idleTicket: ReturnType<typeof setTimeout> | undefined;

  start() {
    this.#blinkAlarm();
  }
  destroy() {
    clearTimeout(this.blinkTicket);
    clearTimeout(this.idleTicket);
  }

  async startAct(act: (signal: AbortSignal) => Promise<void>) {
    this.abortController?.abort();
    let myAbortController = new AbortController();
    this.abortController = myAbortController;
    this.faceOverride = "";
    clearTimeout(this.idleTicket);
    try {
      await act(myAbortController.signal);
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
      } else {
        throw error;
      }
    } finally {
      if (myAbortController === this.abortController) {
        this.faceOverride = "";
        this.mouth = MOUTH_CLOSED;
        this.idleTicket = setTimeout(
          () => this.idle(),
          randomInterval(5000, 10000),
        );
      }
    }
  }

  finishLine() {}

  async #blink() {
    if (this.faceOverride) {
      return;
    } else {
      this.eye = EYE_CLOSED;
      await pause(150);
      this.eye = EYE_OPEN;
    }
  }

  idle() {
    return this.startAct((signal: AbortSignal) => this.#idle(signal));
  }
  async #idle(signal: AbortSignal) {
    const animations = Object.keys(IDLE_ANIMATIONS);
    const chosenAnimationName =
      animations[randomInterval(0, animations.length)];
    const chosenAnimation = IDLE_ANIMATIONS[chosenAnimationName];

    for (let elem of chosenAnimation) {
      this.faceOverride = elem.face;
      await sleep(elem.ms, signal);
    }
    this.faceOverride = "";
  }

  cheer() {
    return this.startAct((signal: AbortSignal) => this.#cheer(signal));
  }

  async #cheer(signal: AbortSignal) {
    this.faceOverride = "(^o^)";
    await sleep(3000, signal);
  }

  async #blinkAlarm() {
    await this.#blink();
    this.blinkTicket = setTimeout(
      () => this.#blinkAlarm(),
      randomInterval(2000, 6000),
    );
  }
  stop() {
    this.abortController?.abort();
  }

  say(text: string) {
    return this.startAct((signal: AbortSignal) => this.#say(text, signal));
  }

  async #say(str: string, signal: AbortSignal) {
    this.currentDialogueLine = "";
    this.isSpeaking = true;
    for (let char of str) {
      if (/[.,?!;:]/.test(char)) {
        this.currentDialogueLine += char;
        this.mouth = MOUTH_CLOSED;
        await sleep(200, signal);
      } else {
        this.currentDialogueLine += char;
        this.mouth = MOUTH_OPEN;
        await sleep(40, signal);
      }
    }
    this.isSpeaking = false;
  }
}
