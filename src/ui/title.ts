import { type Readout, readout } from "./readout.ts";
import type { Theme } from "./theme.ts";

// The words that head a card, in the theme's title step; they can change in place, as a heading that counts something does.
export function title(panel: BS.UIPanel, parent: BS.UIElement, theme: Theme, words: string): Readout {
  const heading = readout(panel, parent, theme, { variant: theme.type.title });
  heading.set(words);
  return heading;
}
