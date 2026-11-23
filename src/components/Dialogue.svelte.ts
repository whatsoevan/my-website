import type { Mascot } from "./Mascot.svelte.ts";

type DialogueNode = { text: string; options: DialogueOption[] };
type DialogueOption = { label: string; next: string };

export const DEFAULT_DIALOGUE: Record<string, DialogueNode> = {
  start: {
    text: "Hey! Just testing this thing out.",
    options: [
      { label: "Go to question", next: "question" },
      { label: "Go to meme", next: "meme" },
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
