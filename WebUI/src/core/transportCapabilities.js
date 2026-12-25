/**
 * ABD Bank Manager — Transporte de presets: qué extremos tiene un modelo.
 *
 * Puro (sin DOM, sin bridge) para poder testearlo sin jsdom.
 * Ver `DOCS/BANK_MANAGER_TRANSPORT_MODEL.md`.
 */

import {
  HARDWARE_DESTINATION,
  SOFTWARE_DESTINATION,
  PRESET_SYSTEMS,
  PRESET_SYSTEM_LABELS,
  SOFTWARE_ACTIONS,
  SOFTWARE_REPLIES,
  connectionRequiredMessage,
  connectionRequiredLabel,
  awaitsWriteConfirmation,
} from "./transportConstants.js";

export {
  HARDWARE_DESTINATION,
  SOFTWARE_DESTINATION,
  PRESET_SYSTEMS,
  PRESET_SYSTEM_LABELS,
  SOFTWARE_ACTIONS,
  SOFTWARE_REPLIES,
  connectionRequiredMessage,
  connectionRequiredLabel,
  awaitsWriteConfirmation,
};

/**
 * Capacidades del extremo hardware.
 * Declaradas (`contract.transport.hardware`) si existen; si no, deducidas de las
 * funciones implementadas.
 */
export function hardwareCapabilities(contract) {
  if (!contract) {
    return { read: false, write: false, bulk: false, audition: false, dumpRequest: false, declared: false };
  }

  const declared = contract.transport?.hardware;
  if (declared) {
    return {
      read: !!declared.read,
      write: !!declared.write,
      bulk: !!declared.bulk,
      audition: !!declared.audition,
      dumpRequest: !!declared.dumpRequest,
      declared: true,
    };
  }

  return {
    read: !!(contract.buildDumpRequest && (contract.parsePatchSysEx || contract.parseDumpResponse)),
    write: !!contract.buildPatchSysEx,
    bulk: !!contract.buildBulkSysEx,
    audition: !!contract.supportsEditBuffer,
    dumpRequest: !!contract.buildDumpRequest,
    declared: false,
  };
}

/**
 * Extremo software declarado, o `null` si el modelo no lo tiene.
 */
export function softwareCapabilities(contract) {
  const declared = contract?.transport?.software;
  if (!declared) return null;

  const systems = (Array.isArray(declared.systems) ? declared.systems : []).filter((system) =>
    PRESET_SYSTEMS.includes(system),
  );

  return {
    systems,
    sysex: systems.includes("sysex"),
    native: systems.includes("native"),
    read: !!declared.read,
    write: !!declared.write,
    audition: !!declared.audition,
    capture: !!declared.capture,
  };
}

/**
 * Sistema de presets a usar: el pedido si el contrato lo expone, el único que haya,
 * o `null` cuando hay varios y hay que elegir.
 */
export function resolvePresetSystem(contract, requested = null) {
  const software = softwareCapabilities(contract);
  if (!software) return null;
  if (requested && software.systems.includes(requested)) return requested;
  if (software.systems.length === 1) return software.systems[0];
  return null;
}

/**
 * Resumen para la UI y para elegir transporte.
 */
export function describeTransports(contract) {
  const hardware = hardwareCapabilities(contract);
  const software = softwareCapabilities(contract);
  const softsynth = !!contract?.isSoftsynth;

  const badges = [];
  if (hardware.write) badges.push("Send");
  if (hardware.read) badges.push("Fetch");
  if (hardware.bulk) badges.push("Bulk");

  const softwareBadges = software ? ["Synth", ...software.systems.map((system) => PRESET_SYSTEM_LABELS[system])] : [];

  return {
    softsynth,
    hardware,
    software,
    badges,
    softwareBadges,
    destinations: [
      ...(hardware.read || hardware.write ? [HARDWARE_DESTINATION] : []),
      ...(software ? [SOFTWARE_DESTINATION] : []),
    ],
    missingSoftwareTransport: softsynth && !software,
  };
}
