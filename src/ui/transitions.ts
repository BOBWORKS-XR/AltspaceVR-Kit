import type { Fade } from "./theme.ts";

export interface Fader {
  // `done` runs once the fade ends; turning a fade round drops its `done`, and asking for where one is already headed adds none
  show(shown: boolean, done?: () => void): void;
  // fades out, makes the change unseen, fades back in; a later swap replaces a change not yet landed, and a hidden element takes it unfaded
  swap(change: () => void): void;
}

type Aim = "shown" | "hidden" | "swapping";

// A fade cut short by the next one carries on from the opacity it reached, and a change always lands with nothing showing.
export function fader(target: BS.UIElement, fade: Fade, shownAtStart: boolean): Fader {
  let opacity = shownAtStart ? 1 : 0;
  let aim: Aim = shownAtStart ? "shown" : "hidden";
  let timers: ReturnType<typeof setTimeout>[] = [];
  let pendingChange: (() => void) | null = null;

  // the step count and length shrink with the distance left, so a fade turned round half way takes half as long
  const run = (goal: number, finish: () => void): void => {
    for (const timer of timers) clearTimeout(timer);
    const from = opacity;
    const share = Math.abs(goal - from);
    const steps = Math.max(1, Math.round(fade.steps * share));
    const stepMs = (fade.ms * share) / steps;
    timers = Array.from({ length: steps }, (_unused, index) =>
      setTimeout(
        () => {
          const stepNumber = index + 1;
          opacity = from + ((goal - from) * stepNumber) / steps;
          target.SetStyles({ opacity });
          if (stepNumber < steps) return;
          timers = [];
          finish();
        },
        stepMs * (index + 1),
      ),
    );
  };

  const landPending = (): void => {
    const change = pendingChange;
    pendingChange = null;
    change?.();
  };

  const fadeIn = (done?: () => void): void => {
    aim = "shown";
    target.SetStyles({ display: "flex" });
    run(1, () => done?.());
  };

  const dipAndReturn = (): void => {
    aim = "swapping";
    run(0, () => {
      landPending();
      fadeIn();
    });
  };

  return {
    show(shown, done) {
      const fading = timers.length > 0;
      if (shown) {
        if (aim === "swapping") return;
        if (aim === "shown") {
          if (!fading) done?.();
          return;
        }
        // a fade-out still carrying a change finishes as a swap, so the change lands unseen
        if (pendingChange && fading) dipAndReturn();
        else fadeIn(done);
        return;
      }
      if (aim === "hidden") {
        if (!fading) done?.();
        return;
      }
      aim = "hidden";
      run(0, () => {
        target.SetStyles({ display: "none" });
        landPending();
        done?.();
      });
    },
    swap(change) {
      pendingChange = change;
      if (aim === "swapping") return;
      if (aim === "hidden") {
        if (timers.length === 0) landPending();
        return;
      }
      dipAndReturn();
    },
  };
}
