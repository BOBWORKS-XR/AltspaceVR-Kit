import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it, mock } from "node:test";
import { CAPABILITIES, readCapabilities, reportCapabilities } from "../src/sdk/capabilities.ts";
import { unityBridgeOf } from "../src/sdk/unityBridge.ts";

// an app's page API holding every member at the paths given, classes as functions with their methods on the prototype
function fakeSdk(paths: readonly string[]): Record<string, unknown> {
  const sdk: Record<string, unknown> = {};
  const classOf = (holder: Record<string, unknown>, name: string): Record<string, unknown> => {
    const made = holder[name] ?? function made(): void {};
    holder[name] = made;
    return made as Record<string, unknown>;
  };
  for (const path of paths) {
    const [owner = "", method] = path.split("#");
    const steps = owner.split(".");
    let holder = sdk;
    // a function holds properties as an object does, so one stands for a namespace or a class alike
    for (const step of steps.slice(0, -1)) holder = classOf(holder, step);
    const last = steps.at(-1)!;
    if (method !== undefined) (classOf(holder, last).prototype as Record<string, unknown>)[method] = (): void => {};
    else if (/^[A-Z]/.test(last) && holder === sdk) classOf(holder, last);
    else holder[last] = last === "GetInstance" ? (): void => {} : 1;
  }
  return sdk;
}

const everything = Object.values(CAPABILITIES).flat();

describe("the boot capability report", () => {
  let logged: string[];
  let warned: string[];
  beforeEach(() => {
    logged = [];
    warned = [];
    mock.method(console, "log", (line: string) => logged.push(line));
    mock.method(console, "warn", (line: string) => warned.push(line));
  });
  afterEach(() => mock.restoreAll());

  it("finds every capability in an app that has them all, and says so in one line", () => {
    const report = readCapabilities(fakeSdk(everything));
    assert.deepEqual(report.missing, []);
    reportCapabilities(report);
    assert.equal(logged.length, 1);
    assert.match(logged[0]!, /^\[capabilities\] present: vectors, .*; missing: none$/);
    assert.deepEqual(warned, []);
  });

  it("names a missing member, what a player loses for it, and turns the bridge's tints off", () => {
    const report = readCapabilities(fakeSdk(everything.filter((path) => !path.startsWith("Unity.Renderer"))));
    assert.deepEqual(report.missing, [
      { capability: "rendererColours", members: ["Unity.Renderer#SetMaterialColor", "Unity.Renderer#ClearMaterialProperties"] },
    ]);
    assert.deepEqual(unityBridgeOf(report), { colours: false, particles: true });
    reportCapabilities(report);
    assert.match(logged[0]!, /missing: rendererColours$/);
    assert.equal(warned.length, 1);
    assert.match(warned[0]!, /Unity\.Renderer#SetMaterialColor.*colour tints are skipped/);
  });

  it("finds a panel method where the app defines it, on the element the kit builds rather than on their shared base", () => {
    const sdk = fakeSdk(everything);
    class UIElement {
      SetStyles(): void {}
      Destroy(): void {}
      OnClick(): void {}
    }
    class UIVisualElement extends UIElement {
      AddClass(): void {}
    }
    sdk.UIElement = UIElement;
    sdk.UIVisualElement = UIVisualElement;
    assert.deepEqual(readCapabilities(sdk).missing, []);
  });

  it("counts a member that is there but not callable as missing", () => {
    const sdk = fakeSdk(everything);
    ((sdk.Scene as { prototype: Record<string, unknown> }).prototype as Record<string, unknown>).OneShot = undefined;
    assert.deepEqual(readCapabilities(sdk).missing, [{ capability: "oneShots", members: ["Scene#OneShot"] }]);
  });

  it("reports an Animator without a callable bool setter as missing", () => {
    const sdk = fakeSdk(everything);
    const animator = (sdk.Unity as { Animator: { prototype: Record<string, unknown> } }).Animator;
    animator.prototype.SetBool = false;
    assert.deepEqual(readCapabilities(sdk).missing, [{ capability: "animatorBools", members: ["Unity.Animator#SetBool"] }]);
  });

  it("reports everything missing, without throwing, where there is no page API at all", () => {
    const report = readCapabilities(undefined);
    assert.equal(report.present.length, 0);
    assert.equal(report.missing.length, Object.keys(CAPABILITIES).length);
  });
});
