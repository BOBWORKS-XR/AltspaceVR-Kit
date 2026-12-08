import type { CurrentPanel } from "../menu.ts";
import { boardClass, boardElement, boardHidden, boardPicture, boardText } from "./dom.ts";
import { fittedPageText, type MeasurePageText, type PageTextStyle } from "./textFit.ts";

export function pageCurrent(
  measure: MeasurePageText,
  style: PageTextStyle,
  words: { label: string; tier(current: number, total: number): string },
): { root: HTMLElement; set(current: CurrentPanel | null | undefined): void } {
  const root = boardElement(
    "current",
    [
      '<div class="shot">',
      "</div>",
      '<div class="info">',
      '<span class="label">',
      "</span>",
      '<div class="pips">',
      "</div>",
      '<div class="current-name">',
      "</div>",
      '<div class="what">',
      "</div>",
      '<div class="health">',
      "</div>",
      "</div>",
    ].join(""),
  );
  const element = (selector: string): HTMLElement => root.querySelector<HTMLElement>(selector)!;
  boardText(element(".label"), words.label);
  const name = fittedPageText(element(".current-name"), style, measure);
  const pips: HTMLElement[] = [];
  const tier = boardElement("tier");
  element(".pips").append(tier);
  return {
    root,
    set(current) {
      boardHidden(root, !current);
      if (!current) return;
      boardPicture(element(".shot"), current.image);
      name(current.name);
      boardText(element(".what"), current.line);
      boardText(element(".health"), current.health ?? "");
      while (pips.length < current.tiers) {
        const pip = boardElement("pip");
        tier.before(pip);
        pips.push(pip);
      }
      pips.forEach((pip, index) => {
        boardHidden(pip, index >= current.tiers);
        boardClass(pip, "on", index < current.tier);
      });
      boardText(tier, words.tier(current.tier, current.tiers));
    },
  };
}
