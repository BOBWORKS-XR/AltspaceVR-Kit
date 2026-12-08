import { type BoardPart, type BoardValues, type Canvas, composed, type Words } from "./boardLayout.ts";
import { ELLIPSIS, KIT_BUTTONS, KIT_TEXT, LINE_HEIGHT, type TextLook, textWidth, wrappedRows } from "./textMetrics.ts";
import type { Theme } from "./theme.ts";

// the UI Kit's large progress bar's track
const METER_HEIGHT = 12;
const BADGE_TEXT = KIT_TEXT.label;
// the words are measured into a little less than the canvas, as the app's own line breaking may differ by a glyph or a row
const WIDTH_MARGIN = 0.97;
const HEIGHT_MARGIN = 0.97;

export interface BoardFit {
  fits: boolean;
  // every text's size is its own times this, never below the theme's readable size
  scale: number;
  // the most characters a player's name keeps, null while no name is shortened
  nameLimit: number | null;
  height: number;
  // each line's words as shown, after any shortening
  lines: Readonly<Record<string, string>>;
}

export const scaledLook = (look: TextLook, scale: number, theme: Theme): TextLook => ({
  bold: look.bold,
  size: look.size <= theme.fit.readable ? look.size : Math.max(theme.fit.readable, Math.round(look.size * scale)),
});

const rowHeight = (look: TextLook): number => look.size * LINE_HEIGHT;

function shortened(words: Words, nameLimit: number | null): string {
  if (typeof words === "string" || nameLimit === null) return composed(words);
  const cut = (name: string): string => {
    const glyphs = Array.from(name);
    return glyphs.length <= nameLimit ? name : glyphs.slice(0, nameLimit).join("") + ELLIPSIS;
  };
  return words.compose(words.names.map(cut));
}

interface Measured {
  height: number;
  // a label that never wraps reaches past the canvas
  tooWide: boolean;
  lines: Record<string, string>;
}

function measure(
  layout: readonly BoardPart[],
  values: BoardValues,
  canvas: Canvas,
  theme: Theme,
  scale: number,
  nameLimit: number | null,
): Measured {
  const width = canvas.width * WIDTH_MARGIN;
  let height = 0;
  let tooWide = false;
  const lines: Record<string, string> = {};
  for (const part of layout) {
    if (part.kind === "line") {
      const words = values.lines[part.key];
      if (words === null || words === undefined) continue;
      const text = shortened(words, nameLimit);
      lines[part.key] = text;
      const look = scaledLook(KIT_TEXT[part.variant], scale, theme);
      const badge = part.badge ? values.badges?.[part.key] : null;
      const badgeLook = scaledLook(BADGE_TEXT, scale, theme);
      const pillWidth = badge ? textWidth(badge.words, badgeLook) + 2 * theme.sizes.badgePadding + theme.spacing.badgeGap : 0;
      if (pillWidth > width) tooWide = true;
      const textHeight = wrappedRows(text, look, width - pillWidth) * rowHeight(look);
      height += (part.gapAbove ?? 0) + Math.max(textHeight, badge ? rowHeight(badgeLook) : 0);
      continue;
    }
    if (part.kind === "choices") {
      if (!values.choices?.[part.key]?.shown) continue;
      const button = KIT_BUTTONS.md;
      const look = scaledLook(button, scale, theme);
      // a choice grows to its share of the row, so its label may take the pill's own padding but no more
      const each = width / part.options.length - 2 * theme.spacing.choiceGap;
      if (part.options.some((option) => textWidth(option.name, look) > each)) tooWide = true;
      height += theme.spacing.choiceRowGap + button.height;
      continue;
    }
    if (part.kind === "meter") {
      height += (part.gapAbove ?? theme.spacing.meterGap) + METER_HEIGHT;
      continue;
    }
    if (part.kind === "button") {
      const label = values.buttons?.[part.key];
      if (label === null || label === undefined) continue;
      const button = KIT_BUTTONS[part.size];
      if (textWidth(label, scaledLook(button, scale, theme)) + 2 * button.padding > width) tooWide = true;
      height += button.height;
    }
  }
  return { height, tooWide, lines };
}

// Each step down from full size, until the largest text has reached the readable size.
function scales(layout: readonly BoardPart[], theme: Theme): number[] {
  const largest = Math.max(
    BADGE_TEXT.size,
    ...layout.map((part) =>
      part.kind === "line" ? KIT_TEXT[part.variant].size : part.kind === "button" ? KIT_BUTTONS[part.size].size : 0,
    ),
  );
  const steps = [1];
  while (largest * steps.at(-1)! > theme.fit.readable && steps.at(-1)! - theme.fit.step > 0)
    steps.push(Math.round((steps.at(-1)! - theme.fit.step) * 100) / 100);
  return steps;
}

const longestName = (values: BoardValues): number =>
  Math.max(
    0,
    ...Object.values(values.lines).flatMap((words) =>
      words && typeof words !== "string" ? words.names.map((name) => Array.from(name).length) : [],
    ),
  );

// Wraps first, then shrinks the text a step at a time to the readable size, and only then shortens players' names, longest first.
export function fitBoard(layout: readonly BoardPart[], values: BoardValues, canvas: Canvas, theme: Theme): BoardFit {
  const fitsIn = (measured: Measured): boolean => !measured.tooWide && measured.height <= canvas.height * HEIGHT_MARGIN;
  const steps = scales(layout, theme);
  for (const scale of steps) {
    const measured = measure(layout, values, canvas, theme, scale, null);
    if (fitsIn(measured)) return { fits: true, scale, nameLimit: null, height: measured.height, lines: measured.lines };
  }
  const smallest = steps.at(-1)!;
  let last = measure(layout, values, canvas, theme, smallest, null);
  for (let nameLimit = longestName(values) - 1; nameLimit >= 1; nameLimit -= 1) {
    last = measure(layout, values, canvas, theme, smallest, nameLimit);
    if (fitsIn(last)) return { fits: true, scale: smallest, nameLimit, height: last.height, lines: last.lines };
  }
  return { fits: false, scale: smallest, nameLimit: longestName(values) > 1 ? 1 : null, height: last.height, lines: last.lines };
}
