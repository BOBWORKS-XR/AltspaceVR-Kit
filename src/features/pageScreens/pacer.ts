export const SCREEN_PACING = { beat: 250, change: 100, perFrame: 3 } as const;

export interface ScreenUpdate {
  key: string;
  write(): void;
}

export interface ScreenPacer {
  register(read: () => ScreenUpdate): () => void;
  request(): void;
  force(): void;
  dispose(): void;
}

export interface ScreenClock {
  interval(callback: () => void, delay: number): () => void;
  timeout(callback: () => void, delay: number): () => void;
  frame(callback: () => void): () => void;
}

function browserClock(): ScreenClock {
  return {
    interval(callback, delay) {
      const timer = setInterval(callback, delay);
      return () => clearInterval(timer);
    },
    timeout(callback, delay) {
      const timer = setTimeout(callback, delay);
      return () => clearTimeout(timer);
    },
    frame(callback) {
      const frame = requestAnimationFrame(callback);
      return () => cancelAnimationFrame(frame);
    },
  };
}

export function screenPacer(
  options: { beat?: number; change?: number; perFrame?: number; clock?: ScreenClock } = {},
): ScreenPacer {
  const timing = { ...SCREEN_PACING, ...options };
  const clock = options.clock ?? browserClock();
  const screens = new Map<() => ScreenUpdate, string | null>();
  const pending = new Map<() => ScreenUpdate, ScreenUpdate>();
  let cancelFrame: (() => void) | null = null;
  let cancelChange: (() => void) | null = null;
  const write = (limit: number): void => {
    for (const [read, update] of pending) {
      if (limit-- === 0) break;
      pending.delete(read);
      update.write();
      screens.set(read, update.key);
    }
  };
  const frame = (): void => {
    cancelFrame = null;
    write(timing.perFrame);
    if (pending.size) cancelFrame = clock.frame(frame);
  };
  const collect = (): void => {
    for (const [read, shown] of screens) {
      const update = read();
      if (update.key === shown) pending.delete(read);
      else pending.set(read, update);
    }
  };
  const refresh = (): void => {
    collect();
    if (pending.size && !cancelFrame) cancelFrame = clock.frame(frame);
  };
  const cancelBeat = clock.interval(refresh, timing.beat);
  return {
    register(read) {
      screens.set(read, null);
      return () => {
        screens.delete(read);
        pending.delete(read);
      };
    },
    request() {
      if (!cancelChange)
        cancelChange = clock.timeout(() => {
          cancelChange = null;
          refresh();
        }, timing.change);
    },
    force() {
      cancelChange?.();
      cancelChange = null;
      cancelFrame?.();
      cancelFrame = null;
      collect();
      write(Infinity);
    },
    dispose() {
      cancelBeat();
      cancelChange?.();
      cancelFrame?.();
      screens.clear();
      pending.clear();
    },
  };
}
