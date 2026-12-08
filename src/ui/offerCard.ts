import { TEXT } from "../text.ts";
import type { Label } from "./button.ts";
import { element, pageFile, pixels, text } from "./elements.ts";
import { itemWordOverflow } from "./itemWords.ts";
import { textWidth, type TextLook } from "./textMetrics.ts";
import type { TextVariant, Theme } from "./theme.ts";

// one step a player can buy: its picture (a file beside the page), its name, what it does and its price
export interface OfferFace {
  image: string;
  title: string;
  // wraps onto as many rows as it takes, as do the notes under it (what it's good at, say)
  line: string;
  notes?: readonly string[];
  price: string;
  // the UI Kit's `tone:Text` badge over the picture
  badge: string | null;
}

// the UI Kit's card: a 21 px title that stays on one row, inside a body padded 10 px each side
const CARD_TITLE: TextLook = { size: 21, bold: false };
const CARD_PADDING = 10;
// a card's own words go in its slot under the stats, where they wrap; the title is the card's, cut short if too wide
const WORDS: TextVariant = "small";
const WORDS_LOOK: TextLook = { size: 14, bold: false };

// what the card can't show whole: a title too wide for its row, a word too wide to wrap, or more rows than its panel holds
export function offerOverflow(face: OfferFace, theme: Theme): string[] {
  const width = theme.sizes.offerWidth - 2 * CARD_PADDING;
  const problems: string[] = [];
  if (textWidth(face.title, CARD_TITLE) > width) problems.push(TEXT.ui.titleTooWide(face.title, width));
  problems.push(
    ...itemWordOverflow(
      face.title,
      [face.line, ...(face.notes ?? [])].map((words) => ({ words, look: WORDS_LOOK })),
      width,
      theme.sizes.offerWordRows,
    ),
  );
  return problems;
}

export interface Offer {
  face: OfferFace;
  action(): Label;
  press(): void;
  preview?(): void;
}

export interface OfferCard {
  // a later offer with the same face takes over the card's button, so its press and label stay current
  follow(offer: Offer): void;
  relabel(): void;
}

// The card's button reports a named action rather than a click, and does nothing while its label says it isn't open.
export function offerCard(panel: BS.UIPanel, parent: BS.UIElement, theme: Theme, first: Offer): OfferCard {
  const gap = pixels(theme.spacing.offerGap);
  const cell = element(panel, parent, [], { width: pixels(theme.sizes.offerWidth), marginLeft: gap, marginRight: gap });
  const made = new BS.UIKitCard(panel, cell);
  made.image = pageFile(first.face.image);
  made.title = first.face.title;
  for (const words of [first.face.line, ...(first.face.notes ?? [])]) text(panel, made, words, WORDS).wrap = true;
  made.stats = first.face.price;
  if (first.face.badge) made.badges = first.face.badge;
  let offer = first;
  let open = false;
  let shownText: string | null = null;
  made.OnClick(() => offer.preview?.());
  made.OnChange((event) => {
    if (event.value === "card:action" && open) offer.press();
  });
  return {
    follow(next) {
      offer = next;
    },
    relabel() {
      const label = offer.action();
      open = label.open;
      if (label.text === shownText) return;
      shownText = label.text;
      made.actionText = label.text;
    },
  };
}
