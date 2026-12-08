export interface ToggleSpec {
  label: string;
  on: boolean;
  change(on: boolean): void;
}

export interface Toggle {
  set(on: boolean): void;
}

// A switch the player flips; the page setting it raises no change.
export function toggle(panel: BS.UIPanel, parent: BS.UIElement, spec: ToggleSpec): Toggle {
  const made = new BS.UIKitToggle(panel, parent);
  made.label = spec.label;
  made.checked = spec.on;
  let current = spec.on;
  made.OnChange((event) => {
    if (typeof event.value !== "boolean") return;
    current = event.value;
    spec.change(current);
  });
  return {
    set(on) {
      if (on === current) return;
      current = on;
      made.checked = on;
    },
  };
}
