import assert from "node:assert/strict";
import { it, type TestContext } from "node:test";
import { menu, type MenuContent } from "../src/ui/menu.ts";
import { offerCard, type Offer } from "../src/ui/offerCard.ts";
import { themeWith } from "../src/ui/theme.ts";

function ui(context: TestContext) {
  const cards: Element[] = [];
  class Element {
    style = {};
    click = (): void => {};
    change = (_event: { value: string }): void => {};
    AddClass(): void {}
    SetStyles(): void {}
    Destroy(): void {}
    OnClick(handler: () => void): void {
      this.click = handler;
    }
    OnChange(handler: (event: { value: string }) => void): void {
      this.change = handler;
    }
  }
  class Card extends Element {
    constructor() {
      super();
      cards.push(this);
    }
  }
  context.mock.timers.enable({ apis: ["setTimeout"] });
  Object.defineProperty(globalThis, "BS", {
    configurable: true,
    value: {
      UIVisualElement: Element,
      UIKitText: Element,
      UIKitCard: Card,
    },
  });
  Object.defineProperty(globalThis, "location", { configurable: true, value: { href: "https://example.test/" } });
  context.after(() => {
    Reflect.deleteProperty(globalThis, "BS");
    Reflect.deleteProperty(globalThis, "location");
  });
  return { cards, panel: {} as BS.UIPanel, parent: {} as BS.UIElement };
}

function offer(calls: string[], name: string, open = true): Offer {
  return {
    face: { image: "item.png", title: name, line: "Details", price: "100", badge: null },
    action: () => ({ text: "Buy", open }),
    press: () => calls.push(`buy:${name}`),
    preview: () => calls.push(`preview:${name}`),
  };
}

it("separates body preview from Buy, follows current callbacks and previews a closed offer", (context) => {
  const { cards, panel, parent } = ui(context);
  const calls: string[] = [];
  const card = offerCard(panel, parent, themeWith({}), offer(calls, "first"));
  card.relabel();
  cards[0]!.click();
  cards[0]!.change({ value: "card:action" });
  cards[0]!.change({ value: "card:menu" });
  assert.deepEqual(calls, ["preview:first", "buy:first"]);
  card.follow(offer(calls, "next", false));
  card.relabel();
  cards[0]!.click();
  cards[0]!.change({ value: "card:action" });
  assert.deepEqual(calls, ["preview:first", "buy:first", "preview:next"]);
  const { preview: _preview, ...plain } = offer(calls, "plain");
  card.follow(plain);
  card.relabel();
  cards[0]!.click();
  cards[0]!.change({ value: "card:action" });
  assert.equal(calls.at(-1), "buy:plain");
});

it("blocks previews and purchases from a fading layout, then uses the latest offers", (context) => {
  const { cards, panel } = ui(context);
  const calls: string[] = [];
  const shown = menu(panel, themeWith({}));
  const content = (layout: string, name: string): MenuContent => ({
    layout,
    title: "Items",
    readout: "100",
    offers: [offer(calls, name)],
    note: null,
    actions: [],
  });
  shown.show(true);
  shown.render(content("first", "first"));
  shown.render(content("first", "followed"));
  cards[0]!.click();
  shown.render(content("second", "second"));
  cards[0]!.click();
  cards[0]!.change({ value: "card:action" });
  assert.deepEqual(calls, ["preview:followed"]);
  context.mock.timers.tick(1000);
  cards.at(-1)!.click();
  cards.at(-1)!.change({ value: "card:action" });
  assert.deepEqual(calls, ["preview:followed", "preview:second", "buy:second"]);
});
