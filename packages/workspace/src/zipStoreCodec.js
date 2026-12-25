/**
 * @file zipStoreCodec.js
 * @brief Lector/escritor puro en JS para archivos .abdbank (ZIP Store method 0 y JSON v1/v2/v3).
 */

const enc = new TextEncoder();
const dec = new TextDecoder();

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    c ^= bytes[i];
    for (let k = 0; k < 8; k += 1) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
  }
  return (c ^ 0xffffffff) >>> 0;
}

export function bytesToBase64(u8) {
  let bin = "";
  for (let i = 0; i < u8.length; i += 0x4000) {
    bin += String.fromCharCode(...u8.subarray(i, Math.min(i + 0x4000, u8.length)));
  }
  return btoa(bin);
}

export function base64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
  return out;
}

export function readZipStoreEntries(u8) {
  const view = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  const entries = new Map();
  let offset = 0;
  while (offset + 30 <= u8.length && view.getUint32(offset, true) === 0x04034b50) {
    const method = view.getUint16(offset + 8, true);
    const compSize = view.getUint32(offset + 18, true);
    const nameLen = view.getUint16(offset + 26, true);
    const extraLen = view.getUint16(offset + 28, true);
    const dataOffset = offset + 30 + nameLen + extraLen;
    if (offset + 30 + nameLen > u8.length || dataOffset + compSize > u8.length) break;
    const name = dec
      .decode(u8.subarray(offset + 30, offset + 30 + nameLen))
      .replace(/\\/g, "/")
      .replace(/^\.\//, "");
    if (method === 0) entries.set(name, u8.slice(dataOffset, dataOffset + compSize));
    offset = dataOffset + compSize;
  }
  return entries;
}

function toU8(raw) {
  if (ArrayBuffer.isView(raw)) return new Uint8Array(raw.buffer, raw.byteOffset, raw.byteLength);
  return enc.encode(String(raw ?? ""));
}

export function writeZipStoreEntries(entriesMap) {
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const [name, raw] of entriesMap.entries()) {
    const nameBytes = enc.encode(name);
    const data = toU8(raw);
    const crc = crc32(data);
    const lh = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(lh.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lh.set(nameBytes, 30);
    locals.push(lh, data);

    const ch = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(ch.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint32(42, offset, true);
    ch.set(nameBytes, 46);
    centrals.push(ch);
    offset += lh.length + data.length;
  }
  const cdSize = centrals.reduce((s, b) => s + b.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, centrals.length, true);
  ev.setUint16(10, centrals.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, offset, true);

  const total = offset + cdSize + eocd.length;
  const out = new Uint8Array(total);
  let pos = 0;
  for (const b of [...locals, ...centrals, eocd]) {
    out.set(b, pos);
    pos += b.length;
  }
  return out;
}

export function parseAbdbankBytes(bytes, fileName = "bank.abdbank") {
  const u8 = ArrayBuffer.isView(bytes)
    ? new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength)
    : new Uint8Array(bytes || 0);
  const isZip = u8.length >= 4 && u8[0] === 0x50 && u8[1] === 0x4b && u8[2] === 0x03 && u8[3] === 0x04;
  if (!isZip) {
    try {
      const json = JSON.parse(dec.decode(u8));
      const modelId = json.modelId || json.model || json.header?.modelId || null;
      return {
        isZip: false,
        schemaVersion: Number(json.schemaVersion || json.version || 1),
        manifest: { ...json, modelId },
        entries: new Map(),
        coverDataUrl: json.coverWebpDataUrl || json.coverDataUrl || null,
      };
    } catch {
      return null;
    }
  }
  const entries = readZipStoreEntries(u8);
  const manifestBytes =
    entries.get("manifest.json") ||
    Array.from(entries.entries()).find(([k]) => k.toLowerCase().endsWith("/manifest.json"))?.[1];
  if (!manifestBytes) return null;
  const manifest = JSON.parse(dec.decode(manifestBytes));
  const coverKey = ["cover.webp", "cover.png", "cover.jpg", "cover.jpeg"].find((k) => entries.has(k));
  const coverBytes = coverKey ? entries.get(coverKey) : null;
  const mime = coverKey?.endsWith(".png") ? "image/png" : coverKey?.endsWith(".webp") ? "image/webp" : "image/jpeg";
  const coverDataUrl = coverBytes ? `data:${mime};base64,${bytesToBase64(coverBytes)}` : null;
  const stem = fileName.replace(/\.abdbank$/i, "");
  return {
    isZip: true,
    schemaVersion: Number(manifest.schemaVersion || manifest.version || 2),
    manifest: { bankName: manifest.bankName || stem, ...manifest },
    entries,
    coverDataUrl,
  };
}
