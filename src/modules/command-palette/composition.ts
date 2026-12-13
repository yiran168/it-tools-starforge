// Safari can report keyCode 229 with isComposing=false on the first or last
// keystroke of an IME session. Never turn those keystrokes into app shortcuts.
export function isImeKey(event: KeyboardEvent) {
  return event.isComposing || event.keyCode === 229;
}
