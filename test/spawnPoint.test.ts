import assert from "node:assert/strict";
import { afterEach, it } from "node:test";
import { spawnPoint } from "../src/sdk/spawnPoint.ts";
import { vec } from "../src/math/geometry.ts";

const previous = Reflect.get(globalThis, "BS");
afterEach(() => Reflect.set(globalThis, "BS", previous));

class Vector3 {
  x: number;
  y: number;
  z: number;
  constructor(east: number, up: number, north: number) {
    this.x = east;
    this.y = up;
    this.z = north;
  }
}

it("moves the spawn with a position and a turn, as the app takes them", async () => {
  Reflect.set(globalThis, "BS", { Vector3 });
  const sent: { position: Vector3; yaw: number }[] = [];
  const scene = {
    SetSpawnPoint: async (position: Vector3, yaw: number) => void sent.push({ position, yaw }),
  } as unknown as BS.Scene;
  await spawnPoint(scene).set(vec(1, 2, 3), 90);
  assert.deepEqual(
    sent.map(({ position, yaw }) => [position.x, position.y, position.z, yaw]),
    [[1, 2, 3, 90]],
  );
});

it("moves the spawn with four numbers on the SDK's Play-mode bridge", async () => {
  const sent: number[][] = [];
  const scene = {
    SetSpawnPoint: async (east: number, up: number, north: number, yaw: number) => void sent.push([east, up, north, yaw]),
  } as unknown as BS.Scene;
  await spawnPoint(scene).set(vec(4, 5, 6), 180);
  assert.deepEqual(sent, [[4, 5, 6, 180]]);
});

it("fails clearly without the capability", async () => {
  await assert.rejects(spawnPoint({} as BS.Scene).set(vec(0, 0, 0), 0), /Scene#SetSpawnPoint/);
});
