/**
 * Yamaha DX7 — Parameter Schema (VMEM: Voice Memory, 128 bytes) and decoders.
 *
 * Reference: Dexed packProgram/unpackProgram (asb2m10/dexed)
 * Verified against real ROM1A.syx dump.
 */

import { DX7_PARAMETERS } from "./dx7ParameterSchema.js";

export { DX7_PARAMETERS };

function unpack(value, mask, shift) {
  return (value >> shift) & mask;
}

/**
 * Decode a DX7 VMEM byte into a human-readable value.
 */
export function decodeDx7Parameter(value, param) {
  if (param.mask !== undefined) {
    value = unpack(value, param.mask, param.shift || 0);
  }
  if (param.type === "enum" && param.enum) {
    return param.enum[value] ?? `Unknown (${value})`;
  }
  if (param.type === "detune") {
    return value - 7;
  }
  if (param.type === "name" || param.type === "packed") {
    return null;
  }
  return value;
}

/**
 * Extract patch name from DX7 VMEM data (offset 118–127, ASCII).
 */
export function extractDx7Name(rawData) {
  if (!rawData || rawData.length < 128) return "";
  const nameBytes = rawData.slice(118, 128);
  let name = "";
  for (const byte of nameBytes) {
    if (byte === 0) break;
    if (byte >= 0x20 && byte <= 0x7e) name += String.fromCharCode(byte);
  }
  return name.trim();
}

/**
 * Decode all parameters from raw DX7 VMEM data (128 bytes).
 */
export function decodeDx7Parameters(rawData) {
  if (!rawData || rawData.length < 128) return [];

  return DX7_PARAMETERS.filter((p) => p.type !== "name").map((param) => {
    const rawValue = rawData[param.offset] ?? 0;
    const decoded = decodeDx7Parameter(rawValue, param);
    const range =
      param.type === "enum"
        ? `0–${Math.max(...Object.keys(param.enum).map(Number))}`
        : `${param.min ?? 0}–${param.max ?? 127}`;
    return {
      name: param.name,
      value: decoded,
      rawValue,
      offset: param.offset,
      range,
      description: param.description,
      section: param.section,
    };
  });
}

/**
 * Get parameters as a table for the UI.
 */
export function getDx7TableParameters(rawData) {
  return decodeDx7Parameters(rawData).map((p) => ({
    ...p,
    offset: `0x${p.offset.toString(16).toUpperCase().padStart(2, "0")} (${p.offset})`,
  }));
}

export default DX7_PARAMETERS;
