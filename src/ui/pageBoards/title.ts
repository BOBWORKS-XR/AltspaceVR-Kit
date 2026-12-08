import { boardElement } from "./dom.ts";
import { fittedPageText, type MeasurePageText, type PageTextStyle } from "./textFit.ts";

export interface PageReadout {
  root: HTMLElement;
  set(value: string): void;
}

export function pageTitle(measure: MeasurePageText, style: PageTextStyle, decoration?: () => HTMLElement): PageReadout {
  const root = boardElement("sign");
  const title = boardElement("title");
  if (decoration) root.append(decoration());
  root.append(title);
  if (decoration) root.append(decoration());
  return { root, set: fittedPageText(title, style, measure) };
}

export function pagePurse(measure: MeasurePageText, style: PageTextStyle, icon?: HTMLElement): PageReadout {
  const root = boardElement("purse");
  const amount = boardElement("amount");
  if (icon) root.append(icon);
  root.append(amount);
  return { root, set: fittedPageText(amount, style, measure) };
}
