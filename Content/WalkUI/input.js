// On Win64 the UE browser forwards virtual keys without a scan code.
// Normalize that case before the original shortcuts see the event. Keep IME,
// modifier state, repeat, browser text entry and the original event target.
(() => {
  const codes = {
    9: "Tab",
    13: "Enter",
    16: "ShiftLeft",
    17: "ControlLeft",
    18: "AltLeft",
    27: "Escape",
    32: "Space",
    37: "ArrowLeft",
    38: "ArrowUp",
    39: "ArrowRight",
    40: "ArrowDown",
    160: "ShiftLeft",
    161: "ShiftRight",
    162: "ControlLeft",
    163: "ControlRight",
  };
  function resolve(event) {
    if (event.isComposing || event.keyCode === 229) return;
    const n = event.keyCode;
    const code =
      codes[n] ||
      (n >= 65 && n <= 90 ? "Key" + String.fromCharCode(n) : n >= 48 && n <= 57 ? "Digit" + (n - 48) : "");
    if (!code || code === event.code || (event.code && event.code !== "Unidentified")) return;
    Object.defineProperty(event, "code", { configurable: true, value: code });
  }
  window.addEventListener("keydown", resolve, true);
  window.addEventListener("keyup", resolve, true);
})();
