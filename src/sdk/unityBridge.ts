import { type CapabilityReport, hasCapability } from "./capabilities.ts";

export interface UnityBridge {
  // a renderer's colour can be set and cleared
  colours: boolean;
  // a particle system can stop emitting and start again
  particles: boolean;
}

// what a page may call of the undocumented component bridge, by the boot report
export function unityBridgeOf(report: CapabilityReport): UnityBridge {
  const lookups = hasCapability(report, "componentLookup");
  return {
    colours: lookups && hasCapability(report, "rendererColours"),
    particles: lookups && hasCapability(report, "particleStops"),
  };
}
