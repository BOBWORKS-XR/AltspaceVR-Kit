import { element, pixels } from "./elements.ts";
import type { CardRole, Fade, Theme } from "./theme.ts";
import { fader } from "./transitions.ts";

export interface Card {
  root: BS.UIVisualElement;
  show(shown: boolean, done?: () => void): void;
}

export interface CardLayout {
  role: CardRole;
  shownAtStart: boolean;
  fit?: "top" | "center" | "bottom";
  fade?: Fade;
  styles?: BS.UIStyles;
}

// Hiding by display keeps the panel's tree intact when the card reopens.
export function card(panel: BS.UIPanel, theme: Theme, layout: CardLayout): Card {
  const { padding, radius } = theme.cards[layout.role];
  const anchor = layout.fit
    ? element(panel, undefined, [], {
        position: "absolute",
        width: "100%",
        height: "100%",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: layout.fit === "bottom" ? "flex-end" : layout.fit === "top" ? "flex-start" : "center",
      })
    : undefined;
  const root = element(panel, anchor, theme.surface, {
    ...(anchor ? { maxWidth: "100%", maxHeight: "100%", flexShrink: 0 } : { width: "100%", height: "100%" }),
    padding: pixels(padding),
    borderRadius: pixels(radius),
    flexDirection: "column",
    ...(layout.shownAtStart ? {} : { display: "none", opacity: 0 }),
    ...layout.styles,
  });
  const fading = fader(root, layout.fade ?? theme.fades.quick, layout.shownAtStart);
  return { root, show: fading.show };
}
