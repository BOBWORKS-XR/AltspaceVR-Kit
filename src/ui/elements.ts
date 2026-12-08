import type { TextVariant } from "./theme.ts";

export const pixels = (amount: number): string => `${amount}px`;

export function element(
  panel: BS.UIPanel,
  parent: BS.UIElement | undefined,
  classes: readonly string[],
  styles?: BS.UIStyles,
): BS.UIVisualElement {
  const made = new BS.UIVisualElement(panel, parent);
  for (const name of classes) made.AddClass(name);
  if (styles) made.SetStyles(styles);
  return made;
}

export function text(
  panel: BS.UIPanel,
  parent: BS.UIElement,
  words: string,
  variant: TextVariant,
  styles?: BS.UIStyles,
): BS.UIKitText {
  const made = new BS.UIKitText(panel, parent);
  made.text = words;
  made.variant = variant;
  if (styles) made.SetStyles(styles);
  return made;
}

// the app shows nothing for a picture asked for again on a later visit in the same session, so each visit asks for its own address
const VISIT = Date.now().toString(36);

// panels load only http and https addresses, so a file served beside the page needs its full address
export function pageFile(name: string): string {
  const address = new URL(name, location.href);
  address.searchParams.set("visit", VISIT);
  return address.href;
}
