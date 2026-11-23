import type { Mascot } from "./Mascot.svelte.ts";

type DialogueNode = { text: string; options: DialogueOption[] };
type DialogueOption = { label: string; next: string };

let today = new Date();
let curHr = today.getHours();
let timeOfDay = null;

if (curHr < 12) {
  timeOfDay = "morning";
} else if (curHr < 18) {
  timeOfDay = "afternoon";
} else {
  timeOfDay = "evening";
}

export const DEFAULT_DIALOGUE: Record<string, DialogueNode> = {
  start: {
    text: `Good ${timeOfDay}! Welcome to my website. Are you here for business or leisure?`,
    options: [
      { label: "business", next: "question" },
      { label: "leisure", next: "meme" },
    ],
  },
  meme: {
    text: "676767676767 lol",
    options: [],
  },
  question: {
    text: "what's your favorite color?",
    options: [
      { label: "blue!", next: "start" },
      { label: "red", next: "meme" },
    ],
  },
};

export class Dialogue {
  mascot: Mascot;
  dialogue;
  currDialogueNode: DialogueNode;
  dialogueHistory: DialogueNode[];

  constructor(dialogue: Record<string, DialogueNode>, mascot: Mascot) {
    this.dialogue = dialogue;
    this.mascot = mascot;
    this.currDialogueNode = $state(dialogue.start);
    this.dialogueHistory = [];
  }

  start() {
    this.mascot.say(this.currDialogueNode.text);
  }

  destroy() {
    this.dialogueHistory.length = 0;
  }

  goTo(key: string) {
    this.dialogueHistory.push(this.currDialogueNode);
    this.currDialogueNode = this.dialogue[key];
    this.mascot.currentDialogueLine = this.currDialogueNode.text;
    this.mascot.say(this.mascot.currentDialogueLine);
  }

  goBack() {
    let last = this.dialogueHistory.pop();
    if (last) {
      this.currDialogueNode = last;
      this.mascot.currentDialogueLine = this.currDialogueNode.text;
      this.mascot.say(this.mascot.currentDialogueLine);
    }
  }
}
