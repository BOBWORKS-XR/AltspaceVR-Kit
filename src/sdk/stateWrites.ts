import { TEXT } from "../text.ts";
import { errorCode } from "./errors.ts";

export const WRITE_RETRY_MS = 500;
export const LONGEST_WRITE_RETRY_MS = 4000;

interface Write {
  value: unknown;
  feature: string;
  allowed(): boolean;
  resolve(shared: boolean): void;
}

interface Queue {
  latest: Write;
  inFlight?: Write;
  delay: number;
  reported: boolean;
}

export interface StateWrites {
  pending(): boolean;
  share(path: string, value: unknown, feature: string, allowed: () => boolean): Promise<boolean>;
}

export function queueStateWrites(
  send: (path: string, value: unknown) => Promise<void>,
  keepLocally: (path: string, value: unknown) => void,
): StateWrites {
  const queues = new Map<string, Queue>();
  const drain = async (path: string, queue: Queue): Promise<void> => {
    for (;;) {
      const entry = queue.latest;
      if (!entry.allowed()) {
        entry.resolve(false);
        queues.delete(path);
        return;
      }
      queue.inFlight = entry;
      try {
        await send(path, entry.value);
        delete queue.inFlight;
        entry.resolve(true);
      } catch (error) {
        delete queue.inFlight;
        const code = errorCode(error);
        if (code === "rate_limited") {
          if (queue.latest !== entry) entry.resolve(false);
          if (!queue.reported) console.warn(TEXT.store.retrying(entry.feature, path));
          queue.reported = true;
          await new Promise<void>((resolve) => setTimeout(resolve, queue.delay));
          queue.delay = Math.min(LONGEST_WRITE_RETRY_MS, queue.delay * 2);
          continue;
        }
        if (queue.latest === entry && entry.allowed()) {
          console.warn(TEXT.store.writeFailed(entry.feature, path, code));
          keepLocally(path, entry.value);
        }
        entry.resolve(false);
      }
      if (queue.latest !== entry) continue;
      queues.delete(path);
      return;
    }
  };
  return {
    pending: () => queues.size > 0,
    share(path, value, feature, allowed) {
      return new Promise((resolve) => {
        const entry = { value, feature, allowed, resolve };
        const queue = queues.get(path);
        if (queue) {
          if (queue.latest !== queue.inFlight) queue.latest.resolve(false);
          queue.latest = entry;
          return;
        }
        const next = { latest: entry, delay: WRITE_RETRY_MS, reported: false };
        queues.set(path, next);
        void drain(path, next);
      });
    },
  };
}
