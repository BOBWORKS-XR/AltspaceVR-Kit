import type { ButtonSize, TextVariant, Theme, Tone } from "./theme.ts";

// a painted face is the scene's own board, its paper and frame in the texture; a paper face is a sheet and frame the panel draws
export type BoardFace = "painted" | "paper";

// one of a row of choices, in its own colour and a pale tint of it
export interface BoardChoice<Name extends string = string> {
  name: Name;
  colour: string;
  pale: string;
}

// A board is a column of these, top to bottom; each part that changes has a key its values are set by.
export type BoardPart =
  | {
      kind: "line";
      key: string;
      variant: TextVariant;
      gapAbove?: number;
      // a short word in a coloured pill beside the line
      badge?: boolean;
      // new words fade through rather than land in place, for a line that changes seldom and means something when it does
      fadeChanges?: boolean;
    }
  | { kind: "choices"; key: string; options: readonly BoardChoice[]; choose(name: string): void }
  | { kind: "meter"; key: string; gapAbove?: number }
  // takes the height left over, so what follows sits at the foot of the board
  | { kind: "spacer" }
  | { kind: "button"; key: string; size: ButtonSize; press(): void };

// words with players' own names in them; only these names are ever shortened to make a board fit, never the world's words
export interface NamedWords {
  names: readonly string[];
  compose(names: readonly string[]): string;
}

export type Words = string | NamedWords;

export interface BadgeValue {
  words: string;
  colour: string;
}

// everything a board shows at one moment; a line, badge or button left out or null is hidden
export interface BoardValues {
  lines: Readonly<Record<string, Words | null>>;
  badges?: Readonly<Record<string, BadgeValue | null>>;
  choices?: Readonly<Record<string, { picked: string; shown: boolean }>>;
  meters?: Readonly<Record<string, { value: number; tone: Tone }>>;
  buttons?: Readonly<Record<string, string | null>>;
}

export interface Canvas {
  width: number;
  height: number;
  // the canvas's inset from the panel's edge, the frame round it
  top: number;
  side: number;
}

// The rectangle the words keep inside, from the face's own size: a painted frame is a share of the face, a drawn one its border and padding.
export function boardCanvas(pixels: readonly [number, number], face: BoardFace, theme: Theme): Canvas {
  const [width, height] = pixels;
  const drawn = theme.sizes.frame + theme.cards.notice.padding;
  const top = face === "paper" ? drawn : height * theme.faceInset.top;
  const side = face === "paper" ? drawn : width * theme.faceInset.side;
  return { width: width - 2 * side, height: height - 2 * top, top, side };
}

export const composed = (words: Words): string => (typeof words === "string" ? words : words.compose(words.names));
