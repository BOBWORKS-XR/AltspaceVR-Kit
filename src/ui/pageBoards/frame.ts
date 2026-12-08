import { PAGE_BOARD_STYLE } from "./styles.ts";
import { boardElement } from "./dom.ts";

export function pageBoardFrame(
  area: HTMLElement,
  size: { width: number; height: number },
  slots: { header?: readonly HTMLElement[]; body?: HTMLElement; footer?: HTMLElement },
): HTMLElement {
  if (!document.querySelector("style[data-page-boards]")) {
    const style = document.createElement("style");
    style.dataset.pageBoards = "";
    style.textContent = PAGE_BOARD_STYLE;
    document.head.append(style);
  }
  const root = boardElement("board page-board");
  Object.assign(root.style, { width: `${size.width}px`, height: `${size.height}px` });
  if (slots.header) {
    const head = boardElement("head");
    for (const part of slots.header) head.append(part);
    root.append(head);
  }
  if (slots.body) root.append(slots.body);
  if (slots.footer) root.append(slots.footer);
  area.append(root);
  return root;
}
