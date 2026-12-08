import { TEXT } from "../text.ts";
import { errorCode } from "./errors.ts";

const ASK_AGAIN_MS = 2_000;
const ASKS = 30;

const pause = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

// Whether the local player owns the world, by the role on the app's token; a space still loading refuses one, so the page asks again for a minute before it says why and counts the player as not the owner.
export async function ownsWorld(scene: BS.Scene, wait: (ms: number) => Promise<void> = pause): Promise<boolean> {
  for (let ask = 1; ; ask++) {
    try {
      return (await scene.GetRoleToken()).role === "owner";
    } catch (error) {
      if (ask >= ASKS) {
        console.log(TEXT.roles.noToken(errorCode(error)));
        return false;
      }
      await wait(ASK_AGAIN_MS);
    }
  }
}
