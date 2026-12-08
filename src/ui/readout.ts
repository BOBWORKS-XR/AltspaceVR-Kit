import { element, pageFile, pixels, text } from "./elements.ts";
import type { TextVariant, Theme } from "./theme.ts";

export interface Readout {
  set(words: string): void;
}

export interface ReadoutLook {
  variant: TextVariant;
  // a picture served beside the page, shown before the words
  icon?: string;
  styles?: BS.UIStyles;
  wrap?: boolean;
}

// Text that changes while it is shown; a value it already shows is never sent across again.
export function readout(panel: BS.UIPanel, parent: BS.UIElement, theme: Theme, look: ReadoutLook): Readout {
  const holder = look.icon ? element(panel, parent, [], { flexDirection: "row", alignItems: "center" }) : parent;
  if (look.icon) {
    const size = pixels(theme.sizes.readoutIcon);
    element(panel, holder, [], {
      width: size,
      height: size,
      marginRight: pixels(theme.spacing.iconGap),
      backgroundImage: pageFile(look.icon),
    });
  }
  const made = text(panel, holder, "", look.variant, look.styles);
  if (look.wrap) made.wrap = true;
  let shown = "";
  return {
    set(words) {
      if (words === shown) return;
      shown = words;
      made.text = words;
    },
  };
}
