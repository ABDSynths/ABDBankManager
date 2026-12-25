/**
 * @file importDedupe.js
 * @brief Identidad por contenido parseado (contentHash / sourceHash) y agrupación multi-origen al importar.
 */

const FORMAT_PRIORITY = { ".abdbank": 0, ".syx": 1, ".mid": 2, ".abdmodbank": 3, ".json": 4 };
const enc = new TextEncoder();

function splitSysexFrames(u8) {
  const frames = [];
  for (let i = 0; i < u8.length; i += 1) {
    if (u8[i] !== 0xf0) continue;
    let end = i + 1;
    while (end < u8.length && u8[end] !== 0xf7) end += 1;
    if (end < u8.length) frames.push(u8.subarray(i, end + 1));
    i = end;
  }
  return frames;
}

function readVarLen(u8, st) {
  let val = 0;
  while (st.pos < u8.length) {
    const b = u8[st.pos++];
    val = (val << 7) | (b & 0x7f);
    if ((b & 0x80) === 0) break;
  }
  return val;
}

function extractSmfSysexFrames(raw) {
  if (!raw || raw.length < 14 || raw[0] !== 0x4d || raw[1] !== 0x54 || raw[2] !== 0x68 || raw[3] !== 0x64) return [];
  const frames = [];
  let off = 8 + ((raw[4] << 24) | (raw[5] << 16) | (raw[6] << 8) | raw[7]);
  while (off + 8 <= raw.length) {
    const isTrk = raw[off] === 0x4d && raw[off + 1] === 0x54 && raw[off + 2] === 0x72 && raw[off + 3] === 0x6b;
    const len = ((raw[off + 4] << 24) | (raw[off + 5] << 16) | (raw[off + 6] << 8) | raw[off + 7]) >>> 0;
    const end = Math.min(raw.length, off + 8 + len);
    const st = { pos: off + 8 };
    let running = 0;
    while (isTrk && st.pos < end) {
      readVarLen(raw, st);
      if (st.pos >= end) break;
      let ev = raw[st.pos];
      if (ev < 0x80) ev = running;
      else {
        st.pos += 1;
        if (ev < 0xf0) running = ev;
      }
      if (ev === 0xf0 || ev === 0xf7) {
        const payLen = readVarLen(raw, st);
        const pay = raw.subarray(st.pos, Math.min(end, st.pos + payLen));
        st.pos += payLen;
        if (ev === 0xf0 && pay.length) {
          const hasEnd = pay[pay.length - 1] === 0xf7;
          const full = new Uint8Array(pay.length + (hasEnd ? 1 : 2));
          full[0] = 0xf0;
          full.set(pay, 1);
          if (!hasEnd) full[full.length - 1] = 0xf7;
          frames.push(full);
        }
      } else if (ev === 0xff) {
        st.pos += 1;
        const ml = readVarLen(raw, st);
        st.pos += ml;
      } else {
        const hi = ev & 0xf0;
        st.pos += hi === 0xc0 || hi === 0xd0 ? 1 : 2;
      }
    }
    off += 8 + len;
  }
  return frames;
}

function concatBytes(chunks) {
  const total = chunks.reduce((s, c) => s + c.length, 0);
  const out = new Uint8Array(total);
  let p = 0;
  for (const c of chunks) {
    out.set(c, p);
    p += c.length;
  }
  return out;
}

async function sha256Hex(bytes) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || 0);
  if (globalThis.crypto?.subtle?.digest) {
    const hash = await globalThis.crypto.subtle.digest("SHA-256", u8);
    return Array.from(new Uint8Array(hash))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  let h = 0x811c9dc5;
  for (let i = 0; i < u8.length; i += 1) {
    h ^= u8[i];
    h = Math.imul(h, 0x01000193);
  }
  return `${u8.length}:${(h >>> 0).toString(16).padStart(8, "0")}`;
}

function sortKeysDeep(val) {
  if (Array.isArray(val)) return val.map(sortKeysDeep);
  if (val && typeof val === "object" && !(val instanceof Uint8Array)) {
    const out = {};
    for (const k of Object.keys(val).sort()) out[k] = sortKeysDeep(val[k]);
    return out;
  }
  return val instanceof Uint8Array ? Array.from(val) : val;
}

export async function computeBinaryHash(bytes) {
  return sha256Hex(bytes);
}

export async function computeBankCanonicalFingerprint(bytes, ext = "") {
  const e = String(ext || "").toLowerCase();
  let canonical = bytes;
  if (e === ".mid") {
    const frames = extractSmfSysexFrames(bytes);
    if (frames.length) canonical = concatBytes(frames);
  } else if (e === ".syx") {
    const frames = splitSysexFrames(bytes);
    if (frames.length) canonical = concatBytes(frames);
  }
  return sha256Hex(canonical);
}

export async function computePatchHash(patch) {
  const hasRaw = patch?.rawData && patch.rawData.length > 0;
  const hasParams = patch?.params && typeof patch.params === "object" && Object.keys(patch.params).length > 0;
  const norm =
    hasRaw || hasParams
      ? {
          ...(hasRaw ? { rawData: Array.from(patch.rawData) } : {}),
          ...(hasParams ? { params: sortKeysDeep(patch.params) } : {}),
        }
      : { name: String(patch?.name || "") };
  return sha256Hex(enc.encode(JSON.stringify(norm)));
}

export async function computeParsedContentHash(decoded, bytes, ext = "") {
  if (Array.isArray(decoded?.patches) && decoded.patches.length > 0) {
    const normalized = decoded.patches.map((p) => {
      const hasRaw = p?.rawData && p.rawData.length > 0;
      const hasParams = p?.params && typeof p.params === "object" && Object.keys(p.params).length > 0;
      if (hasRaw || hasParams) {
        return {
          ...(hasRaw ? { rawData: Array.from(p.rawData) } : {}),
          ...(hasParams ? { params: sortKeysDeep(p.params) } : {}),
        };
      }
      return { name: String(p?.name || "") };
    });
    return sha256Hex(enc.encode(JSON.stringify(normalized)));
  }
  return computeBankCanonicalFingerprint(bytes, ext);
}

export async function deduplicateImportCandidates(candidates = []) {
  const byKey = new Map();
  for (const cand of candidates) {
    const contentHash = await computeParsedContentHash(cand.decoded, cand.item.bytes, cand.item.ext);
    const sourceHash = await computeBinaryHash(cand.item.bytes);
    const key = `${String(cand.detectedId || "").toLowerCase()}::${contentHash}`;
    const prio = FORMAT_PRIORITY[String(cand.item.ext || "").toLowerCase()] ?? 5;
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push({ ...cand, fingerprint: contentHash, contentHash, sourceHash, priority: prio });
  }
  const unique = [];
  const deduplicated = [];
  for (const group of byKey.values()) {
    group.sort((a, b) => a.priority - b.priority);
    const primary = { ...group[0], extraSources: [] };
    const seenSources = new Set([primary.sourceHash]);
    for (let i = 1; i < group.length; i += 1) {
      const other = group[i];
      if (seenSources.has(other.sourceHash)) {
        deduplicated.push({
          name: other.item.name,
          sourceName: other.item.sourceName,
          duplicateOf: primary.item.name,
          modelId: other.detectedId,
          status: "deduplicated",
        });
      } else {
        seenSources.add(other.sourceHash);
        primary.extraSources.push({
          name: other.item.name,
          sourceName: other.item.sourceName,
          ext: other.item.ext,
          bytes: other.item.bytes,
          sourceHash: other.sourceHash,
        });
      }
    }
    unique.push(primary);
  }
  return { unique, deduplicated };
}
