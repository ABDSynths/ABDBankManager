/**
 * @file zipExplode.js
 * @brief Descompresor PKZIP Method 6 (Implode / Shannon-Fano + ventana 4K/8K).
 */

function reverseBits(v, len) {
  let r = 0;
  for (let i = 0; i < len; i += 1) {
    r = (r << 1) | (v & 1);
    v >>>= 1;
  }
  return r;
}

function readTreeLengths(u8, cursor, expectedCount) {
  if (cursor.pos >= u8.length) throw new Error("Truncated Implode tree header");
  const byteCount = u8[cursor.pos++] + 1;
  if (cursor.pos + byteCount > u8.length) throw new Error("Truncated Implode tree data");
  const lengths = new Uint8Array(expectedCount);
  let sym = 0;
  for (let i = 0; i < byteCount; i += 1) {
    const b = u8[cursor.pos++];
    const run = ((b >> 4) & 0x0f) + 1;
    const len = (b & 0x0f) + 1;
    for (let r = 0; r < run && sym < expectedCount; r += 1) lengths[sym++] = len;
  }
  if (sym !== expectedCount) throw new Error(`Invalid Implode tree count: ${sym} != ${expectedCount}`);
  return lengths;
}

function buildSfTree(lengths) {
  const entries = [];
  for (let sym = 0; sym < lengths.length; sym += 1) {
    if (lengths[sym] > 0) entries.push({ sym, len: lengths[sym] });
  }
  entries.sort((a, b) => b.len - a.len || b.sym - a.sym);

  let code16 = 0;
  let inc = 0;
  let lastLen = 0;
  const maxLen = entries.length ? entries[0].len : 0;
  const root = {};
  for (let i = 0; i < entries.length; i += 1) {
    const { sym, len } = entries[i];
    code16 = (code16 + inc) & 0xffff;
    if (len !== lastLen) {
      lastLen = len;
      inc = 1 << (16 - lastLen);
    }
    const rawCode = code16 >>> (16 - len);
    const rev = reverseBits(rawCode, len);
    let node = root;
    for (let bitIdx = 0; bitIdx < len; bitIdx += 1) {
      const bit = (rev >>> bitIdx) & 1;
      if (bitIdx === len - 1) {
        node[bit] = sym;
      } else {
        if (typeof node[bit] !== "object" || node[bit] === null) node[bit] = {};
        node = node[bit];
      }
    }
  }
  return { root, maxLen };
}

class BitStream {
  constructor(u8, startOffset) {
    this.u8 = u8;
    this.pos = startOffset;
    this.buf = 0;
    this.bits = 0;
  }
  ensure(n) {
    while (this.bits < n && this.pos < this.u8.length) {
      this.buf |= this.u8[this.pos++] << this.bits;
      this.bits += 8;
    }
  }
  readBits(n) {
    if (n === 0) return 0;
    this.ensure(n);
    if (this.bits < n) throw new Error("Unexpected EOF in Implode stream");
    const val = this.buf & ((1 << n) - 1);
    this.buf >>>= n;
    this.bits -= n;
    return val;
  }
  readSymbol(tree) {
    let node = tree.root;
    for (let d = 0; d < 20; d += 1) {
      const bit = this.readBits(1);
      const next = node[bit];
      if (typeof next === "number") return next;
      if (!next) throw new Error("Invalid Shannon-Fano code in Implode stream");
      node = next;
    }
    throw new Error("Shannon-Fano code depth overflow");
  }
}

export function explodeZipImplode(compressed, flag = 0, uncompSize = 0) {
  if (!(compressed instanceof Uint8Array) || !uncompSize) return new Uint8Array(0);
  const hasLitTree = Boolean(flag & 4);
  const distLowBits = flag & 2 ? 7 : 6;
  const minMatch = hasLitTree ? 3 : 2;
  const cursor = { pos: 0 };

  const litTree = hasLitTree ? buildSfTree(readTreeLengths(compressed, cursor, 256)) : null;
  const lenTree = buildSfTree(readTreeLengths(compressed, cursor, 64));
  const distTree = buildSfTree(readTreeLengths(compressed, cursor, 64));

  const bs = new BitStream(compressed, cursor.pos);
  const out = new Uint8Array(uncompSize);
  let outPos = 0;

  while (outPos < uncompSize) {
    const isLit = bs.readBits(1);
    if (isLit) {
      out[outPos++] = litTree ? bs.readSymbol(litTree) : bs.readBits(8);
    } else {
      const distLow = bs.readBits(distLowBits);
      const distHigh = bs.readSymbol(distTree);
      const distance = ((distHigh << distLowBits) | distLow) + 1;
      let length = bs.readSymbol(lenTree) + minMatch;
      if (length === 63 + minMatch) length += bs.readBits(8);
      for (let k = 0; k < length && outPos < uncompSize; k += 1) {
        const srcIdx = outPos - distance;
        out[outPos] = srcIdx >= 0 ? out[srcIdx] : 0;
        outPos += 1;
      }
    }
  }
  return out;
}
