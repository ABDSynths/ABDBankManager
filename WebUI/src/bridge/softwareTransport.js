/**
 * ABD Bank Manager — Transporte de software (el synth que hospeda al Bank Manager).
 *
 * Devuelve la misma forma que `createMidiTransport()`: `capabilities` y los cuatro
 * verbos (`fetchPatch`, `fetchAll`, `sendPatch`, `sendBulk`), más `capture()` y `close()`.
 * Ver `DOCS/BANK_MANAGER_TRANSPORT_MODEL.md` y `core/transportCapabilities.js`.
 */

import { bridge } from "./bridgeManager.js";
import { bytesToBase64 } from "./hardwareMidi.js";
import { SOFTWARE_ACTIONS, resolvePresetSystem, softwareCapabilities } from "../core/transportCapabilities.js";
import { isUnsupportedAction, subscribeSoftwareReplies } from "./softwareTransportCodec.js";

export { isUnsupportedAction };

/** Crea el transporte respaldado por el bridge del anfitrión. */
export function createSoftwareTransport({
  contract,
  system = null,
  bridgeManager = bridge,
  onActivity = null,
  onError = null,
  timeoutMs = null,
} = {}) {
  const software = softwareCapabilities(contract);
  if (!bridgeManager) throw new Error("createSoftwareTransport: no bridge available");
  if (!software) {
    throw new Error(`createSoftwareTransport: contract '${contract?.modelId ?? "?"}' declares no software transport`);
  }

  const presetSystem = resolvePresetSystem(contract, system);
  if (!presetSystem) {
    throw new Error(
      `createSoftwareTransport: '${contract.modelId}' exposes several preset systems ` +
        `(${software.systems.join(", ")}): pick one — a SysEx preset and a native one are not interchangeable`,
    );
  }

  const requestTimeout = timeoutMs ?? contract.dumpTimeoutMs ?? 3000;
  let sequence = 0;
  /** @type {Map<string, { id: string, kind: string, resolve: Function, reject: Function, timer: any }>} */
  const pending = new Map();

  const emit = (direction, bytes, label) => {
    try {
      onActivity?.({ direction, bytes, label });
    } catch (e) {
      console.error("[SoftwareTransport] onActivity failed:", e);
    }
  };

  const reportError = (error) => {
    if (typeof onError === "function") {
      try {
        onError(error.message);
        return;
      } catch (e) {
        console.error("[SoftwareTransport] onError failed:", e);
      }
    }
    console.error("[SoftwareTransport]", error.message);
  };

  const settle = (id, { ok, value, error }) => {
    const entry = pending.get(id);
    if (!entry) return false;
    pending.delete(id);
    clearTimeout(entry.timer);
    if (ok) entry.resolve(value);
    else entry.reject(error);
    return true;
  };

  const findPending = (payload, kind) => {
    const id = payload?.requestId;
    if (typeof id === "string" && pending.has(id)) return pending.get(id);
    for (const entry of pending.values()) if (entry.kind === kind) return entry;
    return null;
  };

  const registerRequest = (kind, action, data, label) => {
    const requestId = `sw-${++sequence}-${Date.now()}`;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        pending.delete(requestId);
        reject(
          new Error(
            `${action} timed out after ${requestTimeout} ms${contract?.displayName ? ` (${contract.displayName})` : ""}`,
          ),
        );
      }, requestTimeout);
      pending.set(requestId, { id: requestId, kind, resolve, reject, timer });

      try {
        bridgeManager.send(action, { ...data, system: presetSystem, requestId });
        if (label) emit("out", null, label);
      } catch (error) {
        clearTimeout(timer);
        pending.delete(requestId);
        reject(error);
      }
    });
  };

  const unsubscribes = subscribeSoftwareReplies({ bridgeManager, findPending, settle, emit, reportError });

  async function fetchPatch(slot, _signal) {
    const requested = Number(slot) || 0;
    return registerRequest("readPreset", SOFTWARE_ACTIONS.readPreset, { slot: requested }, `Fetch slot ${requested}`);
  }

  async function fetchAll(_signal) {
    try {
      const slots = await registerRequest("readBank", SOFTWARE_ACTIONS.readBank, {}, "Fetch bank");
      if (slots.length > 0) return slots;
    } catch (error) {
      if (!error.unsupportedAction) throw error;
    }

    const capacity = contract.bankCapacity || 128;
    const out = [];
    for (let index = 0; index < capacity; index++) out.push(await fetchPatch(index));
    return out;
  }

  function sendPatch(patch, slot, _channel = 1, options = {}) {
    const rawData = patch?.rawData instanceof Uint8Array ? patch.rawData : new Uint8Array(patch?.rawData || []);
    const request = registerRequest(
      "writePreset",
      SOFTWARE_ACTIONS.writePreset,
      {
        slot: Number(slot) || 0,
        payload: bytesToBase64(rawData),
        name: patch?.name,
        ...(patch?.audition ? { audition: true } : {}),
      },
      `Slot ${slot} → host`,
    );

    if (options.confirm) return request;
    request.catch(reportError);
    return contract.interMessageDelayMs || 0;
  }

  function sendBulk(patches = [], _channel = 1, options = {}) {
    const slots = patches.map((patch) => ({
      slot: Number(patch.slot) || 0,
      payload: bytesToBase64(patch.rawData instanceof Uint8Array ? patch.rawData : new Uint8Array(patch.rawData || [])),
      name: patch.name,
    }));

    const request = registerRequest(
      "writeBank",
      SOFTWARE_ACTIONS.writeBank,
      { slots },
      `Bank (${slots.length} presets) → host`,
    ).catch((error) => {
      if (!error.unsupportedAction) throw error;
      if (options.confirm) {
        return Promise.all(patches.map((patch) => sendPatch(patch, patch.slot, null, { confirm: true }))).then(() => ({
          count: patches.length,
          perSlot: true,
        }));
      }
      for (const patch of patches) sendPatch(patch, patch.slot);
      return { count: patches.length, perSlot: true };
    });

    if (options.confirm) return request;
    request.catch(reportError);
    return (contract.interMessageDelayMs || 50) * 2;
  }

  async function capture(options = {}) {
    const data = options.slot === undefined || options.slot === null ? {} : { slot: Number(options.slot) };
    return registerRequest("capture", SOFTWARE_ACTIONS.capturePreset, data, "Capture from host");
  }

  function close() {
    for (const unsubscribe of unsubscribes) {
      try {
        unsubscribe();
      } catch (e) {
        console.error("[SoftwareTransport] unsubscribe failed:", e);
      }
    }
    for (const entry of [...pending.values()]) {
      clearTimeout(entry.timer);
      entry.reject(new Error("transport closed"));
    }
    pending.clear();
  }

  return {
    kind: "software",
    system: presetSystem,
    capabilities: {
      fetch: software.read,
      send: software.write,
      bulk: software.write,
      softsynth: true,
      confirm: true,
      modelId: contract.modelId,
    },
    fetchPatch,
    fetchAll,
    sendPatch,
    sendBulk,
    capture,
    close,
  };
}
