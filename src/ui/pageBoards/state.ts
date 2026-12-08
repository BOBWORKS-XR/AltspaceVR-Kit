import type { MenuContent } from "../menu.ts";

export function pageBoardKey(content: MenuContent, skin = ""): string {
  return JSON.stringify([
    content.title,
    content.layout,
    content.readout,
    content.current,
    content.note,
    content.offers.map((offer) => [offer.face, offer.action()]),
    content.actions.map((action) => [action.variant, action.label()]),
    skin,
  ]);
}

export function pageChanges(): (key: string, write: () => void) => void {
  let shown: string | null = null;
  return (key, write) => {
    if (key === shown) return;
    write();
    shown = key;
  };
}
