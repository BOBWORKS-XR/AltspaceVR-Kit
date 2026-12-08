import type { ButtonSize, TextVariant } from "./theme.ts";

// biome-ignore format: Inter Regular's advance widths in ems from its hmtx table (the SDK draws every panel in it), kept in rows
const ADVANCES: Readonly<Record<string, number>> = {
  " ": 0.281, "!": 0.278, '"': 0.403, "#": 0.631, $: 0.638, "%": 0.812, "&": 0.639, "'": 0.222, "(": 0.362, ")": 0.362,
  "*": 0.5, "+": 0.659, ",": 0.28, "-": 0.46, ".": 0.276, "/": 0.357, "0": 0.625, "1": 0.464, "2": 0.605, "3": 0.636,
  "4": 0.642, "5": 0.608, "6": 0.624, "7": 0.571, "8": 0.616, "9": 0.624, ":": 0.276, ";": 0.28, "<": 0.659, "=": 0.659,
  ">": 0.659, "?": 0.507, "@": 0.936, A: 0.676, B: 0.651, C: 0.727, D: 0.719, E: 0.598, F: 0.587, G: 0.743, H: 0.74,
  I: 0.264, J: 0.543, K: 0.652, L: 0.562, M: 0.889, N: 0.753, O: 0.761, P: 0.635, Q: 0.761, R: 0.639, S: 0.638, T: 0.642,
  U: 0.741, V: 0.676, W: 0.949, X: 0.642, Y: 0.665, Z: 0.625, "[": 0.362, "\\": 0.357, "]": 0.362, "^": 0.469, _: 0.452,
  "`": 0.497, a: 0.564, b: 0.621, c: 0.558, d: 0.621, e: 0.582, f: 0.361, g: 0.609, h: 0.591, i: 0.237, j: 0.237, k: 0.544,
  l: 0.237, m: 0.869, n: 0.585, o: 0.597, p: 0.609, q: 0.609, r: 0.372, s: 0.523, t: 0.364, u: 0.581, v: 0.557, w: 0.812,
  x: 0.54, y: 0.557, z: 0.541, "{": 0.362, "|": 0.327, "}": 0.362, "~": 0.659, "·": 0.276, "…": 0.821, "•": 0.562,
  "–": 0.5, "—": 1, "’": 0.185,
};
// a letter the table lacks is measured as Inter's widest Latin letters are, and a CJK or emoji glyph as a full em
const OTHER_LETTER = 0.78;
const WIDE_GLYPH = 1;
const WIDE_FROM = 0x2e80;
// the font's ascent plus descent in ems, the height of each wrapped row
export const LINE_HEIGHT = 1.21;
// the app draws bold by thickening the regular face, which adds this many ems after every glyph
const BOLD_SPACING = 0.07;

export const ELLIPSIS = "…";

export interface TextLook {
  size: number;
  bold: boolean;
}

// the UI Kit's type scale (its --alt-font-size tokens) and which steps it sets in bold
export const KIT_TEXT: Readonly<Record<TextVariant, TextLook>> = {
  caption: { size: 12, bold: false },
  eyebrow: { size: 13, bold: true },
  small: { size: 14, bold: false },
  body: { size: 16, bold: false },
  "body-large": { size: 18, bold: false },
  label: { size: 20, bold: false },
  heading: { size: 22, bold: true },
  tab: { size: 24, bold: false },
  title: { size: 30, bold: true },
  display: { size: 34, bold: false },
  hero: { size: 40, bold: false },
};

// the UI Kit's buttons: a bold label that never wraps, in a pill this tall with this much room either side of it
export const KIT_BUTTONS: Readonly<Record<ButtonSize, TextLook & { height: number; padding: number }>> = {
  xs: { size: 15, bold: true, height: 32, padding: 14 },
  sm: { size: 15, bold: true, height: 36, padding: 16 },
  md: { size: 16, bold: true, height: 40, padding: 18 },
  lg: { size: 17, bold: true, height: 46, padding: 20 },
  xl: { size: 20, bold: false, height: 52, padding: 22 },
  xxl: { size: 22, bold: false, height: 60, padding: 24 },
};

const advanceOf = (glyph: string): number =>
  ADVANCES[glyph] ?? ((glyph.codePointAt(0) ?? 0) >= WIDE_FROM ? WIDE_GLYPH : OTHER_LETTER);

export function textWidth(words: string, look: TextLook): number {
  let ems = 0;
  for (const glyph of words) ems += advanceOf(glyph) + (look.bold ? BOLD_SPACING : 0);
  return ems * look.size;
}

// Rows the words wrap onto at this width, breaking at spaces and inside a word only when it is wider than a row by itself.
export function wrappedRows(words: string, look: TextLook, width: number): number {
  if (words === "") return 0;
  const space = textWidth(" ", look);
  let rows = 1;
  let used = 0;
  for (const word of words.split(" ")) {
    const wordWidth = textWidth(word, look);
    const needed = used === 0 ? wordWidth : used + space + wordWidth;
    if (needed <= width) {
      used = needed;
      continue;
    }
    if (used > 0) rows += 1;
    if (wordWidth <= width) {
      used = wordWidth;
      continue;
    }
    used = 0;
    for (const glyph of word) {
      const glyphWidth = textWidth(glyph, look);
      if (used + glyphWidth > width && used > 0) {
        rows += 1;
        used = 0;
      }
      used += glyphWidth;
    }
  }
  return rows;
}
