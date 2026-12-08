import { add, rotate, type Vec3 } from "../math/geometry.ts";
import { toQuaternion, toVector3 } from "./bsValues.ts";
import { watchTransform } from "./transformWatch.ts";

// Holds `object` at `offset` in `anchor`'s own frame (metres, before its scale), turned as the anchor is; it moves only when the anchor does.
export function placeBeside(object: BS.GameObject, anchor: BS.GameObject, offset: Vec3): void {
  watchTransform(anchor, [BS.PN.position, BS.PN.rotation], ({ position, rotation }) => {
    object.SetPosition(toVector3(add(position, rotate(rotation, offset))));
    object.SetRotation(toQuaternion(rotation));
  });
}
