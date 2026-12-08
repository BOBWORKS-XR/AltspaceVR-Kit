import type { ButtonSize, ButtonVariant, Theme } from "./theme.ts";
import { pixels } from "./elements.ts";
import { fader } from "./transitions.ts";

// what a button says and whether a press does anything, which can follow a purse or a clock
export interface Label {
  text: string;
  open: boolean;
}

export interface ButtonSpec {
  variant?: ButtonVariant;
  size?: ButtonSize;
  styles?: BS.UIStyles;
  shownAtStart?: boolean;
  press(): void;
}

export interface Button {
  label(label: Label): void;
  restyle(styles: BS.UIStyles): void;
  // the label's size in pixels, for a board shrinking its text to fit
  textSize(size: number): void;
  show(shown: boolean): void;
}

// a style sent once per change, as every property set crosses to the app even when it repeats
const sameStyles = (left: BS.UIStyles, right: BS.UIStyles): boolean =>
  Object.keys({ ...left, ...right }).every((property) => left[property] === right[property]);

// A button pressed while its label says it isn't open does nothing.
export function button(panel: BS.UIPanel, parent: BS.UIElement, theme: Theme, spec: ButtonSpec): Button {
  const made = new BS.UIKitButton(panel, parent);
  if (spec.variant) made.variant = spec.variant;
  if (spec.size) made.size = spec.size;
  const shownAtStart = spec.shownAtStart ?? true;
  const margin = pixels(theme.spacing.buttonGap / 2);
  let styles: BS.UIStyles = { marginTop: margin, marginBottom: margin, marginLeft: margin, marginRight: margin, ...spec.styles };
  const opening = { ...styles, ...(shownAtStart ? {} : { display: "none", opacity: 0 }) };
  if (Object.keys(opening).length > 0) made.SetStyles(opening);
  let open = true;
  let shownText: string | null = null;
  let shownSize: number | null = null;
  made.OnClick(() => {
    if (open) spec.press();
  });
  const fading = fader(made, theme.fades.quick, shownAtStart);
  return {
    label(label) {
      open = label.open;
      if (label.text === shownText) return;
      shownText = label.text;
      made.text = label.text;
    },
    // a new look fades through, sending whatever look is latest once the button is out of sight
    restyle(next) {
      const merged = { ...styles, ...next };
      if (sameStyles(merged, styles)) return;
      styles = merged;
      fading.swap(() => made.SetStyles(styles));
    },
    textSize(size) {
      if (size === shownSize) return;
      shownSize = size;
      made.SetStyles({ fontSize: size });
    },
    show: (shown) => fading.show(shown),
  };
}
