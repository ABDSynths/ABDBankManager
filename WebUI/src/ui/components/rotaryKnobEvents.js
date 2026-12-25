/**
 * Event binding and value formatting helpers for RotaryKnob.
 */

export function formatRotaryValue(param, value) {
  if (param.type === "choice" && param.choices) {
    return param.choices[Math.round(value)] || value;
  }
  if (param.type === "boolean") {
    return value ? "On" : "Off";
  }
  return param.type === "integer" ? Math.round(value) : value.toFixed(2);
}

export function bindRotaryKnobEvents(knob) {
  knob.knob.addEventListener("mousedown", (e) => knob.onMouseDown(e));
  document.addEventListener("mousemove", (e) => knob.onMouseMove(e));
  document.addEventListener("mouseup", () => knob.onMouseUp());

  knob.knob.addEventListener("touchstart", (e) => knob.onTouchStart(e), { passive: false });
  document.addEventListener("touchmove", (e) => knob.onTouchMove(e), { passive: false });
  document.addEventListener("touchend", () => knob.onTouchEnd());

  knob.knob.addEventListener("wheel", (e) => knob.onWheel(e), { passive: false });
  knob.knob.addEventListener("dblclick", () => knob.resetToDefault());

  knob.knob.setAttribute("tabindex", "0");
  knob.knob.addEventListener("keydown", (e) => knob.onKeyDown(e));
}
