/**
 * ABD Bank Manager — Generic MIDI Transport
 * Creates MIDI transports driven entirely by ModelContract fields.
 */

import { getModelContract } from "../contracts/modelContracts.js";
import { createMidiTransportSession } from "./midiTransportSession.js";
import {
  requestMidiAccess,
  listMidiPorts,
  splitSysExMessage,
  fetchBank,
  fetchBehringerBank,
  fetchPro800Bank,
  sendPatch,
  sendBehringerPatch,
} from "./midiTransportUtils.js";

export {
  requestMidiAccess,
  listMidiPorts,
  splitSysExMessage,
  fetchBank,
  fetchBehringerBank,
  fetchPro800Bank,
  sendPatch,
  sendBehringerPatch,
};

export function createMidiTransport({ modelId, input, output, timeoutMs, onActivity } = {}) {
  if (!output?.send) throw new Error("A MIDI output is required");
  const contract = getModelContract(modelId);
  if (!contract) throw new Error(`Contract not found: ${modelId}`);
  const effectiveTimeout = timeoutMs || contract.dumpTimeoutMs || 5000;
  const session = createMidiTransportSession({ contract, input, output, effectiveTimeout, onActivity });

  const fetchPatch = (slot, signal) =>
    session.runDumpRequest(
      contract.buildDumpRequest(slot, contract.midi?.defaultChannel ?? 1),
      slot,
      signal,
      `Fetch slot ${slot}`,
      `Timeout waiting for slot ${slot} de ${contract.displayName}`,
    );

  const fetchAll = (signal) =>
    session.runDumpRequest(
      contract.buildDumpRequest("all", contract.midi?.defaultChannel ?? 1),
      undefined,
      signal,
      "Fetch all",
      `Timeout waiting for bulk dump from ${contract.displayName}`,
    );

  return {
    capabilities: {
      fetch: !!(contract.buildDumpRequest && (contract.parsePatchSysEx || contract.parseDumpResponse)),
      send: !!contract.buildPatchSysEx,
      bulk: !!contract.buildBulkSysEx,
      modelId: contract.modelId,
      softsynth: contract.isSoftsynth === true,
      confirm: !!contract.parseAcknowledgement,
    },
    fetchPatch,
    fetchAll,
    sendPatch(patch, slot, channel = contract.midi?.defaultChannel ?? 1, options = {}) {
      if (!contract.buildPatchSysEx)
        throw new Error(`The contract ${contract.displayName} does not allow SysEx export`);
      const msg = contract.buildPatchSysEx(patch.rawData, slot, channel);
      session.notify("out", msg, `Patch → ${output.name || "MIDI"}`);
      output.send(msg);
      if (options.confirm) return session.waitForAcknowledgement(options);
      return contract.interMessageDelayMs || 0;
    },
    sendBulk(patches, channel = contract.midi?.defaultChannel ?? 1, options = {}) {
      if (!contract.buildBulkSysEx) throw new Error(`The contract ${contract.displayName} does not allow bulk send`);
      const msg = contract.buildBulkSysEx(patches, channel);
      const delay = contract.interMessageDelayMs || 50;
      session.notify("out", msg, `Bank (${patches.length} patches) → ${output.name || "MIDI"}`);
      output.send(msg);
      if (options.confirm) return session.waitForAcknowledgement(options);
      return delay * 2;
    },
    close: session.close,
  };
}

export const createPro800MidiTransport = (options) => createMidiTransport({ ...options, modelId: "behringer-pro800" });
export const createDeepMind12MidiTransport = (options) =>
  createMidiTransport({ ...options, modelId: "behringer-deepmind12" });
export const createDx7MidiTransport = (options) => createMidiTransport({ ...options, modelId: "yamaha-dx7" });
export const createBehringerMidiTransport = createMidiTransport;
