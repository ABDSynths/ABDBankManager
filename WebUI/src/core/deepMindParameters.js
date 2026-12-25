/**
 * Behringer DeepMind 12 — Executable parameter schema and decoder.
 *
 * Byte-offset → parameter mapping extracted from ABDEep's ParameterRegistry.gen.cpp.
 * Patch data is 242 bytes after 7-to-8 unpacking.
 * codecType: 0 = value (0-255), 1 = bipolar (-128..127), 2 = enum (0..enumMax).
 */

import { RAW_BYTE_MAP } from "./deepMindParameterEnums.js";
import { DEEPMIND_PARAMETER_SCHEMA } from "./deepMindParameterSchema.js";

export { DEEPMIND_PARAMETER_SCHEMA };

/**
 * Decode a single DeepMind 12 parameter from raw patch data.
 * Replicates ABDEep's PatchByteCodec::rawToNormalized logic.
 */
export function decodeDeepMindParameter(parameter, rawData) {
  const offset = parameter.offset;
  if (parameter.kind === "name") {
    const len = parameter.length || 16;
    if (offset + len > rawData.length) return null;
    const raw = new TextDecoder().decode(rawData.slice(offset, offset + len));
    const nulIdx = raw.indexOf("\0");
    const str = nulIdx >= 0 ? raw.slice(0, nulIdx) : raw;
    return str.replace(/[^\x20-\x7e]/g, "").trim();
  }
  if (offset >= rawData.length) return null;
  const raw = rawData[offset];
  if (parameter.kind === "bipolar") {
    const v = ((raw - 128) / 127 + 1) / 2;
    return Math.max(0, Math.min(1, v));
  }
  if (parameter.kind === "enum") {
    if (parameter.enumMax > 0) return Math.min(1, raw / parameter.enumMax);
    return raw / 255;
  }
  return raw / 255;
}

/**
 * Decode all DeepMind 12 parameters from a 242-byte raw patch.
 * Returns an array of parameter objects with decoded values and display info.
 */
export function decodeDeepMindParameters(rawData) {
  return DEEPMIND_PARAMETER_SCHEMA.map((parameter) => {
    const value = decodeDeepMindParameter(parameter, rawData);
    let displayValue = "";

    if (parameter.kind === "name") {
      displayValue = value || "";
    } else if (parameter.kind === "enum" && parameter.options && value !== null) {
      const index = Math.round(value * (parameter.enumMax || 1));
      displayValue = parameter.options[index] || `#${index}`;
    } else if (value !== null) {
      displayValue = typeof value === "number" ? (value * 100).toFixed(1) + "%" : String(value);
    }

    return {
      ...parameter,
      value,
      displayValue,
      rawByte: parameter.kind !== "name" && parameter.offset < rawData.length ? rawData[parameter.offset] : null,
    };
  });
}

/**
 * Get parameters grouped by section for organized display.
 */
export function getDeepMindParametersBySection(rawData) {
  const params = decodeDeepMindParameters(rawData);
  const sections = {};
  for (const param of params) {
    const section = param.section || "Other";
    if (!sections[section]) sections[section] = [];
    sections[section].push(param);
  }
  return sections;
}

/**
 * Get the raw byte map name for a given offset (for fallback display).
 */
export function getByteMapName(offset) {
  return offset < RAW_BYTE_MAP.length ? RAW_BYTE_MAP[offset] : `Byte ${offset}`;
}
