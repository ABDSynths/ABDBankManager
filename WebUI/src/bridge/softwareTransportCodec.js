/**
 * Codec helpers and host-reply listener bindings for softwareTransport.
 */

import { base64ToBytes } from "./hardwareMidi.js";
import { SOFTWARE_REPLIES } from "../core/transportCapabilities.js";

/** ¿La respuesta del host significa «no conozco esa acción»? */
export function isUnsupportedAction(payload) {
  const code = payload?.code;
  if (code === "unsupported-action" || code === "unknown-action") return true;
  const message = typeof payload?.message === "string" ? payload.message : "";
  return /unsupported|not implemented|unknown action/i.test(message);
}

export function decodeSoftwareSlots(slots) {
  return (Array.isArray(slots) ? slots : []).map((entry) => ({
    rawData: base64ToBytes(entry?.payload ?? ""),
    slot: Number(entry?.slot ?? 0),
    name: entry?.name,
  }));
}

export function decodeSoftwareSingle(payload, fallbackSlot = 0, emit) {
  const rawData = base64ToBytes(payload?.payload ?? "");
  if (rawData.length === 0) throw new Error(`${SOFTWARE_REPLIES.presetData} arrived without payload`);
  emit("in", rawData, payload?.name || `Slot ${payload?.slot ?? fallbackSlot}`);
  return { rawData, slot: Number(payload?.slot ?? fallbackSlot), name: payload?.name };
}

/**
 * Payload histórico `programData` del anfitrión.
 */
export function decodeLegacyProgramData(payload) {
  const raw = payload?.payload ?? payload?.dataBase64 ?? payload?.data;
  if (typeof raw !== "string" || raw.length === 0) return null;
  return {
    rawData: base64ToBytes(raw),
    slot: Number(payload?.slot ?? 0),
    name: payload?.name,
    legacy: true,
  };
}

export function subscribeSoftwareReplies({ bridgeManager, findPending, settle, emit, reportError }) {
  return [
    bridgeManager.on(SOFTWARE_REPLIES.presetData, (payload) => {
      const entry = findPending(payload, "readPreset");
      if (!entry) return;
      try {
        settle(entry.id, { ok: true, value: decodeSoftwareSingle(payload, payload?.slot ?? 0, emit) });
      } catch (error) {
        settle(entry.id, { ok: false, error });
      }
    }),

    bridgeManager.on(SOFTWARE_REPLIES.bankData, (payload) => {
      const entry = findPending(payload, "readBank");
      if (!entry) return;
      try {
        const slots = decodeSoftwareSlots(payload?.slots);
        emit("in", null, `${slots.length} presets from the host`);
        settle(entry.id, { ok: true, value: slots });
      } catch (error) {
        settle(entry.id, { ok: false, error });
      }
    }),

    bridgeManager.on(SOFTWARE_REPLIES.presetWritten, (payload) => {
      const entry = findPending(payload, "writePreset");
      if (entry) settle(entry.id, { ok: true, value: payload });
    }),

    bridgeManager.on(SOFTWARE_REPLIES.bankWritten, (payload) => {
      const entry = findPending(payload, "writeBank");
      if (entry) settle(entry.id, { ok: true, value: payload });
    }),

    bridgeManager.on(SOFTWARE_REPLIES.presetCaptured, (payload) => {
      const entry = findPending(payload, "capture");
      if (!entry) return;
      try {
        settle(entry.id, { ok: true, value: decodeSoftwareSingle(payload, payload?.slot ?? 0, emit) });
      } catch (error) {
        settle(entry.id, { ok: false, error });
      }
    }),

    bridgeManager.on("programData", (payload) => {
      const entry = findPending(payload, "readPreset") ?? findPending(payload, "capture");
      if (!entry) {
        console.warn("[SoftwareTransport] programData arrived with no pending request:", payload);
        return;
      }
      try {
        const decoded = decodeLegacyProgramData(payload);
        if (!decoded) throw new Error("programData arrived without a usable payload");
        emit("in", decoded.rawData, decoded.name || "programData");
        settle(entry.id, { ok: true, value: decoded });
      } catch (error) {
        settle(entry.id, { ok: false, error });
      }
    }),

    bridgeManager.on(SOFTWARE_REPLIES.error, (payload) => {
      const entry = findPending(payload, null) ?? null;
      const message = typeof payload === "string" ? payload : payload?.message || "preset.error";
      const error = new Error(message);
      error.unsupportedAction = isUnsupportedAction(typeof payload === "object" ? payload : {});
      if (entry) settle(entry.id, { ok: false, error });
      else reportError(error);
    }),
  ];
}
