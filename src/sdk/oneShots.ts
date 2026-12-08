// one-shots reach every page in the room, so each kind of message carries a tag to tell it from anything else's
export function readTagged(data: string, tag: string): Record<string, unknown> | null {
  let message: unknown;
  try {
    message = JSON.parse(data);
  } catch {
    return null;
  }
  if (message === null || typeof message !== "object") return null;
  const fields = message as Record<string, unknown>;
  return fields.tag === tag ? fields : null;
}

export function senderOf(scene: BS.Scene, fromId: string): BS.UserData | undefined {
  return Object.values(scene.users).find((user) => user?.id === fromId);
}

// the app drops a longer one-shot without a word, so whatever sends one measures it against this first
export const ONE_SHOT_BYTES = 4089;

export function oneShotBytes(message: object): number {
  let bytes = 0;
  for (const character of JSON.stringify(message)) {
    const code = character.codePointAt(0)!;
    bytes += code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4;
  }
  return bytes;
}
