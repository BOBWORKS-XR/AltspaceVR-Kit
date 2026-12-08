import type { Vec3 } from "../math/geometry.ts";

export const toVector3 = (value: Vec3 | BS.VectorValue): BS.Vector3 => new BS.Vector3(value.x, value.y, value.z);

// a graph in the app may parse only a hex colour, so a colour for one travels as `#rrggbb`, each channel clamped to 0..1
const hexByte = (channel: number): string => (256 + Math.round(Math.min(1, Math.max(0, channel)) * 255)).toString(16).slice(1);

export const hexColour = (colour: readonly number[]): string => "#".concat(...colour.slice(0, 3).map(hexByte));

export const toQuaternion = (value: BS.QuaternionValue): BS.Quaternion => new BS.Quaternion(value.x, value.y, value.z, value.w);
