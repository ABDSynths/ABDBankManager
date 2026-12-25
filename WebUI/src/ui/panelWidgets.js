/**
 * Widget builders mapped to registry parameter types for panelFactory.
 */

import { paramStore } from "../store/paramStore.js";

function createRotaryKnob(param, container) {
  const wrapper = document.createElement("div");
  wrapper.className = "param-control rotary-knob-wrapper";
  wrapper.dataset.paramId = param.id;

  const knob = document.createElement("div");
  knob.className = "rotary-knob";
  knob.dataset.paramId = param.id;

  const label = document.createElement("div");
  label.className = "param-label";
  label.textContent = param.name;

  const valueDisplay = document.createElement("div");
  valueDisplay.className = "param-value";
  valueDisplay.dataset.paramId = param.id;

  wrapper.appendChild(knob);
  wrapper.appendChild(label);
  wrapper.appendChild(valueDisplay);
  container.appendChild(wrapper);

  let isDragging = false;
  let startY = 0;
  let startValue = 0;

  const updateDisplay = (val) => {
    const normalized = (val - param.min) / (param.max - param.min);
    const angle = -135 + normalized * 270;
    knob.style.transform = `rotate(${angle}deg)`;
    valueDisplay.textContent =
      param.type === "choice" && param.choices
        ? param.choices[Math.round(val)] || val
        : param.type === "boolean"
          ? val
            ? "On"
            : "Off"
          : val.toFixed(param.type === "integer" ? 0 : 2);
  };

  const setValue = (val) => {
    const clamped = Math.max(param.min, Math.min(param.max, val));
    updateDisplay(clamped);
    paramStore.setValue(param.id, clamped);
  };

  knob.addEventListener("mousedown", (e) => {
    isDragging = true;
    startY = e.clientY;
    startValue = paramStore.getValue(param.id) ?? param.default;
    e.preventDefault();
  });

  document.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    const delta = startY - e.clientY;
    const step = (param.max - param.min) / 200;
    setValue(startValue + delta * step * (e.shiftKey ? 0.2 : 1));
  });

  document.addEventListener("mouseup", () => {
    isDragging = false;
  });

  knob.addEventListener("wheel", (e) => {
    e.preventDefault();
    const step = (param.max - param.min) * (e.shiftKey ? 0.01 : 0.05);
    setValue((paramStore.getValue(param.id) ?? param.default) - e.deltaY * step);
  });

  knob.addEventListener("dblclick", () => setValue(param.default));

  paramStore.register(param.id, { setValue, updateDisplay });
  updateDisplay(paramStore.getValue(param.id) ?? param.default);
  return wrapper;
}

function createChoiceSelect(param, container) {
  const wrapper = document.createElement("div");
  wrapper.className = "param-control choice-wrapper";
  wrapper.dataset.paramId = param.id;

  const label = document.createElement("label");
  label.textContent = param.name;
  label.className = "param-label";

  const select = document.createElement("select");
  select.className = "param-select";
  select.dataset.paramId = param.id;

  param.choices.forEach((choice, idx) => {
    const option = document.createElement("option");
    option.value = idx;
    option.textContent = choice;
    select.appendChild(option);
  });

  wrapper.appendChild(label);
  wrapper.appendChild(select);
  container.appendChild(wrapper);

  const setValue = (val) => {
    select.value = Math.round(val);
    paramStore.setValue(param.id, Math.round(val));
  };

  select.addEventListener("change", () => paramStore.setValue(param.id, Number(select.value)));
  paramStore.register(param.id, { setValue });
  setValue(paramStore.getValue(param.id) ?? param.default);
  return wrapper;
}

function createBooleanToggle(param, container) {
  const wrapper = document.createElement("div");
  wrapper.className = "param-control boolean-wrapper";
  wrapper.dataset.paramId = param.id;

  const label = document.createElement("label");
  label.className = "toggle-label";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "toggle-input";
  checkbox.dataset.paramId = param.id;

  const slider = document.createElement("span");
  slider.className = "toggle-slider";

  const text = document.createElement("span");
  text.className = "toggle-text";
  text.textContent = param.name;

  label.appendChild(checkbox);
  label.appendChild(slider);
  label.appendChild(text);
  wrapper.appendChild(label);
  container.appendChild(wrapper);

  const setValue = (val) => {
    checkbox.checked = Boolean(val);
    paramStore.setValue(param.id, val ? 1 : 0);
  };

  checkbox.addEventListener("change", () => paramStore.setValue(param.id, checkbox.checked ? 1 : 0));
  paramStore.register(param.id, { setValue });
  setValue(paramStore.getValue(param.id) ?? param.default);
  return wrapper;
}

export const WIDGET_FACTORY = {
  continuous: createRotaryKnob,
  integer: createRotaryKnob,
  choice: createChoiceSelect,
  boolean: createBooleanToggle,
};
