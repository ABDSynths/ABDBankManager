/**
 * Parameter schema lookup and MIDI port auto-detection helpers for modelRegistry.
 */

import { MODEL_CONTRACTS } from "../contracts/modelContracts.js";
import { decodePro800Parameters } from "./pro800Parameters.js";
import { decodeDeepMindParameters } from "./deepMindParameters.js";
import { decodeDx7Parameters, getDx7TableParameters } from "./dx7Parameters.js";

const SCHEMA_DECODE_MAP = {
  "behringer-pro800": { decode: decodePro800Parameters, getTable: decodePro800Parameters },
  "behringer-deepmind12": { decode: decodeDeepMindParameters, getTable: decodeDeepMindParameters },
  "behringer-dm12": { decode: decodeDeepMindParameters, getTable: decodeDeepMindParameters },
  "yamaha-dx7": { decode: decodeDx7Parameters, getTable: getDx7TableParameters },
  "yamaha-dx7ii": { decode: decodeDx7Parameters, getTable: getDx7TableParameters },
};

const PARAMETER_SCHEMAS = {};
for (const contract of MODEL_CONTRACTS) {
  const key = contract.parameterSchemaKey;
  if (key && SCHEMA_DECODE_MAP[key]) {
    const { decode, getTable } = SCHEMA_DECODE_MAP[key];
    PARAMETER_SCHEMAS[contract.modelId] = {
      decode,
      getTable,
      formatLabel: () => `${contract.displayName}\n· ${contract.patchDataSize}\nbytes`,
    };
  }
}

const MIDI_DETECT_PATTERNS = MODEL_CONTRACTS.filter((c) => c.midiDetection)
  .map((c) => ({
    pattern: c.midiDetection.portPattern,
    modelId: c.modelId,
    displayName: c.midiDetection.displayName,
  }))
  .filter((x) => x.pattern);

/**
 * Get parameter schema for a model (if available).
 * @param {string} modelId
 * @returns {{ decode: Function, getTable: Function, formatLabel: Function}|null}
 */
export function getParameterSchema(modelId) {
  return PARAMETER_SCHEMAS[modelId] || null;
}

/**
 * Check if a model has parameter interpretation support.
 * @param {string} modelId
 * @returns {boolean}
 */
export function hasParameterSchema(modelId) {
  return modelId in PARAMETER_SCHEMAS;
}

/**
 * Auto-detect model from a MIDI port name.
 * @param {string} portName
 * @returns {{ modelId: string, displayName: string}|null}
 */
export function detectModelFromPortName(portName) {
  const n = (portName || "").toLowerCase();
  for (const { pattern, modelId, displayName } of MIDI_DETECT_PATTERNS) {
    if (pattern.test(n)) return { modelId, displayName };
  }
  return null;
}
