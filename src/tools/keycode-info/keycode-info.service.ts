type KeyData = Pick<KeyboardEvent, 'key' | 'code' | 'keyCode' | 'location' | 'ctrlKey' | 'altKey' | 'shiftKey' | 'metaKey' | 'repeat' | 'isComposing'>;

export function describeKey(event: KeyData) {
  const modifiers = [
    event.ctrlKey && 'Ctrl',
    event.altKey && 'Alt',
    event.shiftKey && 'Shift',
    event.metaKey && 'Meta',
  ].filter((name): name is string => Boolean(name));

  const keyName = event.key === ' ' ? 'Space' : event.key === 'Control' ? 'Ctrl' : event.key;
  const chord = modifiers.includes(keyName) ? modifiers : [...modifiers, keyName];
  const locationName = ['Standard', 'Left', 'Right', 'Numpad'][event.location] ?? 'Other';

  return {
    shortcut: chord.join(' + '),
    locationName,
    modifiers: modifiers.join(' + '),
    details: {
      key: event.key,
      keyCode: event.keyCode,
      code: event.code,
      location: event.location,
      ctrlKey: event.ctrlKey,
      altKey: event.altKey,
      shiftKey: event.shiftKey,
      metaKey: event.metaKey,
      repeat: event.repeat,
      isComposing: event.isComposing,
    },
  };
}
