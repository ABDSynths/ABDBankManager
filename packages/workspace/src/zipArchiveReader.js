/**
 * @file zipArchiveReader.js
 * @brief Lector asíncrono de entradas ZIP (STORE, DEFLATE e Implode Method 6) para importación.
 */

import { explodeZipImplode } from "./zipExplode.js";

const dec = new TextDecoder();

async function inflateRaw(bytes) {
  if (typeof globalThis.DecompressionStream !== "function") return null;
  const ds = new globalThis.DecompressionStream("deflate-raw");
  const w = ds.writable.getWriter();
  w.write(bytes);
  w.close();
  return new Uint8Array(await new Response(ds.readable).arrayBuffer());
}

function findEocdOffset(u8) {
  const min = Math.max(0, u8.length - 65558);
  for (let i = u8.length - 22; i >= min; i -= 1) {
    if (u8[i] === 0x50 && u8[i + 1] === 0x4b && u8[i + 2] === 0x05 && u8[i + 3] === 0x06) return i;
  }
  return -1;
}

export async function readZipEntriesAsync(u8, { maxFiles = 200, maxTotalBytes = 50 * 1024 * 1024 } = {}) {
  const out = new Map();
  if (!u8 || u8.length < 22) return out;
  const view = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  const eocd = findEocdOffset(u8);
  if (eocd < 0) return out;
  const total = view.getUint16(eocd + 10, true);
  let pos = view.getUint32(eocd + 16, true);
  let totalBytes = 0;

  for (let n = 0; n < total && out.size < maxFiles && pos + 46 <= u8.length; n += 1) {
    if (view.getUint32(pos, true) !== 0x02014b50) break;
    const flag = view.getUint16(pos + 8, true);
    const method = view.getUint16(pos + 10, true);
    const compSize = view.getUint32(pos + 20, true);
    const uncompSize = view.getUint32(pos + 24, true);
    const nameLen = view.getUint16(pos + 28, true);
    const extraLen = view.getUint16(pos + 30, true);
    const commentLen = view.getUint16(pos + 32, true);
    const lhOffset = view.getUint32(pos + 42, true);
    const name = dec
      .decode(u8.subarray(pos + 46, pos + 46 + nameLen))
      .replace(/\\/g, "/")
      .replace(/^\.\//, "");
    pos += 46 + nameLen + extraLen + commentLen;
    if (!name || name.endsWith("/") || name.includes("..") || name.startsWith("__MACOSX/")) continue;
    if (lhOffset + 30 > u8.length || view.getUint32(lhOffset, true) !== 0x04034b50) continue;
    const dataStart = lhOffset + 30 + view.getUint16(lhOffset + 26, true) + view.getUint16(lhOffset + 28, true);
    if (dataStart + compSize > u8.length || totalBytes + uncompSize > maxTotalBytes) continue;
    const raw = u8.subarray(dataStart, dataStart + compSize);
    const bytes =
      method === 0
        ? u8.slice(dataStart, dataStart + compSize)
        : method === 8
          ? await inflateRaw(raw)
          : method === 6
            ? explodeZipImplode(raw, flag, uncompSize)
            : null;
    if (bytes) {
      totalBytes += bytes.length;
      out.set(name, bytes);
    }
  }
  return out;
}
