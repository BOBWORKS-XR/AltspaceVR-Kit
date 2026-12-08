import { errorCode } from "./errors.ts";

export interface DeviceStorage {
  read(key: string): unknown;
  write(key: string, value: unknown): void;
  remove(key: string): void;
}

// The page's own storage outlives a reload on this device; where the app refuses it, `unavailable` hears why once and reads come back empty.
export function deviceStorage(
  unavailable: (reason: string) => void,
  unreadable: (key: string) => void = () => undefined,
): DeviceStorage {
  let warned = false;
  const refused = (error: unknown): void => {
    if (!warned) unavailable(errorCode(error));
    warned = true;
  };
  return {
    read(key) {
      let saved: string | null;
      try {
        saved = localStorage.getItem(key);
      } catch (error) {
        refused(error);
        return null;
      }
      if (saved === null) return null;
      try {
        return JSON.parse(saved);
      } catch {
        // a value that no longer parses is lost settings for the player to choose again, not a refusal
        unreadable(key);
        return null;
      }
    },
    write(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (error) {
        refused(error);
      }
    },
    remove(key) {
      try {
        localStorage.removeItem(key);
      } catch (error) {
        refused(error);
      }
    },
  };
}
