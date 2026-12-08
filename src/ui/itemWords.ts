import { TEXT } from "../text.ts";
import { textWidth, wrappedRows, type TextLook } from "./textMetrics.ts";

export interface ItemWords {
  words: string;
  look: TextLook;
}

export function itemWordOverflow(title: string, lines: ItemWords[], width: number, limit: number): string[] {
  const problems: string[] = [];
  for (const { words, look } of lines)
    for (const word of words.split(" "))
      if (textWidth(word, look) > width) problems.push(TEXT.ui.wordTooWide(word, words, width));
  const rows = lines.reduce((sum, { words, look }) => sum + wrappedRows(words, look, width), 0);
  if (rows > limit) problems.push(TEXT.ui.wordsTooTall(title, rows, limit));
  return problems;
}
