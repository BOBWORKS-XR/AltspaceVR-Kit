import type { TestContext } from "node:test";

export interface Made {
  parent: unknown;
  styles: Record<string, unknown>;
  variant?: string;
  text?: string;
  wrap?: boolean;
  click?: () => void;
  classes: string[];
  destroyed?: boolean;
}

interface StubUi {
  buttons: Made[];
  elements: Made[];
  cards: Made[];
  panel: BS.UIPanel;
}

export function stubUi(context: TestContext): StubUi {
  const buttons: Made[] = [];
  const elements: Made[] = [];
  const cards: Made[] = [];
  class Element implements Made {
    parent: unknown;
    styles: Record<string, unknown> = {};
    style = {};
    classes: string[] = [];
    destroyed = false;
    click?: () => void;
    constructor(_panel: unknown, parent: unknown) {
      this.parent = parent;
      elements.push(this);
    }
    AddClass(name: string): void {
      this.classes.push(name);
    }
    SetStyles(styles: Record<string, unknown>): void {
      Object.assign(this.styles, styles);
    }
    Destroy(): void {
      this.destroyed = true;
    }
    OnClick(click: () => void): void {
      this.click = click;
    }
    OnChange(): void {}
  }
  class Card extends Element {
    constructor(panel: unknown, parent: unknown) {
      super(panel, parent);
      cards.push(this);
    }
  }
  class Button extends Element {
    variant?: string;
    constructor(panel: unknown, parent: unknown) {
      super(panel, parent);
      buttons.push(this);
    }
  }
  context.mock.timers.enable({ apis: ["setTimeout"] });
  Object.defineProperty(globalThis, "BS", {
    configurable: true,
    value: { UIVisualElement: Element, UIKitText: Element, UIKitCard: Card, UIKitButton: Button },
  });
  context.after(() => Reflect.deleteProperty(globalThis, "BS"));
  Object.defineProperty(globalThis, "location", { configurable: true, value: { href: "https://example.com/" } });
  context.after(() => Reflect.deleteProperty(globalThis, "location"));
  return { buttons, elements, cards, panel: {} as BS.UIPanel };
}
