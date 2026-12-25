/**
 * ABD Bank Manager — MIDI Transport Session helpers (queue, message dispatch & ACK).
 */
import { splitSysExMessages } from "./sysexParser.js";

export function createMidiTransportSession({ contract, input, output, effectiveTimeout, onActivity }) {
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
        resolve: (v) => {
          clearTimeout(timer);
          signal?.removeEventListener("abort", abort);
          resolve(v);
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

  function waitForAcknowledgement({ timeoutMs: ackTimeoutMs, signal } = {}) {
    if (!contract.parseAcknowledgement)
      throw new Error(`${contract.displayName} does not acknowledge writes (no parseAcknowledgement)`);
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

  function close() {
    input?.removeEventListener?.("midimessage", onMessage);
    pending = null;
    if (pendingAck) {
      clearTimeout(pendingAck.timer);
      pendingAck = null;
    }
  }

  return { notify, runDumpRequest, waitForAcknowledgement, close };
}
