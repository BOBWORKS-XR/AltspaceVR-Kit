import assert from "node:assert/strict";
import { it } from "node:test";
import { deviceStorage } from "../src/sdk/deviceStorage.ts";

function storageHolding(saved: string | null, refuse = false): void {
  Object.assign(globalThis, {
    localStorage: {
      getItem: () => {
        if (refuse) throw new Error("denied");
        return saved;
      },
      setItem: () => {
        if (refuse) throw new Error("denied");
      },
      removeItem: () => undefined,
    },
  });
}

it("reads back what it wrote and nothing for a key never written", () => {
  storageHolding(JSON.stringify({ level: 0.4 }));
  const storage = deviceStorage(assert.fail, assert.fail);
  assert.deepEqual(storage.read("settings"), { level: 0.4 });
  storageHolding(null);
  assert.equal(storage.read("settings"), null);
});

it("tells a value that no longer parses apart from storage the app refuses", () => {
  const unreadable: string[] = [];
  const refused: string[] = [];
  storageHolding("{");
  assert.equal(
    deviceStorage(
      (reason) => refused.push(reason),
      (key) => unreadable.push(key),
    ).read("settings"),
    null,
  );
  assert.deepEqual([unreadable, refused], [["settings"], []]);
  storageHolding(null, true);
  const storage = deviceStorage(
    (reason) => refused.push(reason),
    (key) => unreadable.push(key),
  );
  storage.read("settings");
  storage.write("settings", 1);
  assert.equal(refused.length, 1);
});
