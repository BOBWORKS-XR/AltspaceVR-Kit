import { boardElement } from "./dom.ts";

export function pageCardRow(parts: readonly HTMLElement[]): HTMLElement {
  const root = boardElement("cards");
  for (const part of parts) root.append(part);
  return root;
}
