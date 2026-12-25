/**
 * ABD Bank Manager — Generic MIDI Transport
 *
 * Creates MIDI transports driven entirely by ModelContract fields.
 * No model-specific logic here — all behavior comes from the contract.
 */

import { getModelContract } from "../contracts/modelContracts.js";
import { splitSysExMessages } from "./sysexParser.js";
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

/**
 * Create a generic MIDI transport for any model.
 */
export function createMidiTransport({ modelId, input, output, timeoutMs, onActivity } = {}) {
  if (!output?.send) throw new Error("A MIDI output is required");
  const contract = getModelContract(modelId);
  if (!contract) throw new Error(`Contract not found: ${modelId}`);
  const effectiveTimeout = timeoutMs || contract.dumpTimeoutMs || 5000;
  let pending = null;
  let pendingAck = null;

  const notify = (direction, bytes, label) => {
    try {
      onActivity?.({ direction, bytes, label });
    } catch {
      /* ignore */
    }
  };

  const onMessage = (event) => {
    const raw = new Uint8Array(event.data);
    notify("in", raw, `${raw.length} bytes`);
    const messages = splitSysExMessages(raw);

    if (pendingAck && contract.parseAcknowledgement) {
      const ack = messages.map((m) => contract.parseAcknowledgement(m)).find((a) => a !== null);
      if (ack) {
        const finish = pendingAck.resolve;
        clearTimeout(pendingAck.timer);
        pendingAck = null;
        finish(ack);
      }
    }

    if (!pending) return;

    if (pending.slot === undefined && contract.parseDumpResponse) {
      const collected = [];
      for (const message of messages) {
        const bulkParsed = contract.parseDumpResponse(message);
        if (bulkParsed && bulkParsed.length > 0) collected.push(...bulkParsed);
      }
      if (collected.length > 0) {
        const resolve = pending.resolve;
        pending = null;
        resolve(collected);
      }
      return;
    }

    for (const message of messages) {
      const parsed = contract.parsePatchSysEx?.(message);
      if (parsed && parsed.slot === pending.slot) {
        const resolve = pending.resolve;
        pending = null;
        resolve(parsed);
        return;
      }
      if (contract.parseDumpResponse) {
        const bulkParsed = contract.parseDumpResponse(message);
        if (bulkParsed && bulkParsed.length > 0) {
          const resolve = pending.resolve;
          pending = null;
          resolve(bulkParsed);
          return;
        }
      }
    }
  };
  input?.addEventListener?.("midimessage", onMessage);

  function runDumpRequest(request, slot, signal, label, timeoutMsg) {
    if (pending) return Promise.reject(new Error(`A request is already pending for ${contract.displayName}`));
    if (signal?.aborted) return Promise.reject(new DOMException("Operation cancelled", "AbortError"));
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        pending = null;
        reject(new Error(timeoutMsg));
      }, effectiveTimeout);
      const abort = () => {
        clearTimeout(timer);
        pending = null;
        reject(new DOMException("Operation cancelled", "AbortError"));
      };
      signal?.addEventListener("abort", abort, { once: true });
      pending = {
        slot,
        resolve: (value) => {
          clearTimeout(timer);
          signal?.removeEventListener("abort", abort);
          resolve(value);
        },
      };
      try {
        notify("out", request, label);
        output.send(request);
      } catch (error) {
        clearTimeout(timer);
        pending = null;
        reject(error);
      }
    });
  }

  const fetchPatch = (slot, signal) => {
    const request = contract.buildDumpRequest(slot, contract.midi?.defaultChannel ?? 1);
    return runDumpRequest(
      request,
      slot,
      signal,
      `Fetch slot ${slot}`,
      `Timeout waiting for slot ${slot} de ${contract.displayName}`,
    );
  };

  const fetchAll = (signal) => {
    const request = contract.buildDumpRequest("all", contract.midi?.defaultChannel ?? 1);
    return runDumpRequest(
      request,
      undefined,
      signal,
      "Fetch all",
      `Timeout waiting for bulk dump from ${contract.displayName}`,
    );
  };

  function waitForAcknowledgement({ timeoutMs: ackTimeoutMs, signal } = {}) {
    if (!contract.parseAcknowledgement) {
      throw new Error(`${contract.displayName} does not acknowledge writes (no parseAcknowledgement)`);
    }
    if (pendingAck) throw new Error(`An acknowledgement is already pending for ${contract.displayName}`);
    if (signal?.aborted) return Promise.reject(new DOMException("Operation cancelled", "AbortError"));

    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        pendingAck = null;
        reject(new Error(`Timeout waiting for the write acknowledgement from ${contract.displayName}`));
      }, ackTimeoutMs || effectiveTimeout);

      const abort = () => {
        clearTimeout(timer);
        pendingAck = null;
        reject(new DOMException("Operation cancelled", "AbortError"));
      };
      signal?.addEventListener("abort", abort, { once: true });

      pendingAck = {
        timer,
        resolve: (ack) => {
          clearTimeout(timer);
          signal?.removeEventListener("abort", abort);
          if (ack.ok) resolve(ack);
          else reject(new Error(`${contract.displayName} rejected the write (0x24 Write Error)`));
        },
      };
    });
  }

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
      notify("out", msg, `Patch → ${output.name || "MIDI"}`);
      output.send(msg);
      if (options.confirm) return waitForAcknowledgement(options);
      return contract.interMessageDelayMs || 0;
    },
    sendBulk(patches, channel = contract.midi?.defaultChannel ?? 1, options = {}) {
      if (!contract.buildBulkSysEx) throw new Error(`The contract ${contract.displayName} does not allow bulk send`);
      const msg = contract.buildBulkSysEx(patches, channel);
      const delay = contract.interMessageDelayMs || 50;
      notify("out", msg, `Bank (${patches.length} patches) → ${output.name || "MIDI"}`);
      output.send(msg);
      if (options.confirm) return waitForAcknowledgement(options);
      return delay * 2;
    },
    close() {
      input?.removeEventListener?.("midimessage", onMessage);
      pending = null;
      if (pendingAck) {
        clearTimeout(pendingAck.timer);
        pendingAck = null;
      }
    },
  };
}

export const createPro800MidiTransport = (options) => createMidiTransport({ ...options, modelId: "behringer-pro800" });
export const createDeepMind12MidiTransport = (options) =>
  createMidiTransport({ ...options, modelId: "behringer-deepmind12" });
export const createDx7MidiTransport = (options) => createMidiTransport({ ...options, modelId: "yamaha-dx7" });
export const createBehringerMidiTransport = createMidiTransport;
