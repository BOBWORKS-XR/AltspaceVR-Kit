import { findObject, lookUp } from "../sdk/objects.ts";

export interface OpenedPanel {
  holder: BS.GameObject;
  panel: BS.UIPanel;
  pixels: readonly [number, number];
}

// a panel's own background stays clear, so its elements (or the painted face behind it) set the look
async function addPanel(holder: BS.GameObject, pixels: readonly [number, number]): Promise<BS.UIPanel> {
  const panel = await holder.AddComponent(new BS.UIPanel({ resolution: new BS.Vector2(...pixels) }));
  panel.SetBackgroundColor(new BS.Vector4(0, 0, 0, 0));
  return panel;
}

// a scene may hold a loading cover behind a panel's place (its name and this suffix), shown until the page draws there
export const LOADING_SUFFIX = "_Loading";

// the cover is optional, so a panel without one opens the same
export async function hideLoadingCover(scene: BS.Scene, panelName: string): Promise<void> {
  const cover = await lookUp(scene, panelName + LOADING_SUFFIX);
  if (cover) await cover.SetActive(false);
}

// A panel on an object the scene's builder places; a missing object says what it is for and the panel is left out.
export async function openPanel(
  scene: BS.Scene,
  objectName: string,
  purpose: string,
  pixels: readonly [number, number],
): Promise<OpenedPanel | null> {
  const holder = await findObject(scene, objectName, purpose);
  if (!holder) return null;
  const panel = await addPanel(holder, pixels);
  await hideLoadingCover(scene, objectName);
  return { holder, panel, pixels };
}

// A panel on an object of the page's own, for one the page places itself (pinned to the player, say).
export async function floatingPanel(name: string, pixels: readonly [number, number]): Promise<OpenedPanel> {
  const holder = new BS.GameObject(name);
  return { holder, panel: await addPanel(holder, pixels), pixels };
}
