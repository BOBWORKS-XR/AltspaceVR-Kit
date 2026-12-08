import type { MenuAction } from "../menu.ts";
import { boardElement, boardHidden, boardText } from "./dom.ts";
import { pageButton } from "./offer.ts";
import type { MeasurePageText, PageTextStyle } from "./textFit.ts";

export function pageFooter(
  measure: MeasurePageText,
  style: PageTextStyle,
  slots: readonly { action: string; variant: MenuAction["variant"]; className?: string }[],
): { root: HTMLElement; set(note: string | null, actions: readonly MenuAction[]): void; press(action: string): void } {
  const root = boardElement("foot");
  const note = boardElement("note");
  root.append(note);
  const controls = slots.map((slot) => {
    const element = boardElement(`btn ${slot.className ?? slot.variant}`);
    element.dataset.act = slot.action;
    root.append(element);
    return { slot, element, label: pageButton(element, measure, style) };
  });
  let latest: readonly MenuAction[] = [];
  return {
    root,
    set(words, actions) {
      latest = actions;
      boardText(note, words ?? "");
      for (const control of controls) {
        const action = actions.find((entry) => entry.variant === control.slot.variant);
        boardHidden(control.element, !action);
        if (action) control.label(action.label());
      }
    },
    press(name) {
      const slot = slots.find((entry) => entry.action === name);
      const action = latest.find((entry) => entry.variant === slot?.variant);
      if (action?.label().open) action.press();
    },
  };
}
