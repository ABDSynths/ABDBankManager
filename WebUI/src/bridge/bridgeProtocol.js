/**
 * Protocol routing, parent-bridge action list, and mock reply builders for BridgeManager.
 */

export const PARENT_BRIDGE_EVENTS = [
  "state",
  "programData",
  "paramChange",
  "hostModel",
  "hostInfo",
  // Canal MIDI de hardware (Bank Manager embebido): el anfitrión abre el
  // dispositivo y devuelve los bytes, el acuse y los motivos de error.
  "hardware.receive",
  "hardware.listen.ack",
  "hardware.sent",
  "hardware.ports",
  "hardware.error",
  // Transporte de software (mismos cuatro verbos + captura): respuestas del host.
  "preset.data",
  "bank.data",
  "preset.written",
  "bank.written",
  "preset.captured",
  "preset.error",
];

const RAW_HARDWARE_ACTIONS = new Set(["hardware.receive", "hardware.listen.ack", "hardware.sent", "hardware.ports"]);

const SOFTWARE_REPLY_ACTIONS = new Set([
  "preset.data",
  "bank.data",
  "preset.written",
  "bank.written",
  "preset.captured",
  "preset.error",
]);

export function dispatchBridgeMessage(msg, { paramStore, emit }) {
  if (!msg || !msg.action) return;
  console.log("[Bridge] Received:", msg);

  const payload = msg.data && typeof msg.data === "object" ? msg.data : msg;

  switch (msg.action) {
    case "state":
      if (payload.params && typeof payload.params === "object") {
        paramStore.syncAll(payload.params);
        emit("syncAll", payload.params);
      }
      emit("state", payload);
      break;

    case "presetSelected":
      emit("presetSelected", payload);
      break;

    case "hostModel":
    case "hostInfo":
      emit(msg.action, payload);
      break;

    case "syncAllParams":
      if (payload.params && typeof payload.params === "object") {
        paramStore.syncAll(payload.params);
        emit("syncAll", payload.params);
      }
      break;

    case "paramChange":
      if (payload.paramId !== undefined) {
        paramStore.set(payload.paramId, payload.value);
        emit("paramChange", payload);
      }
      break;

    case "getRawProgramData":
    case "programData":
      emit("programData", payload);
      break;

    case "hardware.error":
      emit("hardware.error", typeof msg.data === "string" ? msg.data : String(msg.data?.message ?? msg.data ?? ""));
      break;

    case "error":
      emit("error", payload);
      break;

    default:
      if (RAW_HARDWARE_ACTIONS.has(msg.action)) {
        emit(msg.action, msg.data);
      } else if (SOFTWARE_REPLY_ACTIONS.has(msg.action)) {
        emit(msg.action, msg.data ?? payload);
      } else {
        emit(msg.action, payload);
      }
  }
}

export function buildMockBridgeReply(msg) {
  switch (msg.action) {
    case "requestState":
      return {
        action: "state",
        schemaVersion: 1,
        data: { version: 1, banks: [], params: {} },
      };
    case "setParam":
      return {
        action: "paramChange",
        data: { paramId: msg.paramId, value: msg.value },
      };
    case "presetSelected":
      return {
        action: "presetSelected",
        data: {
          currentBankIndex: msg.currentBankIndex ?? 0,
          currentPatchIndex: msg.currentPatchIndex ?? 0,
        },
      };
    default:
      return null;
  }
}
