import assert from "node:assert/strict";
import { it, afterEach } from "node:test";
import { hideLoadingCover, openPanel } from "../src/ui/panel.ts";

const previous = Reflect.get(globalThis, "BS");
afterEach(() => Reflect.set(globalThis, "BS", previous));

function room(names: string[]) {
  const shown = new Map<string, boolean>();
  class Vector2 {}
  class Vector4 {}
  class UIPanel {
    SetBackgroundColor(): void {}
  }
  Reflect.set(globalThis, "BS", { Vector2, Vector4, UIPanel });
  const scene = {
    Find: async (name: string) =>
      names.includes(name)
        ? {
            AddComponent: async (component: unknown) => component,
            SetActive: async (active: boolean) => {
              shown.set(name, active);
            },
          }
        : undefined,
  } as unknown as BS.Scene;
  return { scene, shown };
}

it("opening a panel switches its loading cover off", async () => {
  const { scene, shown } = room(["StartBoard", "StartBoard_Loading"]);
  await openPanel(scene, "StartBoard", "the start board", [400, 475]);
  assert.equal(shown.get("StartBoard_Loading"), false);
});

it("a panel without a cover opens as before", async () => {
  const { scene, shown } = room(["StartBoard"]);
  const opened = await openPanel(scene, "StartBoard", "the start board", [400, 475]);
  assert.ok(opened);
  assert.equal(shown.size, 0);
});

it("a page placing its own panel switches that panel's cover off by name", async () => {
  const { scene, shown } = room(["VersionBoard_Loading"]);
  await hideLoadingCover(scene, "VersionBoard");
  assert.equal(shown.get("VersionBoard_Loading"), false);
});
