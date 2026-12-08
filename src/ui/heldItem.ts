import { element, pageFile, pixels, text } from "./elements.ts";
import { itemWordOverflow } from "./itemWords.ts";
import { KIT_TEXT } from "./textMetrics.ts";
import type { TextVariant, Theme } from "./theme.ts";

export interface HeldItem {
  heading: string;
  offersHeading: string;
  image: string;
  title: string;
  line: string;
  notes?: readonly string[];
  stats: string;
  preview?(): void;
}

const linesOf = (item: HeldItem): { words: string; variant: TextVariant }[] => [
  { words: item.title, variant: "label" },
  ...[item.line, ...(item.notes ?? []), item.stats].map((words) => ({ words, variant: "small" as const })),
];

export function heldItemOverflow(item: HeldItem, theme: Theme): string[] {
  return itemWordOverflow(
    item.title,
    linesOf(item).map(({ words, variant }) => ({ words, look: KIT_TEXT[variant] })),
    theme.sizes.offerWidth - 2 * (theme.spacing.heldPadding + theme.sizes.heldBorder),
    theme.sizes.offerWordRows,
  );
}

export function heldItemPanel(panel: BS.UIPanel, parent: BS.UIElement, theme: Theme, item: HeldItem): void {
  const column = element(panel, parent, [], {
    width: pixels(theme.sizes.offerWidth),
    flexShrink: 0,
    marginLeft: pixels(theme.spacing.offerGap),
    marginRight: pixels(theme.spacing.offerGap),
  });
  text(panel, column, item.heading, "eyebrow", { marginBottom: pixels(theme.spacing.heldGap) }).wrap = true;
  const held = element(panel, column, [], {
    flexDirection: "column",
    padding: pixels(theme.spacing.heldPadding),
    backgroundColor: theme.colours.heldBackground,
    borderColor: theme.colours.heldBorder,
    borderWidth: pixels(theme.sizes.heldBorder),
    borderRadius: pixels(theme.sizes.heldRadius),
  });
  // a panel picture fills its box whatever its shape, so the box keeps the picture's own proportions
  element(panel, held, [], {
    width: pixels(theme.sizes.heldImageWidth),
    height: pixels(theme.sizes.heldImage),
    flexShrink: 0,
    alignSelf: "center",
    backgroundImage: pageFile(item.image),
  });
  for (const { words, variant } of linesOf(item))
    text(panel, held, words, variant, { marginTop: pixels(theme.spacing.heldGap) }).wrap = true;
  held.OnClick(() => item.preview?.());
}
