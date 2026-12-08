interface SharedWatch {
  properties: Set<BS.PropertyName>;
  handlers: ((transform: BS.TransformValue) => void)[];
}

const watches = new WeakMap<BS.GameObject, SharedWatch>();

// The SDK keeps one transform watch per object and the object table hands every lookup of a name the same object, so all watchers of an object share one watch.
export function watchTransform(
  object: BS.GameObject,
  properties: readonly BS.PropertyName[],
  handler: (transform: BS.TransformValue) => void,
): void {
  const shared = watches.get(object) ?? { properties: new Set<BS.PropertyName>(), handlers: [] };
  watches.set(object, shared);
  shared.handlers.push(handler);
  for (const property of properties) shared.properties.add(property);
  object.WatchTransform([...shared.properties], (transform) => {
    for (const each of shared.handlers) each(transform);
  });
}
