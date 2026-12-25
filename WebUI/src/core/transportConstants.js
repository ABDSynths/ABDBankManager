/**
 * Shared constants and prompt helpers for preset transports.
 */

export const HARDWARE_DESTINATION = "hardware";
export const SOFTWARE_DESTINATION = "software";

export const PRESET_SYSTEMS = ["sysex", "native"];

export const PRESET_SYSTEM_LABELS = { sysex: "SysEx", native: "Native" };

export const SOFTWARE_ACTIONS = {
  readPreset: "preset.read",
  writePreset: "preset.write",
  capturePreset: "preset.capture",
  readBank: "bank.read",
  writeBank: "bank.write",
};

export const SOFTWARE_REPLIES = {
  presetData: "preset.data",
  presetWritten: "preset.written",
  presetCaptured: "preset.captured",
  bankData: "bank.data",
  bankWritten: "bank.written",
  error: "preset.error",
};

export function connectionRequiredMessage({ embedded = false } = {}) {
  return embedded ? "Connect a destination first (host synth or MIDI hardware)" : "Connect a MIDI device first";
}

export function connectionRequiredLabel({ embedded = false } = {}) {
  return embedded ? "Connect a destination" : "Connect MIDI";
}

export function awaitsWriteConfirmation(capabilities = {}) {
  return capabilities?.softsynth === true && capabilities?.confirm === true;
}
