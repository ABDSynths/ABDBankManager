/**
 * Web MIDI access, SysEx chunking, and bank/patch convenience helpers.
 */

export async function requestMidiAccess() {
  if (!navigator.requestMIDIAccess) throw new Error("Web MIDI is not available in this browser");
  return navigator.requestMIDIAccess({ sysex: true });
}

export function listMidiPorts(access) {
  return {
    inputs: Array.from(access.inputs.values()),
    outputs: Array.from(access.outputs.values()),
  };
}

/**
 * Split a large SysEx message into chunks that fit within maxSysExMessageSize.
 */
export function splitSysExMessage(msg, maxSize) {
  if (msg.length <= maxSize) return [msg];

  const chunks = [];
  const header = msg.slice(0, 6);
  const payload = msg.slice(6, msg.length - 2);

  for (let offset = 0; offset < payload.length; offset += maxSize - 8) {
    const chunkData = payload.slice(offset, Math.min(offset + maxSize - 8, payload.length));
    const chunk = new Uint8Array(header.length + chunkData.length + 2);
    chunk.set(header, 0);
    chunk.set(chunkData, header.length);
    let sum = 0;
    for (const b of chunkData) sum += b;
    chunk[chunk.length - 2] = (128 - (sum % 128)) & 0x7f;
    chunk[chunk.length - 1] = 0xf7;
    chunks.push(chunk);
  }
  return chunks;
}

/**
 * Fetch a bank patch-by-patch (slot-by-slot).
 */
export async function fetchBank(transport, { start = 0, count, signal, onProgress } = {}) {
  const patches = [];
  for (let offset = 0; offset < count; offset++) {
    if (signal?.aborted) throw new DOMException("Operation cancelled", "AbortError");
    const patch = await transport.fetchPatch(start + offset, signal);
    patches.push(patch);
    onProgress?.({ completed: offset + 1, total: count, slot: patch.slot });
  }
  return patches;
}

export const fetchBehringerBank = fetchBank;
export const fetchPro800Bank = fetchBank;

export async function sendPatch(transport, patch, slot, channel = 1) {
  transport.sendPatch(patch, slot, channel);
}

export const sendBehringerPatch = sendPatch;
