export interface LocalPresence {
  // a zone the player has provably left (another zone far off took them in) drops whatever count it still holds
  forget(): void;
}

// Body, head and feet each enter and leave a zone (a hand never fires one), so the local player is inside while any of them is.
export function watchLocalPresence(zone: BS.GameObject, onChange: (inside: boolean) => void): LocalPresence {
  let contacts = 0;
  const track =
    (step: number) =>
    (event: CustomEvent<{ user?: BS.UserData }>): void => {
      if (!event.detail.user?.isLocal) return;
      const wasInside = contacts > 0;
      contacts = Math.max(0, contacts + step);
      if (contacts > 0 !== wasInside) onChange(contacts > 0);
    };
  zone.On("trigger-enter", track(1));
  zone.On("trigger-exit", track(-1));
  // a player already standing in the zone entered before anyone listened; switching it back on reports them again
  zone.SetActive(false);
  zone.SetActive(true);
  return {
    forget(): void {
      if (contacts === 0) return;
      contacts = 0;
      onChange(false);
    },
  };
}
