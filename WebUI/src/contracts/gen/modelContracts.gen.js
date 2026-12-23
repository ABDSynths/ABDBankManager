// GENERATED FILE — DO NOT EDIT
// Generator: Scripts/build_contracts_web.js
// Fuente canónica: ../ABDShared/Code/BankManager/Contracts/Models/*.ts
// ../ABDShared/Code/BankManager/Contracts/ModelContract.ts
function validateModelContract(contract) {
  const errors = [];
  if (!contract.modelId) errors.push("modelId is required");
  if (!contract.displayName) errors.push("displayName is required");
  if (!contract.manufacturer) errors.push("manufacturer is required");
  if (!Number.isInteger(contract.bankCapacity) || contract.bankCapacity <= 0) {
    errors.push("bankCapacity must be positive integer");
  }
  if (!Number.isInteger(contract.banksCount) || contract.banksCount <= 0) {
    errors.push("banksCount must be positive integer");
  }
  if (!Number.isInteger(contract.programsPerBank) || contract.programsPerBank <= 0) {
    errors.push("programsPerBank must be positive integer");
  }
  if (contract.banksCount * contract.programsPerBank !== contract.bankCapacity) {
    errors.push("banksCount * programsPerBank must equal bankCapacity");
  }
  if (typeof contract.getProgramAddress !== "function") {
    errors.push("getProgramAddress function required");
  }
  if (typeof contract.parseProgramAddress !== "function") {
    errors.push("parseProgramAddress function required");
  }
  if (!Number.isInteger(contract.patchDataSize) || contract.patchDataSize <= 0) {
    errors.push("patchDataSize must be positive integer");
  }
  if (!Number.isInteger(contract.patchNameMaxLength) || contract.patchNameMaxLength < 0) {
    errors.push("patchNameMaxLength must be non-negative integer");
  }
  if (!Array.isArray(contract.categories) || contract.categories.length === 0) {
    errors.push("categories must be non-empty array");
  }
  if (!contract.defaultCategory || !contract.categories.includes(contract.defaultCategory)) {
    errors.push("defaultCategory must be one of categories");
  }
  if (!Array.isArray(contract.sysexManufacturerId) || contract.sysexManufacturerId.length === 0) {
    errors.push("sysexManufacturerId must be non-empty array");
  }
  if (!Number.isInteger(contract.formatVersion) || contract.formatVersion < 1) {
    errors.push("formatVersion must be positive integer");
  }
  const transport = contract.transport;
  if (transport?.software) {
    const systems = transport.software.systems;
    if (!Array.isArray(systems) || systems.length === 0) {
      errors.push("transport.software.systems must be a non-empty array");
    } else {
      for (const system of systems) {
        if (system !== "sysex" && system !== "native") {
          errors.push(`transport.software.systems has unknown system '${system}'`);
        }
      }
      if (systems.includes("sysex") && !contract.buildPatchSysEx && !contract.parsePatchSysEx) {
        errors.push("transport.software.systems declares 'sysex' but the contract cannot build or parse SysEx");
      }
    }
    if (contract.isSoftsynth !== true) {
      errors.push("transport.software requires isSoftsynth: true");
    }
  }
  for (let i = 0; i < Math.min(10, contract.bankCapacity); i++) {
    const addr = contract.getProgramAddress(i);
    const parsed = contract.parseProgramAddress(addr);
    if (parsed !== i) {
      errors.push(`Address round-trip failed for index ${i}: ${addr} -> ${parsed}`);
    }
  }
  return { valid: errors.length === 0, errors };
}

// ../ABDShared/Code/BankManager/Contracts/SysEx/codec.ts
function pack8to7Dm(data) {
  const packed = [];
  for (let offset = 0; offset < data.length; offset += 7) {
    const count = Math.min(7, data.length - offset);
    let control = 0;
    for (let i = 0; i < count; i++) {
      if ((data[offset + i] & 128) !== 0) control |= 1 << i;
    }
    packed.push(control);
    for (let i = 0; i < 7; i++) packed.push(i < count ? data[offset + i] & 127 : 0);
  }
  return new Uint8Array(packed);
}
function unpack7to8Dm(packed) {
  const unpacked = [];
  for (let offset = 0; offset < packed.length; offset += 8) {
    const control = packed[offset];
    for (let i = 0; i < 7 && offset + i + 1 < packed.length; i++) {
      unpacked.push(packed[offset + i + 1] & 127 | (control >> i & 1) << 7);
    }
  }
  return new Uint8Array(unpacked);
}
function unpack7to8(packed) {
  const unpacked = [];
  let i = 0;
  while (i < packed.length) {
    const control = packed[i++];
    for (let j = 0; j < 7 && i < packed.length; j++) {
      const highBit = control >> j & 1;
      unpacked.push((highBit << 7 | packed[i++] & 127) & 255);
    }
  }
  return new Uint8Array(unpacked);
}
function pack8to7NoPad(data) {
  const packed = [];
  for (let i = 0; i < data.length; i += 7) {
    const count = Math.min(7, data.length - i);
    let control = 0;
    for (let j = 0; j < count; j++) {
      if ((data[i + j] & 128) !== 0) control |= 1 << j;
    }
    packed.push(control);
    for (let j = 0; j < count; j++) packed.push(data[i + j] & 127);
  }
  return new Uint8Array(packed);
}
function unpack7to8Tolerant(packed) {
  return unpack7to8(packed);
}
function pack7to8NoPad(data) {
  const packed = [];
  let srcIdx = 0;
  while (srcIdx < data.length) {
    const chunkSize = Math.min(7, data.length - srcIdx);
    let msbCollector = 0;
    for (let i = 0; i < chunkSize; i++) {
      if ((data[srcIdx + i] & 128) !== 0) msbCollector |= 1 << i;
    }
    packed.push(msbCollector);
    for (let i = 0; i < chunkSize; i++) packed.push(data[srcIdx + i] & 127);
    srcIdx += chunkSize;
  }
  return new Uint8Array(packed);
}
function unpack7to8NoPad(packed) {
  const unpacked = [];
  let srcIdx = 0;
  while (srcIdx < packed.length) {
    const msbCollector = packed[srcIdx++];
    for (let i = 0; i < 7 && srcIdx < packed.length; i++) {
      const bit7 = msbCollector >> i & 1;
      unpacked.push(packed[srcIdx++] & 127 | bit7 << 7);
    }
  }
  return new Uint8Array(unpacked);
}
function packProphecy7to8(data) {
  const packed = [];
  const fullGroups = Math.floor(data.length / 7);
  const rem = data.length % 7;
  for (let g = 0; g < fullGroups; g++) {
    const i = g * 7;
    let control = 0;
    for (let j = 0; j < 7; j++) {
      const byte = data[i + j];
      control |= (byte >> 7 & 1) << 6 - j;
      packed.push(byte & 127);
    }
    packed.push(control);
  }
  if (rem > 0) {
    const i = fullGroups * 7;
    for (let j = 0; j < rem; j++) {
      packed.push(data[i + j] & 127);
    }
  }
  return new Uint8Array(packed);
}
function unpackProphecy8to7(packed) {
  const out = [];
  for (let i = 0; i + 8 <= packed.length; i += 8) {
    const control = packed[i + 7];
    for (let j = 0; j < 7; j++) {
      const highBit = control >> 6 - j & 1;
      out.push((highBit << 7 | packed[i + j] & 127) & 255);
    }
  }
  const rem = packed.length % 8;
  for (let i = packed.length - rem; i < packed.length; i++) out.push(packed[i] & 127);
  return new Uint8Array(out);
}
function decodeNibble(nibbles) {
  const decoded = [];
  for (let i = 0; i + 1 < nibbles.length; i += 2) {
    const high = (nibbles[i] & 15) << 4;
    const low = nibbles[i + 1] & 15;
    decoded.push((high | low) & 255);
  }
  return new Uint8Array(decoded);
}
function encodeNibble(data) {
  const nibbles = [];
  for (const byte of data) {
    nibbles.push(byte >> 4 & 15);
    nibbles.push(byte & 15);
  }
  return new Uint8Array(nibbles);
}
function bulkChecksum(bytes) {
  let sum = 0;
  for (const b of bytes) sum += b;
  return -sum & 127;
}
function yamahaChecksum(bytes) {
  let sum = 0;
  for (const b of bytes) sum += b;
  return 128 - sum % 128 & 127;
}
function casioChecksum(bytes) {
  let sum = 0;
  for (const b of bytes) sum += b;
  return sum & 127;
}
function splitSysexMessages(raw) {
  const messages = [];
  let inSysex = false;
  let start = -1;
  for (let i = 0; i < raw.length; i++) {
    if (raw[i] === 240 && !inSysex) {
      inSysex = true;
      start = i;
    } else if (raw[i] === 247 && inSysex) {
      messages.push(raw.slice(start, i + 1));
      inSysex = false;
    }
  }
  return messages;
}

// ../ABDShared/Code/BankManager/Contracts/Models/casio-cz.ts
var BANK_CAPACITY = 16;
var BANKS_COUNT = 1;
var PROGRAMS_PER_BANK = 16;
var PATCH_DATA_SIZE = 128;
var PATCH_NAME_MAX_LENGTH = 0;
var CATEGORIES = ["Bass", "Lead", "Pad", "FX", "Keys", "Perc", "Synth", "Other"];
var DEFAULT_CATEGORY = "Other";
var SYSEX_MANUFACTURER_ID = [68];
var FORMAT_VERSION = 1;
var CMD_DUMP = 16;
var CMD_REQUEST = 48;
var MODEL_IDS = {
  "casio-cz101": 18,
  "casio-cz1000": 19,
  "casio-cz5000": 20,
  "casio-cz1": 21
};
var MODEL_BY_BYTE = {
  18: { modelId: "casio-cz101", dataSize: 128 },
  19: { modelId: "casio-cz1000", dataSize: 128 },
  20: { modelId: "casio-cz5000", dataSize: 128 },
  21: { modelId: "casio-cz1", dataSize: 288 }
};
function isCasioSysEx(msg, modelId) {
  return msg.length >= 9 && msg[0] === 240 && msg[1] === 68 && msg[2] === 0 && msg[3] === 0 && (modelId === void 0 || msg[4] === modelId && MODEL_BY_BYTE[msg[4]] !== void 0) && (modelId !== void 0 || MODEL_BY_BYTE[msg[4]] !== void 0) && msg[5] === CMD_DUMP && msg[msg.length - 1] === 247;
}
function czChecksumRegion(msg) {
  return casioChecksum(msg.slice(6, msg.length - 2));
}
function getBankLetter(index) {
  return String.fromCharCode(65 + Math.floor(index / 16));
}
function getProgramNumber(index) {
  return index % 16 + 1;
}
var casioCzContract = {
  modelId: "casio-cz101",
  displayName: "Casio CZ-101",
  manufacturer: "Casio",
  icon: "casio-logo.svg",
  thumbnail: "casio-cz101.webp",
  bankCapacity: BANK_CAPACITY,
  banksCount: BANKS_COUNT,
  programsPerBank: PROGRAMS_PER_BANK,
  getProgramAddress(globalIndex) {
    return `${getBankLetter(globalIndex)}${getProgramNumber(globalIndex)}`;
  },
  parseProgramAddress(address) {
    const match = address.match(/^([A-P])(\d+)$/i);
    if (!match) return null;
    const bankIdx = match[1].toUpperCase().charCodeAt(0) - 65;
    const progNum = parseInt(match[2], 10);
    if (bankIdx < 0 || bankIdx >= BANKS_COUNT) return null;
    if (progNum < 1 || progNum > PROGRAMS_PER_BANK) return null;
    return bankIdx * PROGRAMS_PER_BANK + (progNum - 1);
  },
  patchDataSize: PATCH_DATA_SIZE,
  patchNameMaxLength: PATCH_NAME_MAX_LENGTH,
  extractPatchName: () => "",
  categories: CATEGORIES,
  defaultCategory: DEFAULT_CATEGORY,
  compatibleModels: ["casio-cz1000", "casio-cz5000", "casio-cz1"],
  sysexManufacturerId: SYSEX_MANUFACTURER_ID,
  formatVersion: FORMAT_VERSION,
  sysexModelId: { offset: 4, values: [18] },
  midiDetection: { portPattern: /casio|cz.?101/i, displayName: "Casio CZ-101" },
  midi: { defaultChannel: 1, defaultDeviceId: 16 },
  supportsEditBuffer: false,
  interMessageDelayMs: 30,
  dumpTimeoutMs: 3e3,
  computeChecksum(data) {
    return casioChecksum(data);
  },
  verifyChecksum(sysex) {
    const msgs = splitSysexMessages(sysex).filter((m) => isCasioSysEx(m));
    if (msgs.length === 0) return false;
    return msgs.every((m) => m[m.length - 2] === czChecksumRegion(m));
  },
  buildPatchSysEx(rawData, _slot, channel) {
    const modelId = MODEL_IDS[this.modelId] || 18;
    const dataSize = this.patchDataSize || PATCH_DATA_SIZE;
    const data = rawData.slice(0, dataSize);
    const padded = new Uint8Array(dataSize);
    padded.set(data);
    const nibbles = encodeNibble(padded);
    const result = new Uint8Array(7 + nibbles.length + 2);
    result[0] = 240;
    result[1] = 68;
    result[2] = 0;
    result[3] = 0;
    result[4] = modelId;
    result[5] = CMD_DUMP;
    result[6] = channel & 15;
    result.set(nibbles, 7);
    result[7 + nibbles.length] = casioChecksum(result.slice(6, 7 + nibbles.length));
    result[7 + nibbles.length + 1] = 247;
    return result;
  },
  parsePatchSysEx(sysex) {
    if (!isCasioSysEx(sysex)) return null;
    const info = MODEL_BY_BYTE[sysex[4]];
    const dataSize = info?.dataSize ?? PATCH_DATA_SIZE;
    const nibbles = sysex.slice(7, sysex.length - 2);
    const decoded = decodeNibble(nibbles);
    return { rawData: new Uint8Array(decoded.slice(0, dataSize)), slot: 0 };
  },
  buildDumpRequest(_slot, channel) {
    const modelId = MODEL_IDS[this.modelId] || 18;
    return new Uint8Array([240, 68, 0, 0, modelId, CMD_REQUEST, channel & 15, 247]);
  },
  parseDumpResponse(sysex) {
    const msgs = splitSysexMessages(sysex);
    const results = [];
    for (const msg of msgs) {
      if (isCasioSysEx(msg)) {
        const info = MODEL_BY_BYTE[msg[4]];
        const dataSize = info?.dataSize ?? PATCH_DATA_SIZE;
        const nibbles = msg.slice(7, msg.length - 2);
        const decoded = decodeNibble(nibbles);
        results.push({ rawData: new Uint8Array(decoded.slice(0, dataSize)), slot: results.length });
      }
    }
    return results;
  },
  parseFile(data, _filename) {
    const msgs = splitSysexMessages(data).filter((m) => isCasioSysEx(m));
    if (msgs.length === 0) return null;
    const firstModel = MODEL_BY_BYTE[msgs[0][4]]?.modelId;
    const parsed = msgs.map((m) => this.parsePatchSysEx?.(m)).filter((p) => p !== null);
    const patches = parsed.map((p, i) => ({
      name: this.extractPatchName?.(p.rawData) || this.getProgramAddress(i),
      category: this.defaultCategory,
      author: "Unknown",
      tags: [],
      notes: "",
      originAddress: this.getProgramAddress(i),
      rawData: new Uint8Array(p.rawData),
      isFavorite: false,
      creationDate: (/* @__PURE__ */ new Date()).toISOString()
    }));
    return {
      modelId: firstModel || this.modelId,
      bankName: `Casio ${this.displayName}`,
      patches,
      warnings: []
    };
  },
  serializeFile(patches, options) {
    const msgs = patches.map((p) => this.buildPatchSysEx?.(p.rawData, p.slot, options.midiChannel) ?? new Uint8Array());
    if (msgs.length === 1) return msgs[0];
    const total = msgs.reduce((n, m) => n + m.length, 0);
    const out = new Uint8Array(total);
    let off = 0;
    for (const m of msgs) {
      out.set(m, off);
      off += m.length;
    }
    return out;
  },
  detectHardware(ports) {
    const port = ports.find((p) => /casio|cz/i.test(p.name || ""));
    return port ? { name: port.name || "Casio CZ", inputId: port.id || "", outputId: port.id || "", manufacturer: "Casio", modelId: this.modelId } : null;
  },
  legacySysEx: {
    modelIdByte: 18,
    buildDumpRequest: (ch) => new Uint8Array([240, 68, 0, 0, 18, 16, ch & 15, 247]),
    validateSysEx: (bytes) => bytes.length >= 8 && bytes[0] === 240 && bytes[1] === 68 && bytes[2] === 0 && bytes[3] === 0
  }
};
var casioCz1000Contract = {
  ...casioCzContract,
  modelId: "casio-cz1000",
  // Simetria de familia como cz5000/cz1: familia completa menos si mismo.
  // Sin cz101 aqui, un banco CZ-101 sin hardwareIds no aparecia bajo CZ-1000
  // (si bajo CZ-5000/CZ-1) — el espejo contracts/casio_cz1000.json de
  // ABDSharedAssets ya lo traia; el canónico TS se habia quedado corto en el
  // corte F4 (1bc971f).
  compatibleModels: ["casio-cz101", "casio-cz5000", "casio-cz1"],
  displayName: "Casio CZ-1000",
  thumbnail: "casio-cz1000.webp",
  legacySysEx: { ...casioCzContract.legacySysEx, modelIdByte: 19 }
};
var casioCz5000Contract = {
  ...casioCzContract,
  modelId: "casio-cz5000",
  compatibleModels: ["casio-cz101", "casio-cz1000", "casio-cz1"],
  displayName: "Casio CZ-5000",
  thumbnail: "casio-cz5000.webp",
  bankCapacity: 32,
  banksCount: 2,
  legacySysEx: { ...casioCzContract.legacySysEx, modelIdByte: 20 }
};
var casioCz1Contract = {
  ...casioCzContract,
  modelId: "casio-cz1",
  compatibleModels: ["casio-cz101", "casio-cz1000", "casio-cz5000"],
  displayName: "Casio CZ-1",
  thumbnail: "casio-cz1.webp",
  bankCapacity: 64,
  banksCount: 4,
  patchDataSize: 288,
  legacySysEx: { ...casioCzContract.legacySysEx, modelIdByte: 21 }
};
var allCasioContracts = [
  casioCzContract,
  casioCz1000Contract,
  casioCz5000Contract,
  casioCz1Contract
];
allCasioContracts.forEach((c) => {
  const result = validateModelContract(c);
  if (!result.valid) {
    console.error(`\u274C ${c.modelId} validation failed:`, result.errors);
  }
});

// ../ABDShared/Code/BankManager/Contracts/Models/roland-juno.ts
var BANK_CAPACITY2 = 128;
var BANKS_COUNT2 = 2;
var PROGRAMS_PER_BANK2 = 64;
var PATCH_DATA_SIZE2 = 18;
var PATCH_NAME_MAX_LENGTH2 = 0;
var CATEGORIES2 = ["Bass", "Lead", "Pad", "FX", "Keys", "Perc", "Synth", "Other"];
var DEFAULT_CATEGORY2 = "Other";
var SYSEX_MANUFACTURER_ID2 = [65];
var FORMAT_VERSION2 = 1;
var DEVICE_ID = 24;
var CMD_PATCH_DUMP = 48;
var CMD_BULK_FUNC = 1;
function isJunoSinglePatch(msg) {
  return msg.length === 23 && msg[0] === 240 && msg[1] === 65 && msg[2] === CMD_PATCH_DUMP && msg[22] === 247;
}
function isJunoBulkDump(msg) {
  if (msg.length < 24 || msg[0] !== 240 || msg[1] !== 65) return false;
  if (msg[2] !== CMD_PATCH_DUMP || msg[3] !== 2 || msg[4] !== CMD_BULK_FUNC) return false;
  if (msg[msg.length - 1] !== 247) return false;
  const payload = msg.slice(5, msg.length - 2);
  return msg[msg.length - 2] === bulkChecksum(payload);
}
function getBankLetter2(index) {
  return index < 64 ? "A" : "B";
}
function getProgramNumber2(index) {
  return index % 64 + 1;
}
var rolandJuno106Contract = {
  modelId: "roland-juno106",
  displayName: "Roland Juno-106",
  manufacturer: "Roland",
  icon: "roland-logo.svg",
  thumbnail: "roland-juno-106.webp",
  bankCapacity: BANK_CAPACITY2,
  banksCount: BANKS_COUNT2,
  programsPerBank: PROGRAMS_PER_BANK2,
  getProgramAddress(globalIndex) {
    return `${getBankLetter2(globalIndex)}${getProgramNumber2(globalIndex)}`;
  },
  parseProgramAddress(address) {
    const match = address.match(/^([AB])(\d+)$/i);
    if (!match) return null;
    const bank = match[1].toUpperCase();
    const prog = parseInt(match[2], 10);
    if (prog < 1 || prog > 64) return null;
    return (bank === "A" ? 0 : 1) * 64 + (prog - 1);
  },
  patchDataSize: PATCH_DATA_SIZE2,
  patchNameMaxLength: PATCH_NAME_MAX_LENGTH2,
  extractPatchName: () => "",
  categories: CATEGORIES2,
  defaultCategory: DEFAULT_CATEGORY2,
  compatibleModels: ["roland-juno60", "roland-juno6", "roland-hs60"],
  sysexManufacturerId: SYSEX_MANUFACTURER_ID2,
  formatVersion: FORMAT_VERSION2,
  midiDetection: { portPattern: /juno.?106|juno/i, displayName: "Roland Juno-106" },
  midi: { defaultChannel: 1, defaultDeviceId: DEVICE_ID },
  supportsEditBuffer: false,
  interMessageDelayMs: 50,
  dumpTimeoutMs: 3e3,
  computeChecksum(data) {
    return bulkChecksum(data);
  },
  verifyChecksum(sysex) {
    if (sysex.length < 6) return false;
    if (sysex[0] !== 240 || sysex[1] !== 65) return false;
    if (sysex[sysex.length - 1] !== 247) return false;
    if (isJunoBulkDump(sysex)) return true;
    const FRAME_LEN = 4 + PATCH_DATA_SIZE2 + 1;
    if (sysex.length >= FRAME_LEN && sysex.length % FRAME_LEN === 0) {
      let ok = true;
      for (let off = 0; off + FRAME_LEN <= sysex.length; off += FRAME_LEN) {
        if (!isJunoSinglePatch(sysex.slice(off, off + FRAME_LEN))) {
          ok = false;
          break;
        }
      }
      if (ok) return true;
    }
    const msgs = splitSysexMessages(sysex);
    if (msgs.length === 0) return false;
    return msgs.every((m) => isJunoSinglePatch(m) || isJunoBulkDump(m));
  },
  buildPatchSysEx(rawData, _slot, channel) {
    const data = rawData.slice(0, PATCH_DATA_SIZE2);
    const padded = new Uint8Array(PATCH_DATA_SIZE2);
    padded.set(data);
    return new Uint8Array([240, 65, CMD_PATCH_DUMP, channel & 15, ...padded, 247]);
  },
  parsePatchSysEx(sysex) {
    if (!isJunoSinglePatch(sysex)) return null;
    return { rawData: new Uint8Array(sysex.slice(4, 4 + PATCH_DATA_SIZE2)), slot: 0 };
  },
  buildDumpRequest(_slot, channel) {
    return new Uint8Array([240, 65, channel & 15, 62, 17, 0, 247]);
  },
  parseDumpResponse(sysex) {
    const msgs = splitSysexMessages(sysex);
    const results = [];
    for (const msg of msgs) {
      if (isJunoSinglePatch(msg)) {
        results.push({ rawData: new Uint8Array(msg.slice(4, 4 + PATCH_DATA_SIZE2)), slot: results.length });
      } else if (isJunoBulkDump(msg)) {
        const patchData = msg.slice(5, msg.length - 2);
        const count = Math.floor(patchData.length / PATCH_DATA_SIZE2);
        for (let i = 0; i < count; i++) {
          const s = i * PATCH_DATA_SIZE2;
          results.push({ rawData: new Uint8Array(patchData.slice(s, s + PATCH_DATA_SIZE2)), slot: i });
        }
      }
    }
    return results;
  },
  parseFile(data, _filename) {
    let parsed = splitSysexMessages(data).flatMap((msg) => {
      if (isJunoSinglePatch(msg)) {
        return [{ rawData: msg.slice(4, 4 + PATCH_DATA_SIZE2), slot: 0 }];
      }
      if (isJunoBulkDump(msg)) {
        const patchData = msg.slice(5, msg.length - 2);
        const count = Math.floor(patchData.length / PATCH_DATA_SIZE2);
        const out = [];
        for (let i = 0; i < count; i++) {
          const s = i * PATCH_DATA_SIZE2;
          out.push({ rawData: new Uint8Array(patchData.slice(s, s + PATCH_DATA_SIZE2)), slot: i });
        }
        return out;
      }
      return [];
    });
    const FRAME_LEN = 4 + PATCH_DATA_SIZE2 + 1;
    if (data.length >= FRAME_LEN && data.length % FRAME_LEN === 0) {
      const frames = [];
      let ok = true;
      for (let off = 0; off + FRAME_LEN <= data.length; off += FRAME_LEN) {
        const frame = data.slice(off, off + FRAME_LEN);
        if (!isJunoSinglePatch(frame)) {
          ok = false;
          break;
        }
        frames.push({ rawData: frame.slice(4, 4 + PATCH_DATA_SIZE2), slot: frames.length });
      }
      if (ok && frames.length > parsed.length) parsed = frames;
    }
    if (parsed.length === 0) return null;
    const patches = parsed.map((p, i) => ({
      name: this.extractPatchName?.(p.rawData) || this.getProgramAddress(i),
      category: this.defaultCategory,
      author: "Unknown",
      tags: [],
      notes: "",
      originAddress: this.getProgramAddress(i),
      rawData: new Uint8Array(p.rawData),
      isFavorite: false,
      creationDate: (/* @__PURE__ */ new Date()).toISOString()
    }));
    return {
      modelId: this.modelId,
      bankName: `Roland ${this.displayName}`,
      patches,
      warnings: []
    };
  },
  serializeFile(patches, options) {
    if (options.format === "bank" && patches.length > 0) {
      const payload = new Uint8Array(patches.length * PATCH_DATA_SIZE2);
      patches.forEach((p, i) => payload.set(p.rawData.slice(0, PATCH_DATA_SIZE2), i * PATCH_DATA_SIZE2));
      const checksum = bulkChecksum(payload);
      return new Uint8Array([240, 65, CMD_PATCH_DUMP, 2, CMD_BULK_FUNC, ...payload, checksum, 247]);
    }
    const msgs = patches.map((p) => this.buildPatchSysEx?.(p.rawData, p.slot, options.midiChannel) ?? new Uint8Array());
    if (msgs.length === 1) return msgs[0];
    const total = msgs.reduce((n, m) => n + m.length, 0);
    const out = new Uint8Array(total);
    let off = 0;
    for (const m of msgs) {
      out.set(m, off);
      off += m.length;
    }
    return out;
  },
  detectHardware(ports) {
    const port = ports.find((p) => /juno/i.test(p.name || ""));
    return port ? { name: port.name || "Roland Juno", inputId: port.id || "", outputId: port.id || "", manufacturer: "Roland", modelId: this.modelId } : null;
  },
  legacySysEx: {
    modelIdByte: 62,
    buildDumpRequest: (ch) => new Uint8Array([240, 65, ch & 15, 62, 17, 0, 247]),
    validateSysEx: (bytes) => bytes.length >= 6 && bytes[0] === 240 && bytes[1] === 65 && bytes[2] === 48
  }
};
var rolandJuno60Contract = {
  ...rolandJuno106Contract,
  modelId: "roland-juno60",
  displayName: "Roland Juno-60",
  thumbnail: "roland-juno-60.webp",
  compatibleModels: ["roland-juno106", "roland-juno6", "roland-hs60"],
  legacySysEx: {
    ...rolandJuno106Contract.legacySysEx,
    modelIdByte: 61
  }
};
var rolandJuno6Contract = {
  ...rolandJuno106Contract,
  modelId: "roland-juno6",
  displayName: "Roland Juno-6",
  thumbnail: "roland-juno-6.webp",
  compatibleModels: ["roland-juno106", "roland-juno60", "roland-hs60"],
  legacySysEx: {
    ...rolandJuno106Contract.legacySysEx,
    modelIdByte: 60
  }
};
var rolandHs60Contract = {
  ...rolandJuno106Contract,
  modelId: "roland-hs60",
  displayName: "Roland HS-60",
  thumbnail: "roland-hs60.webp",
  compatibleModels: ["roland-juno106", "roland-juno60", "roland-juno6"],
  legacySysEx: {
    ...rolandJuno106Contract.legacySysEx,
    modelIdByte: 62
  }
};
var allRolandJunoContracts = [
  rolandJuno106Contract,
  rolandJuno60Contract,
  rolandJuno6Contract,
  rolandHs60Contract
];
allRolandJunoContracts.forEach((c) => {
  const result = validateModelContract(c);
  if (!result.valid) {
    console.error(`\u274C ${c.modelId} validation failed:`, result.errors);
  }
});

// ../ABDShared/Code/BankManager/Contracts/Models/korg-ms2000.ts
var BANK_CAPACITY3 = 128;
var BANKS_COUNT3 = 8;
var PROGRAMS_PER_BANK3 = 16;
var KORG_FAMILY_MODEL_ID = 88;
var KORG_MICROKORG_ALIAS_MODEL_ID = 113;
var PATCH_DATA_SIZE3 = 254;
var PATCH_NAME_MAX_LENGTH3 = 12;
var CATEGORIES3 = ["Bass", "Lead", "Pad", "Motion", "Arp", "Split", "Bell", "Other"];
var DEFAULT_CATEGORY3 = "Other";
var SYSEX_MANUFACTURER_ID3 = [66];
var FORMAT_VERSION3 = 1;
var BANK_LETTERS = "ABCDEFGH";
var CMD_DUMP2 = 64;
var CMD_ALL_DUMP = 76;
var CMD_REQUEST2 = 16;
var CMD_ALL_REQUEST = 14;
var CMD_WRITE_REQUEST = 17;
var CMD_PARAM = 65;
var CMD_MODE_CHANGE = 78;
var CMD_ACK = 35;
var CMD_NACK = 36;
function getBankLetter3(index) {
  return BANK_LETTERS[Math.floor(index / 16)];
}
function getProgramNumber3(index) {
  return index % 16 + 1;
}
var KORG_CHANNEL_BYTE_BASE = 48;
var KORG_CHANNEL_ZERO_BASED = true;
function korgChannelByte(channel) {
  const clamped = Math.max(1, Math.min(16, Number(channel) || 1));
  const value = KORG_CHANNEL_ZERO_BASED ? clamped - 1 : clamped;
  return KORG_CHANNEL_BYTE_BASE | value & 15;
}
function buildKorgMs2000ParamChange(paramId, value, channel = 1, modelIdByte = 88) {
  const p14 = paramId & 16383;
  const v14 = value & 16383;
  return new Uint8Array([
    240,
    66,
    korgChannelByte(channel),
    modelIdByte & 127,
    CMD_PARAM,
    p14 & 127,
    p14 >> 7 & 127,
    v14 & 127,
    v14 >> 7 & 127,
    247
  ]);
}
function parseKorgMs2000ParamChange(sysex) {
  if (sysex.length !== 10 || sysex[0] !== 240 || sysex[1] !== 66 || sysex[9] !== 247) return null;
  if ((sysex[2] & 240) !== 48 || sysex[4] !== CMD_PARAM) return null;
  const channel = (sysex[2] & 15) + (KORG_CHANNEL_ZERO_BASED ? 1 : 0);
  const paramId = sysex[5] & 127 | (sysex[6] & 127) << 7;
  let value = sysex[7] & 127 | (sysex[8] & 127) << 7;
  if ((value & 8192) !== 0) value -= 16384;
  return { channel, modelIdByte: sysex[3], paramId, value };
}
function buildKorgMs2000ProgramWriteRequest(slot, channel = 1, modelIdByte = 88) {
  const prog = Math.max(0, Math.min(127, slot | 0));
  return new Uint8Array([
    240,
    66,
    korgChannelByte(channel),
    modelIdByte & 127,
    CMD_WRITE_REQUEST,
    0,
    prog & 127,
    247
  ]);
}
function buildKorgMs2000ModeChange(mode, channel = 1, modelIdByte = 88) {
  return new Uint8Array([
    240,
    66,
    korgChannelByte(channel),
    modelIdByte & 127,
    CMD_MODE_CHANGE,
    mode & 127,
    0,
    247
  ]);
}
function isKorgSysEx(msg, modelIdByte) {
  if (msg.length < 5 || msg[0] !== 240 || msg[1] !== 66) return false;
  const isMatch = Array.isArray(modelIdByte) ? modelIdByte.includes(msg[3]) : msg[3] === modelIdByte;
  return isMatch && (msg[4] === CMD_DUMP2 || msg[4] === CMD_ALL_DUMP);
}
function buildKorgBankDumpFrame(programs, channel = 1, slotCount = BANK_CAPACITY3) {
  const capacity = Math.max(0, Math.floor(Number(slotCount) || BANK_CAPACITY3));
  const stream = new Uint8Array(capacity * PATCH_DATA_SIZE3);
  const entries = Array.isArray(programs) ? programs : [];
  for (let index = 0; index < entries.length; index++) {
    const entry = entries[index];
    const raw = entry.rawData instanceof Uint8Array ? entry.rawData : new Uint8Array(entry.rawData ?? []);
    const slot = Number.isInteger(entry.slot) ? entry.slot : index;
    if (slot < 0 || slot >= capacity) continue;
    stream.set(raw.slice(0, PATCH_DATA_SIZE3), slot * PATCH_DATA_SIZE3);
  }
  const packed = pack8to7NoPad(stream);
  return new Uint8Array([
    240,
    66,
    korgChannelByte(channel),
    KORG_FAMILY_MODEL_ID,
    CMD_ALL_DUMP,
    ...packed,
    247
  ]);
}
var korgMs2000Contract = {
  modelId: "korg-ms2000",
  displayName: "Korg MS2000",
  manufacturer: "Korg",
  icon: "korg-logo.svg",
  thumbnail: "korg-ms2000.webp",
  bankCapacity: BANK_CAPACITY3,
  banksCount: BANKS_COUNT3,
  programsPerBank: PROGRAMS_PER_BANK3,
  getProgramAddress(globalIndex) {
    return `${getBankLetter3(globalIndex)}.${String(getProgramNumber3(globalIndex)).padStart(2, "0")}`;
  },
  parseProgramAddress(address) {
    const match = address.match(/^([A-H])\.(\d{2})$/i);
    if (!match) return null;
    const bank = match[1].toUpperCase();
    const prog = parseInt(match[2], 10);
    const bankIdx = BANK_LETTERS.indexOf(bank);
    if (bankIdx === -1 || prog < 1 || prog > 16) return null;
    return bankIdx * 16 + (prog - 1);
  },
  patchDataSize: PATCH_DATA_SIZE3,
  patchNameMaxLength: PATCH_NAME_MAX_LENGTH3,
  extractPatchName(data) {
    const nameOffset = 0;
    if (data.length < nameOffset + PATCH_NAME_MAX_LENGTH3) return "";
    const nameBytes = data.slice(nameOffset, nameOffset + PATCH_NAME_MAX_LENGTH3);
    return new TextDecoder().decode(nameBytes).replace(/\0/g, "").trim();
  },
  categories: CATEGORIES3,
  defaultCategory: DEFAULT_CATEGORY3,
  compatibleModels: ["korg-microkorg"],
  sysexManufacturerId: SYSEX_MANUFACTURER_ID3,
  formatVersion: FORMAT_VERSION3,
  sysexModelId: { offset: 3, values: [88] },
  midiDetection: { portPattern: /ms.?2000/i, displayName: "Korg MS2000" },
  midi: {
    defaultChannel: 1,
    defaultDeviceId: 88
  },
  parameterSchemaKey: "korg_ms2000_parameter_spec",
  supportsEditBuffer: false,
  interMessageDelayMs: 50,
  dumpTimeoutMs: 3e3,
  computeChecksum() {
    return 0;
  },
  // Korg uses 7-to-8 packing, no separate checksum
  verifyChecksum(sysex) {
    const validModelIds = this.modelId === "korg-microkorg" ? [KORG_MICROKORG_ALIAS_MODEL_ID, KORG_FAMILY_MODEL_ID] : [KORG_FAMILY_MODEL_ID];
    if (sysex.length < 6) return false;
    if (sysex[0] !== 240 || sysex[1] !== 66 || !validModelIds.includes(sysex[3])) return false;
    if (sysex[sysex.length - 1] !== 247) return false;
    const packed = sysex.slice(5, sysex.length - 1);
    if (packed.length === 0) return false;
    const rem = packed.length % 8;
    const decoded = Math.floor(packed.length / 8) * 7 + (rem > 0 ? rem - 1 : 0);
    if (decoded < this.patchDataSize) return false;
    return true;
  },
  buildPatchSysEx(rawData, slot, channel) {
    const size = this.patchDataSize;
    const data = rawData.slice(0, size);
    const padded = new Uint8Array(size);
    padded.set(data);
    const packed = pack8to7NoPad(padded);
    return new Uint8Array([240, 66, korgChannelByte(channel), KORG_FAMILY_MODEL_ID, CMD_DUMP2, ...packed, 247]);
  },
  buildBankSysEx(patches, channel) {
    return buildKorgBankDumpFrame(patches, channel, this.bankCapacity);
  },
  parsePatchSysEx(sysex) {
    const validModelIds = this.modelId === "korg-microkorg" ? [KORG_MICROKORG_ALIAS_MODEL_ID, KORG_FAMILY_MODEL_ID] : [KORG_FAMILY_MODEL_ID];
    if (!isKorgSysEx(sysex, validModelIds)) return null;
    if (sysex[sysex.length - 1] !== 247) return null;
    const packed = sysex.slice(5, sysex.length - 1);
    const unpacked = unpack7to8Tolerant(packed);
    const rawData = unpacked.slice(0, this.patchDataSize);
    const slot = 0;
    return { rawData: new Uint8Array(rawData), slot };
  },
  buildDumpRequest(slot, channel) {
    const cmd = slot === "all" ? CMD_ALL_REQUEST : CMD_REQUEST2;
    return new Uint8Array([240, 66, korgChannelByte(channel), KORG_FAMILY_MODEL_ID, cmd, 247]);
  },
  parseDumpResponse(sysex) {
    const validModelIds = this.modelId === "korg-microkorg" ? [KORG_MICROKORG_ALIAS_MODEL_ID, KORG_FAMILY_MODEL_ID] : [KORG_FAMILY_MODEL_ID];
    const msgs = splitSysexMessages(sysex).filter((m) => isKorgSysEx(m, validModelIds));
    const results = [];
    for (const msg of msgs) {
      if (msg[4] === CMD_ALL_DUMP) {
        const unpacked = unpack7to8Tolerant(msg.slice(5, msg.length - 1));
        const size = this.patchDataSize;
        for (let off = 0; off + size <= unpacked.length; off += size)
          results.push({ rawData: new Uint8Array(unpacked.slice(off, off + size)), slot: results.length });
        continue;
      }
      const parsed = korgMs2000Contract.parsePatchSysEx?.call(this, msg);
      if (parsed) results.push(parsed);
    }
    return results;
  },
  /**
   * Acuse del equipo: `F0 42 3n [modelId] 23 F7` (guardado) / `... 24 F7` (error). 6 B y
   * sin payload, así que no se confunde con un dump (`0x40`, 297 B).
   *
   * Ojo: no se reutiliza `isKorgSysEx`, que exige un comando de dump (`0x40`/`0x4C`)
   * en el byte 4 y por eso descarta precisamente estos acuses.
   */
  parseAcknowledgement(sysex) {
    const validModelIds = this.modelId === "korg-microkorg" ? [KORG_MICROKORG_ALIAS_MODEL_ID, KORG_FAMILY_MODEL_ID] : [KORG_FAMILY_MODEL_ID];
    if (sysex.length !== 6) return null;
    if (sysex[0] !== 240 || sysex[1] !== 66) return null;
    if ((sysex[2] & 240) !== 48) return null;
    if (!validModelIds.includes(sysex[3]) || sysex[5] !== 247) return null;
    if (sysex[4] === CMD_ACK) return { ok: true };
    if (sysex[4] === CMD_NACK) return { ok: false };
    return null;
  },
  parseFile(data, _filename) {
    const validModelIds = this.modelId === "korg-microkorg" ? [KORG_MICROKORG_ALIAS_MODEL_ID, KORG_FAMILY_MODEL_ID] : [KORG_FAMILY_MODEL_ID];
    const parsed = splitSysexMessages(data).filter((m) => isKorgSysEx(m, validModelIds)).flatMap((m) => this.parseDumpResponse?.(m) ?? []);
    if (parsed.length === 0) return null;
    const patches = parsed.map((p) => ({
      name: this.extractPatchName?.(p.rawData) || this.getProgramAddress(p.slot),
      category: this.defaultCategory,
      author: "Unknown",
      tags: [],
      notes: "",
      originAddress: this.getProgramAddress(p.slot),
      rawData: new Uint8Array(p.rawData),
      isFavorite: false,
      creationDate: (/* @__PURE__ */ new Date()).toISOString()
    }));
    return {
      modelId: this.modelId,
      bankName: `Korg ${this.displayName}`,
      patches,
      warnings: []
    };
  },
  serializeFile(patches, options) {
    if (options.format === "bank") {
      return this.buildBankSysEx?.(patches, options.midiChannel) ?? new Uint8Array();
    }
    const msgs = patches.map((p) => this.buildPatchSysEx?.(p.rawData, p.slot, options.midiChannel) ?? new Uint8Array());
    if (msgs.length === 1) return msgs[0];
    const total = msgs.reduce((n, m) => n + m.length, 0);
    const out = new Uint8Array(total);
    let off = 0;
    for (const m of msgs) {
      out.set(m, off);
      off += m.length;
    }
    return out;
  },
  detectHardware(ports) {
    const port = ports.find((p) => /ms.?2000|microkorg/i.test(p.name || ""));
    return port ? { name: port.name || "Korg MS2000", inputId: port.id || "", outputId: port.id || "", manufacturer: "Korg", modelId: this.modelId } : null;
  },
  // Transporte declarado (ver DOCS/BANK_MANAGER_TRANSPORT_MODEL.md). El MS2000
  // habla el protocolo de arriba; esto es lo que lee el Bank Manager para saber
  // qué verbos existen sin mirar si hay función.
  //
  // Sin `audition`: el contrato declara `supportsEditBuffer: false`, es decir, el
  // MS2000 no tiene volcado de buffer de edición. Inventarlo aquí haría que la UI
  // ofreciera algo que el equipo no sabe hacer.
  transport: {
    hardware: { read: true, write: true, bulk: true, dumpRequest: true }
  },
  legacySysEx: {
    modelIdByte: KORG_FAMILY_MODEL_ID,
    buildDumpRequest: (ch) => new Uint8Array([240, 66, korgChannelByte(ch), KORG_FAMILY_MODEL_ID, CMD_REQUEST2, 247]),
    validateSysEx: (bytes) => bytes.length >= 5 && bytes[0] === 240 && bytes[1] === 66 && bytes[3] === KORG_FAMILY_MODEL_ID
  }
};
var korgMicrokorgContract = {
  ...korgMs2000Contract,
  modelId: "korg-microkorg",
  displayName: "Korg microKORG",
  thumbnail: "korg-microkorg.webp",
  compatibleModels: ["korg-ms2000", "abd-sm002"],
  sysexModelId: { offset: 3, values: [KORG_MICROKORG_ALIAS_MODEL_ID, KORG_FAMILY_MODEL_ID] },
  midiDetection: { portPattern: /microkorg/i, displayName: "Korg microKORG" },
  midi: {
    defaultChannel: 1,
    defaultDeviceId: KORG_FAMILY_MODEL_ID
  },
  legacySysEx: {
    modelIdByte: KORG_FAMILY_MODEL_ID,
    buildDumpRequest: (ch) => new Uint8Array([240, 66, korgChannelByte(ch), KORG_FAMILY_MODEL_ID, CMD_REQUEST2, 247]),
    validateSysEx: (bytes) => bytes.length >= 5 && bytes[0] === 240 && bytes[1] === 66 && (bytes[3] === KORG_MICROKORG_ALIAS_MODEL_ID || bytes[3] === KORG_FAMILY_MODEL_ID)
  }
};
var ABD_MANUFACTURER_ID = [125];
var ABD_MODEL_ID = 10;
var ABD_CMD_DUMP = 64;
var ABD_CMD_ALL_DUMP = 76;
var ABD_CMD_ACK = 35;
var ABD_CMD_NACK = 36;
var ABD_PATCH_DATA_SIZE = 384;
var ABD_PATCH_DATA_SIZE_V1 = 128;
function isAbdSysEx(msg) {
  return msg.length >= 5 && msg[0] === 240 && msg[1] === 125 && msg[2] === ABD_MODEL_ID && msg[msg.length - 1] === 247 && (msg[3] === ABD_CMD_DUMP || msg[3] === ABD_CMD_ALL_DUMP);
}
function isAbdProgramDump(msg) {
  return msg.length >= 5 && msg[0] === 240 && msg[1] === 125 && msg[2] === ABD_MODEL_ID && msg[3] === ABD_CMD_DUMP && msg[msg.length - 1] === 247;
}
var korgAbdSm002Contract = {
  modelId: "abd-sm002",
  displayName: "ABD MS2000 (SM002)",
  manufacturer: "ABDSynths",
  icon: "korg-logo.svg",
  thumbnail: "korg-ms2000.webp",
  bankCapacity: BANK_CAPACITY3,
  banksCount: BANKS_COUNT3,
  programsPerBank: PROGRAMS_PER_BANK3,
  getProgramAddress: korgMs2000Contract.getProgramAddress,
  parseProgramAddress: korgMs2000Contract.parseProgramAddress,
  patchDataSize: ABD_PATCH_DATA_SIZE,
  patchNameMaxLength: PATCH_NAME_MAX_LENGTH3,
  extractPatchName(data) {
    const nameOffset = 0;
    if (data.length < nameOffset + PATCH_NAME_MAX_LENGTH3) return "";
    const nameBytes = data.slice(nameOffset, nameOffset + PATCH_NAME_MAX_LENGTH3);
    return new TextDecoder().decode(nameBytes).replace(/\0/g, "").trim();
  },
  categories: CATEGORIES3,
  defaultCategory: DEFAULT_CATEGORY3,
  compatibleModels: ["korg-ms2000", "korg-microkorg"],
  sysexManufacturerId: ABD_MANUFACTURER_ID,
  sysexModelId: { offset: 2, values: [ABD_MODEL_ID] },
  formatVersion: FORMAT_VERSION3,
  isSoftsynth: true,
  midi: {
    defaultChannel: 1,
    defaultDeviceId: ABD_MODEL_ID
  },
  supportsEditBuffer: false,
  interMessageDelayMs: 50,
  dumpTimeoutMs: 3e3,
  computeChecksum() {
    return 0;
  },
  verifyChecksum(sysex) {
    if (!isAbdSysEx(sysex)) return false;
    const packed = sysex.slice(4, sysex.length - 1);
    if (packed.length === 0) return false;
    const rem = packed.length % 8;
    const decoded = Math.floor(packed.length / 8) * 7 + (rem > 0 ? rem - 1 : 0);
    if (decoded < ABD_PATCH_DATA_SIZE_V1) return false;
    return decoded === ABD_PATCH_DATA_SIZE || decoded === ABD_PATCH_DATA_SIZE_V1 || decoded % ABD_PATCH_DATA_SIZE === 0 || decoded % ABD_PATCH_DATA_SIZE_V1 === 0;
  },
  buildPatchSysEx(rawData, _slot, _channel) {
    const size = ABD_PATCH_DATA_SIZE;
    const data = rawData.slice(0, size);
    const padded = new Uint8Array(size);
    padded.set(data);
    const packed = pack7to8NoPad(padded);
    return new Uint8Array([240, 125, ABD_MODEL_ID, ABD_CMD_DUMP, ...packed, 247]);
  },
  parsePatchSysEx(sysex) {
    if (!isAbdProgramDump(sysex)) return null;
    const packed = sysex.slice(4, sysex.length - 1);
    const unpacked = unpack7to8NoPad(packed);
    if (unpacked.length === ABD_PATCH_DATA_SIZE_V1) {
      const padded = new Uint8Array(ABD_PATCH_DATA_SIZE);
      padded.set(unpacked);
      return { rawData: padded, slot: 0 };
    }
    if (unpacked.length < ABD_PATCH_DATA_SIZE) return null;
    const rawData = unpacked.slice(0, ABD_PATCH_DATA_SIZE);
    return { rawData: new Uint8Array(rawData), slot: 0 };
  },
  buildDumpRequest(_slot, _channel) {
    const cmd = _slot === "all" ? ABD_CMD_ALL_DUMP : ABD_CMD_DUMP;
    return new Uint8Array([240, 125, ABD_MODEL_ID, cmd, 247]);
  },
  parseDumpResponse(sysex) {
    const msgs = splitSysexMessages(sysex).filter((m) => isAbdSysEx(m));
    const results = [];
    for (const msg of msgs) {
      const packed = msg.slice(4, msg.length - 1);
      const unpacked = unpack7to8NoPad(packed);
      if (unpacked.length === 0) continue;
      let blockSize = ABD_PATCH_DATA_SIZE;
      if (unpacked.length % ABD_PATCH_DATA_SIZE !== 0 && unpacked.length % ABD_PATCH_DATA_SIZE_V1 === 0) {
        blockSize = ABD_PATCH_DATA_SIZE_V1;
      } else if (unpacked.length < ABD_PATCH_DATA_SIZE && unpacked.length === ABD_PATCH_DATA_SIZE_V1) {
        blockSize = ABD_PATCH_DATA_SIZE_V1;
      } else if (unpacked.length % ABD_PATCH_DATA_SIZE !== 0) {
        continue;
      }
      const count = Math.floor(unpacked.length / blockSize);
      for (let i = 0; i < count; i++) {
        const chunk = unpacked.slice(i * blockSize, (i + 1) * blockSize);
        let raw;
        if (blockSize === ABD_PATCH_DATA_SIZE_V1) {
          raw = new Uint8Array(ABD_PATCH_DATA_SIZE);
          raw.set(chunk);
        } else {
          raw = new Uint8Array(chunk);
        }
        results.push({ rawData: raw, slot: i });
      }
    }
    return results;
  },
  /**
   * Acuse del **software** (ABDMSynths): `F0 7D 0A 23 F7` guardado / `... 24 F7`
   * error. Es el mismo par de códigos que el MS2000 real, con la cabecera de la
   * casa: así el Banco puede tratar al plugin como si fuera un equipo.
   */
  parseAcknowledgement(sysex) {
    if (sysex.length !== 5) return null;
    if (sysex[0] !== 240 || sysex[1] !== 125 || sysex[2] !== ABD_MODEL_ID || sysex[4] !== 247) return null;
    if (sysex[3] === ABD_CMD_ACK) return { ok: true };
    if (sysex[3] === ABD_CMD_NACK) return { ok: false };
    return null;
  },
  parseFile(data, _filename) {
    const msgs = splitSysexMessages(data).filter((m) => isAbdSysEx(m));
    if (msgs.length === 0) return null;
    const all = [];
    for (const msg of msgs) {
      const bulk = this.parseDumpResponse?.call(this, msg);
      if (bulk && bulk.length > 0) {
        const base = all.length;
        for (let i = 0; i < bulk.length; i++) all.push({ rawData: bulk[i].rawData, slot: base + i });
      } else {
        const single = this.parsePatchSysEx?.(msg);
        if (single) all.push({ rawData: single.rawData, slot: all.length });
      }
    }
    if (all.length === 0) return null;
    const patches = all.map((p, idx) => ({
      name: this.extractPatchName?.(p.rawData) || this.getProgramAddress(idx),
      category: this.defaultCategory,
      author: "Unknown",
      tags: [],
      notes: "",
      originAddress: this.getProgramAddress(idx),
      rawData: new Uint8Array(p.rawData),
      isFavorite: false,
      creationDate: (/* @__PURE__ */ new Date()).toISOString()
    }));
    return {
      modelId: this.modelId,
      bankName: `ABDSynths ${this.displayName}`,
      patches,
      warnings: []
    };
  },
  serializeFile(patches, options) {
    const msgs = patches.map((p) => this.buildPatchSysEx?.(p.rawData, p.slot, options.midiChannel) ?? new Uint8Array());
    if (msgs.length === 1) return msgs[0];
    const total = msgs.reduce((n, m) => n + m.length, 0);
    const out = new Uint8Array(total);
    let off = 0;
    for (const m of msgs) {
      out.set(m, off);
      off += m.length;
    }
    return out;
  },
  detectHardware() {
    return null;
  },
  // Transporte: híbrido — el hardware real por SysEx Korg (vía korg-ms2000) y
  // los presets propios del plugin por el bridge (sistema native, 384 B opacos).
  // `hardware` aquí no se usa para importar 0x7D (ya lo hace este contrato),
  // sino para documentar que el host físico sigue siendo accesible.
  transport: {
    hardware: { read: true, write: true, bulk: true, dumpRequest: true },
    software: {
      systems: ["native"],
      read: true,
      write: true,
      audition: true,
      capture: true
    }
  },
  legacySysEx: {
    modelIdByte: ABD_MODEL_ID,
    buildDumpRequest: () => new Uint8Array([240, 125, ABD_MODEL_ID, ABD_CMD_DUMP, 247]),
    validateSysEx: (bytes) => bytes.length >= 5 && bytes[0] === 240 && bytes[1] === 125 && bytes[2] === ABD_MODEL_ID
  }
};
var allKorgContracts = [
  korgMs2000Contract,
  korgMicrokorgContract,
  korgAbdSm002Contract
];
allKorgContracts.forEach((c) => {
  const result = validateModelContract(c);
  if (!result.valid) {
    console.error(`\u274C ${c.modelId} validation failed:`, result.errors);
  }
});

// ../ABDShared/Code/BankManager/Contracts/Models/korg-prophecy.ts
var PROPHECY_BANK_CAPACITY = 128;
var PROPHECY_BANKS_COUNT = 2;
var PROPHECY_PROGRAMS_PER_BANK = 64;
var PROPHECY_RAW_PATCH_SIZE = 535;
var PROPHECY_NAME_MAX_LENGTH = 16;
var PROPHECY_CMD_SINGLE = 64;
var PROPHECY_CMD_BANK = 76;
var PROPHECY_CMD_REQ = 16;
var PROPHECY_CMD_ALLREQ = 14;
var PROPHECY_BANK_A = 16;
var PROPHECY_BANK_B = 17;
var PROPHECY_SINGLE_ADDR = [1, 0];
var CATEGORIES4 = ["Solo", "Bass", "Lead", "Brass", "Reed", "Strings", "Bell", "Other"];
var DEFAULT_CATEGORY4 = "Other";
var SYSEX_MANUFACTURER_ID4 = [66];
var FORMAT_VERSION4 = 1;
function isProphecySysEx(msg) {
  return msg.length >= 6 && msg[0] === 240 && msg[1] === 66 && msg[3] === 65 && (msg[4] === PROPHECY_CMD_SINGLE || msg[4] === PROPHECY_CMD_BANK);
}
function getBankFromSlot(slot) {
  return slot < 64 ? 0 : 1;
}
function getBankAddrByte(bank) {
  return bank === 0 ? PROPHECY_BANK_A : PROPHECY_BANK_B;
}
function unpackProphecyStream(packed) {
  return unpackProphecy8to7(packed);
}
function extractPatchNameFromRaw(raw) {
  const nameBytes = raw.slice(0, PROPHECY_NAME_MAX_LENGTH);
  return new TextDecoder().decode(nameBytes).replace(/[\0\s]+$/, "");
}
var korgProphecyContract = {
  modelId: "korg-prophecy",
  displayName: "Korg Prophecy",
  manufacturer: "Korg",
  icon: "korg-logo.svg",
  thumbnail: "korg-prophecy.webp",
  bankCapacity: PROPHECY_BANK_CAPACITY,
  banksCount: PROPHECY_BANKS_COUNT,
  programsPerBank: PROPHECY_PROGRAMS_PER_BANK,
  getProgramAddress(globalIndex) {
    if (globalIndex < 0 || globalIndex >= PROPHECY_BANK_CAPACITY) return "";
    const bank = globalIndex < 64 ? "A" : "B";
    const num = globalIndex % 64 + 1;
    return `${bank}${String(num).padStart(2, "0")}`;
  },
  parseProgramAddress(address) {
    const match = address.match(/^([AB])(\d{1,2})$/i);
    if (!match) return null;
    const bank = match[1].toUpperCase();
    const num = parseInt(match[2], 10);
    if (num < 1 || num > 64) return null;
    return (bank === "A" ? 0 : 64) + (num - 1);
  },
  patchDataSize: PROPHECY_RAW_PATCH_SIZE,
  patchNameMaxLength: PROPHECY_NAME_MAX_LENGTH,
  extractPatchName(data) {
    return extractPatchNameFromRaw(data);
  },
  categories: CATEGORIES4,
  defaultCategory: DEFAULT_CATEGORY4,
  compatibleModels: [],
  sysexManufacturerId: SYSEX_MANUFACTURER_ID4,
  formatVersion: FORMAT_VERSION4,
  sysexModelId: { offset: 3, values: [65] },
  midiDetection: { portPattern: /prophecy|proph/i, displayName: "Korg Prophecy" },
  midi: {
    defaultChannel: 1,
    defaultDeviceId: 65
  },
  parameterSchemaKey: "korg_prophet_parameter_spec",
  supportsEditBuffer: false,
  interMessageDelayMs: 50,
  dumpTimeoutMs: 5e3,
  computeChecksum() {
    return 0;
  },
  verifyChecksum(sysex) {
    if (sysex.length < 8) return false;
    if (sysex[0] !== 240 || sysex[1] !== 66 || sysex[3] !== 65) return false;
    if (sysex[sysex.length - 1] !== 247) return false;
    if (sysex[4] !== PROPHECY_CMD_SINGLE && sysex[4] !== PROPHECY_CMD_BANK) return false;
    const bodyStart = sysex[4] === PROPHECY_CMD_SINGLE ? 7 : 9;
    const body = sysex.slice(bodyStart, sysex.length - 1);
    if (sysex[4] === PROPHECY_CMD_SINGLE) {
      if (body.length !== 611 && body.length !== 612) return false;
    } else {
      if (body.length !== 39131) return false;
    }
    return body.length % 8 === 3;
  },
  buildPatchSysEx(rawData, _slot, channel) {
    const size = this.patchDataSize;
    const data = rawData.slice(0, size);
    const padded = new Uint8Array(size);
    padded.set(data);
    const packed = packProphecy7to8(padded);
    const hdr = [240, 66, korgChannelByte(channel), 65, PROPHECY_CMD_SINGLE, ...PROPHECY_SINGLE_ADDR];
    return new Uint8Array([...hdr, ...packed, 247]);
  },
  parsePatchSysEx(sysex) {
    if (!isProphecySysEx(sysex)) return null;
    if (sysex[4] !== PROPHECY_CMD_SINGLE) return null;
    if (sysex[sysex.length - 1] !== 247) return null;
    const body = sysex.slice(7, sysex.length - 1);
    const raw = unpackProphecyStream(body);
    const patch = raw.slice(0, PROPHECY_RAW_PATCH_SIZE);
    return { rawData: new Uint8Array(patch), slot: 0 };
  },
  buildBulkSysEx(patches, channel) {
    const byBank = /* @__PURE__ */ new Map();
    for (const p of patches) {
      const b = getBankFromSlot(p.slot);
      if (!byBank.has(b)) byBank.set(b, []);
      byBank.get(b).push(p.rawData.slice(0, PROPHECY_RAW_PATCH_SIZE));
    }
    const messages = [];
    for (const [bank, list] of byBank) {
      const concat = new Uint8Array(list.reduce((sum, p) => sum + p.length, 0));
      let off = 0;
      for (const p of list) {
        concat.set(p, off);
        off += p.length;
      }
      const packed = packProphecy7to8(concat);
      const hdr = [240, 66, korgChannelByte(channel), 65, PROPHECY_CMD_BANK, getBankAddrByte(bank), 0, 0, 0];
      messages.push(new Uint8Array([...hdr, ...packed, 247]));
    }
    if (messages.length === 1) return messages[0];
    const total = messages.reduce((sum, m) => sum + m.length, 0);
    const combined = new Uint8Array(total);
    let o = 0;
    for (const m of messages) {
      combined.set(m, o);
      o += m.length;
    }
    return combined;
  },
  parseDumpResponse(sysex) {
    const results = [];
    for (const msg of splitSysexMessages(sysex).filter(isProphecySysEx)) {
      if (msg[4] === PROPHECY_CMD_SINGLE) {
        const parsed = korgProphecyContract.parsePatchSysEx?.call(this, msg);
        if (parsed) results.push(parsed);
      } else if (msg[4] === PROPHECY_CMD_BANK) {
        const body = msg.slice(9, msg.length - 1);
        const bankAddr = msg[5];
        const baseSlot = bankAddr === PROPHECY_BANK_A ? 0 : 64;
        const raw = unpackProphecyStream(body);
        for (let i = 0; i + PROPHECY_RAW_PATCH_SIZE <= raw.length; i += PROPHECY_RAW_PATCH_SIZE) {
          const patch = raw.slice(i, i + PROPHECY_RAW_PATCH_SIZE);
          results.push({ rawData: new Uint8Array(patch), slot: baseSlot + Math.floor(i / PROPHECY_RAW_PATCH_SIZE) });
        }
      }
    }
    return results;
  },
  parseFile(data, _filename) {
    const parsed = splitSysexMessages(data).filter(isProphecySysEx).flatMap((msg) => {
      if (msg[4] === PROPHECY_CMD_SINGLE) {
        const p = this.parsePatchSysEx?.(msg);
        return p ? [p] : [];
      }
      const body = msg.slice(9, msg.length - 1);
      const bankAddr = msg[5];
      const baseSlot = bankAddr === PROPHECY_BANK_A ? 0 : 64;
      const raw = unpackProphecyStream(body);
      const out = [];
      for (let i = 0; i + PROPHECY_RAW_PATCH_SIZE <= raw.length; i += PROPHECY_RAW_PATCH_SIZE) {
        out.push({ rawData: new Uint8Array(raw.slice(i, i + PROPHECY_RAW_PATCH_SIZE)), slot: baseSlot + Math.floor(i / PROPHECY_RAW_PATCH_SIZE) });
      }
      return out;
    });
    if (parsed.length === 0) return null;
    const patches = parsed.map((p) => ({
      name: this.extractPatchName?.(p.rawData) || this.getProgramAddress(p.slot),
      category: this.defaultCategory,
      author: "Unknown",
      tags: [],
      notes: "",
      originAddress: this.getProgramAddress(p.slot),
      rawData: new Uint8Array(p.rawData),
      isFavorite: false,
      creationDate: (/* @__PURE__ */ new Date()).toISOString()
    }));
    return {
      modelId: this.modelId,
      bankName: `Korg ${this.displayName}`,
      patches,
      warnings: []
    };
  },
  serializeFile(patches, options) {
    return this.buildBulkSysEx(patches, options.midiChannel);
  },
  detectHardware(ports) {
    const port = ports.find((p) => /prophecy|proph/i.test(p.name || ""));
    return port ? { name: port.name || "Korg Prophecy", inputId: port.id || "", outputId: port.id || "", manufacturer: "Korg", modelId: this.modelId } : null;
  },
  buildDumpRequest(slot, channel) {
    const cmd = slot === "all" ? PROPHECY_CMD_ALLREQ : PROPHECY_CMD_REQ;
    return new Uint8Array([240, 66, korgChannelByte(channel), 65, cmd, 247]);
  },
  legacySysEx: {
    modelIdByte: 65,
    buildDumpRequest: (ch) => new Uint8Array([240, 66, korgChannelByte(ch), 65, PROPHECY_CMD_REQ, 247]),
    validateSysEx: (bytes) => bytes.length >= 6 && bytes[0] === 240 && bytes[1] === 66 && bytes[3] === 65
  }
};
var allKorgProphecyContracts = [korgProphecyContract];
allKorgProphecyContracts.forEach((c) => {
  const result = validateModelContract(c);
  if (!result.valid) {
    console.error(`\u274C ${c.modelId} validation failed:`, result.errors);
  }
});

// ../ABDShared/Code/BankManager/Contracts/Models/behringerDm12ProCodec.ts
var ABYSSMIND_PRO_ENVELOPE_FORMAT = "abyssmind-pro-v1";
function normalizeUnpacked242(raw) {
  const out = new Uint8Array(242);
  if (!Array.isArray(raw) && !(raw instanceof Uint8Array)) return out;
  const len = Math.min(242, raw.length);
  for (let i = 0; i < len; i++) {
    out[i] = Number(raw[i]) & 255;
  }
  return out;
}
function encodeAbyssMindProNativePayload(input) {
  const name = typeof input.name === "string" && input.name.trim() ? input.name.trim() : "AbyssMind Patch";
  const unpacked = normalizeUnpacked242(input.unpackedBytes);
  const params = input.params && typeof input.params === "object" ? { ...input.params } : {};
  const payload = {
    format: ABYSSMIND_PRO_ENVELOPE_FORMAT,
    name,
    unpackedBytes: Array.from(unpacked),
    params,
    ...input.meta && typeof input.meta === "object" ? { meta: input.meta } : {}
  };
  return new TextEncoder().encode(JSON.stringify(payload));
}
function decodeAbyssMindProNativePayload(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.length < 3 || bytes[0] !== 123) return null;
  try {
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    if (!parsed || typeof parsed !== "object") return null;
    const hasBytes = Array.isArray(parsed.unpackedBytes);
    const rawParams = parsed.params || parsed.parameterState;
    const hasParams = !!rawParams && typeof rawParams === "object";
    if (!hasBytes && !hasParams) return null;
    const params = {};
    if (rawParams && typeof rawParams === "object") {
      for (const [k, v] of Object.entries(rawParams)) {
        if (typeof v === "number" && Number.isFinite(v)) params[k] = v;
      }
    }
    return {
      name: typeof parsed.name === "string" ? parsed.name : "",
      unpackedBytes: normalizeUnpacked242(parsed.unpackedBytes),
      params,
      ...parsed.meta && typeof parsed.meta === "object" ? { meta: parsed.meta } : {}
    };
  } catch {
    return null;
  }
}
function parseAbyssMindProJsonFile(data, filename, modelId, getProgramAddress) {
  if (!(data instanceof Uint8Array) || data.length < 3) return null;
  try {
    const obj = JSON.parse(new TextDecoder().decode(data));
    if (!obj || typeof obj !== "object") return null;
    const rawEntries = Array.isArray(obj.patches) ? obj.patches : null;
    const isSingle = !rawEntries && (Array.isArray(obj.unpackedBytes) || typeof obj.params === "object" && obj.params !== null);
    if (!rawEntries && !isSingle) return null;
    const list = rawEntries ?? [obj];
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const patches = list.map((entry, idx) => {
      if (!entry || typeof entry !== "object") return null;
      const rec = entry;
      const name = typeof rec.name === "string" && rec.name.trim() ? rec.name.trim() : getProgramAddress(idx);
      const params = rec.params || rec.parameterState || {};
      const meta = rec.meta && typeof rec.meta === "object" ? rec.meta : void 0;
      const unpackedBytes = normalizeUnpacked242(rec.unpackedBytes);
      return {
        name,
        category: typeof meta?.category === "string" && meta.category ? meta.category : "Other",
        author: "AbyssMind Pro",
        tags: [],
        notes: "",
        originAddress: getProgramAddress(idx),
        rawData: encodeAbyssMindProNativePayload({ name, unpackedBytes, params, meta }),
        isFavorite: Boolean(meta?.favorite),
        creationDate: nowIso
      };
    }).filter((p) => p !== null);
    if (patches.length === 0) return null;
    const bankName = typeof obj.bankName === "string" && obj.bankName.trim() ? obj.bankName.trim() : filename.replace(/\.(abyssbank\.json|abyss\.json|json)$/i, "") || "AbyssMind Pro Bank";
    return { modelId, bankName, patches, warnings: [] };
  } catch {
    return null;
  }
}

// ../ABDShared/Code/BankManager/Contracts/Models/behringer-dm12.ts
var DM12_PATCH_DATA_SIZE = 242;
var DM12_PATCH_NAME_MAX_LENGTH = 16;
var MODEL_ID = 32;
var MANUFACTURER_ID = [0, 32, 50];
var DEVICE_ID2 = 0;
var PROTOCOL_VERSION = 7;
var CMD_DUMP3 = 2;
var CMD_REQUEST3 = 1;
var PACKED_SIZE = 278;
var PROGRAMS_PER_BANK4 = 128;
var CATEGORIES5 = ["Bass", "Lead", "Pad", "Strings", "Brass", "FX", "Keys", "Other"];
function isDeepMindMessage(message) {
  return message.length >= 13 && message[0] === 240 && message[1] === MANUFACTURER_ID[0] && message[2] === MANUFACTURER_ID[1] && message[3] === MANUFACTURER_ID[2] && message[4] === MODEL_ID && message[6] === CMD_DUMP3 && message[message.length - 1] === 247;
}
var behringerDm12Contract = {
  modelId: "behringer-deepmind12",
  displayName: "Behringer DeepMind 12",
  manufacturer: "Behringer",
  icon: "behringer-logo.svg",
  thumbnail: "behringer-deepmind12.webp",
  bankCapacity: 1024,
  banksCount: 8,
  programsPerBank: 128,
  getProgramAddress(index) {
    return `${"ABCDEFGH"[Math.floor(index / 128)]}${String(index % 128 + 1).padStart(3, "0")}`;
  },
  parseProgramAddress(address) {
    const match = address.match(/^([A-H])(\d{3})$/i);
    if (!match) return null;
    const bank = "ABCDEFGH".indexOf(match[1].toUpperCase());
    const program = Number(match[2]);
    return bank >= 0 && program >= 1 && program <= 128 ? bank * 128 + program - 1 : null;
  },
  patchDataSize: DM12_PATCH_DATA_SIZE,
  patchNameMaxLength: DM12_PATCH_NAME_MAX_LENGTH,
  extractPatchName(data) {
    const pro = decodeAbyssMindProNativePayload(data);
    if (pro) return pro.name.trim();
    if (data.length < 239) return "";
    return new TextDecoder().decode(data.slice(223, 239)).replace(/\0/g, "").trim();
  },
  categories: CATEGORIES5,
  defaultCategory: "Other",
  compatibleModels: ["behringer-deepmind6", "behringer-deepmind12d", "abd-abyssmind-pro"],
  transport: {
    hardware: { read: true, write: true, bulk: true, dumpRequest: true }
  },
  sysexManufacturerId: MANUFACTURER_ID,
  formatVersion: 1,
  sysexModelId: { offset: 4, values: [32] },
  midiDetection: { portPattern: /deep.?mind|dm.?12/i, displayName: "DeepMind 12" },
  parameterSchemaKey: "behringer-deepmind12",
  midi: { defaultChannel: 1, defaultDeviceId: DEVICE_ID2 },
  supportsEditBuffer: false,
  interMessageDelayMs: 50,
  dumpTimeoutMs: 5e3,
  computeChecksum: () => 0,
  verifyChecksum(sysex) {
    return isDeepMindMessage(sysex) && sysex.length === 291;
  },
  buildPatchSysEx(rawData, slot, _channel) {
    const pro = decodeAbyssMindProNativePayload(rawData);
    const source = pro ? pro.unpackedBytes : rawData;
    const data = new Uint8Array(DM12_PATCH_DATA_SIZE);
    data.set(source.slice(0, DM12_PATCH_DATA_SIZE));
    const packed = pack8to7Dm(data);
    const padded = new Uint8Array(PACKED_SIZE);
    padded.set(packed.slice(0, PACKED_SIZE));
    const bank = Math.max(0, Math.min(7, Math.floor(slot / PROGRAMS_PER_BANK4)));
    const program = Math.max(0, Math.min(127, slot % PROGRAMS_PER_BANK4));
    return new Uint8Array([240, ...MANUFACTURER_ID, MODEL_ID, DEVICE_ID2, CMD_DUMP3, PROTOCOL_VERSION, bank, program, ...padded, 0, 0, 247]);
  },
  buildBulkSysEx(patches, channel) {
    return this.serializeFile(patches, { midiChannel: channel, deviceId: DEVICE_ID2, format: "bank" });
  },
  parsePatchSysEx(sysex) {
    if (!isDeepMindMessage(sysex)) return null;
    const slot = (sysex[8] & 7) * PROGRAMS_PER_BANK4 + (sysex[9] & 127);
    return { rawData: unpack7to8Dm(sysex.slice(10, 10 + PACKED_SIZE)).slice(0, DM12_PATCH_DATA_SIZE), slot };
  },
  buildDumpRequest(slot, _channel) {
    const bank = slot === "all" ? 0 : Math.max(0, Math.min(7, Math.floor(slot / PROGRAMS_PER_BANK4)));
    const program = slot === "all" ? 0 : Math.max(0, Math.min(127, slot % PROGRAMS_PER_BANK4));
    return new Uint8Array([240, ...MANUFACTURER_ID, MODEL_ID, DEVICE_ID2, CMD_REQUEST3, bank, program, 247]);
  },
  parseDumpResponse(sysex) {
    return splitSysexMessages(sysex).flatMap((message) => {
      const parsed = this.parsePatchSysEx?.(message);
      return parsed ? [parsed] : [];
    });
  },
  parseFile(data, filename) {
    const parsed = splitSysexMessages(data).map((m) => this.parsePatchSysEx?.(m)).filter((p) => p !== null);
    if (parsed.length === 0) {
      if (filename.toLowerCase().endsWith(".json") || data.length > 2 && data[0] === 123) {
        return parseAbyssMindProJsonFile(data, filename, this.modelId, (i) => this.getProgramAddress(i));
      }
      return null;
    }
    const patches = parsed.map((p) => ({
      name: this.extractPatchName?.(p.rawData) || this.getProgramAddress(p.slot),
      category: this.defaultCategory,
      author: "Unknown",
      tags: [],
      notes: "",
      originAddress: this.getProgramAddress(p.slot),
      rawData: new Uint8Array(p.rawData),
      isFavorite: false,
      creationDate: (/* @__PURE__ */ new Date()).toISOString()
    }));
    return {
      modelId: this.modelId,
      bankName: `Behringer ${this.displayName}`,
      patches,
      warnings: []
    };
  },
  serializeFile(patches, options) {
    const msgs = patches.map((p) => this.buildPatchSysEx?.(p.rawData, p.slot, options.midiChannel) ?? new Uint8Array());
    if (msgs.length === 1) return msgs[0];
    const total = msgs.reduce((n, m) => n + m.length, 0);
    const out = new Uint8Array(total);
    let off = 0;
    for (const m of msgs) {
      out.set(m, off);
      off += m.length;
    }
    return out;
  },
  detectHardware(ports) {
    const port = ports.find((p) => /deep.?mind|dm.?12/i.test(p.name || ""));
    return port ? { name: port.name || "DeepMind 12", inputId: port.id || "", outputId: port.id || "", manufacturer: "Behringer", modelId: this.modelId } : null;
  },
  legacySysEx: {
    modelIdByte: MODEL_ID,
    buildDumpRequest: (channel) => new Uint8Array([240, ...MANUFACTURER_ID, MODEL_ID, DEVICE_ID2, CMD_REQUEST3, 0, 0, 247]),
    validateSysEx: (bytes) => isDeepMindMessage(bytes)
  }
};
var abdAbyssMindProContract = {
  ...behringerDm12Contract,
  modelId: "abd-abyssmind-pro",
  displayName: "ABD AbyssMind Pro (ABDEep)",
  manufacturer: "ABDSynths",
  isSoftsynth: true,
  compatibleModels: ["behringer-deepmind12", "behringer-deepmind6", "behringer-deepmind12d"],
  midiDetection: void 0,
  detectHardware: () => null,
  transport: {
    hardware: { read: true, write: true, bulk: true, dumpRequest: true },
    software: {
      systems: ["sysex", "native"],
      read: true,
      write: true,
      audition: true,
      capture: true
    }
  }
};
var allBehringerDm12Contracts = [behringerDm12Contract, abdAbyssMindProContract];
allBehringerDm12Contracts.forEach((contract) => {
  const result = validateModelContract(contract);
  if (!result.valid) console.error(`\u274C ${contract.modelId} validation failed:`, result.errors);
});

// ../ABDShared/Code/BankManager/Contracts/Models/behringer-dm6.ts
var PATCH_DATA_SIZE4 = 242;
var PATCH_NAME_MAX_LENGTH4 = 16;
var MODEL_ID2 = 32;
var MANUFACTURER_ID2 = [0, 32, 50];
var DEVICE_ID3 = 0;
var PROTOCOL_VERSION2 = 6;
var CMD_DUMP4 = 2;
var CMD_REQUEST4 = 1;
var PACKED_SIZE2 = 278;
var PROGRAMS_PER_BANK5 = 128;
var CATEGORIES6 = ["Bass", "Lead", "Pad", "Strings", "Brass", "FX", "Keys", "Other"];
function isDeepMindMessage2(message) {
  return message.length >= 13 && message[0] === 240 && message[1] === MANUFACTURER_ID2[0] && message[2] === MANUFACTURER_ID2[1] && message[3] === MANUFACTURER_ID2[2] && message[4] === MODEL_ID2 && message[6] === CMD_DUMP4 && message[message.length - 1] === 247;
}
var behringerDm6Contract = {
  modelId: "behringer-deepmind6",
  displayName: "Behringer DeepMind 6",
  manufacturer: "Behringer",
  icon: "behringer-logo.svg",
  thumbnail: "behringer-deepmind6.webp",
  bankCapacity: 1024,
  banksCount: 8,
  programsPerBank: 128,
  getProgramAddress(index) {
    return `${"ABCDEFGH"[Math.floor(index / 128)]}${String(index % 128 + 1).padStart(3, "0")}`;
  },
  parseProgramAddress(address) {
    const match = address.match(/^([A-H])(\d{3})$/i);
    if (!match) return null;
    const bank = "ABCDEFGH".indexOf(match[1].toUpperCase());
    const program = Number(match[2]);
    return bank >= 0 && program >= 1 && program <= 128 ? bank * 128 + program - 1 : null;
  },
  patchDataSize: PATCH_DATA_SIZE4,
  patchNameMaxLength: PATCH_NAME_MAX_LENGTH4,
  extractPatchName(data) {
    if (data.length < 239) return "";
    return new TextDecoder().decode(data.slice(223, 239)).replace(/\0/g, "").trim();
  },
  categories: CATEGORIES6,
  defaultCategory: "Other",
  compatibleModels: ["behringer-deepmind12", "behringer-deepmind12d"],
  sysexManufacturerId: MANUFACTURER_ID2,
  formatVersion: 1,
  sysexModelId: { offset: 4, values: [32] },
  midiDetection: { portPattern: /deep.?mind.?6|dm.?6/i, displayName: "DeepMind 6" },
  parameterSchemaKey: "behringer-deepmind12",
  // Same parameters as DM12
  midi: { defaultChannel: 1, defaultDeviceId: DEVICE_ID3 },
  supportsEditBuffer: false,
  interMessageDelayMs: 50,
  dumpTimeoutMs: 5e3,
  computeChecksum: () => 0,
  verifyChecksum(sysex) {
    return isDeepMindMessage2(sysex) && sysex.length === 291;
  },
  buildPatchSysEx(rawData, slot, _channel) {
    const data = new Uint8Array(PATCH_DATA_SIZE4);
    data.set(rawData.slice(0, PATCH_DATA_SIZE4));
    const packed = pack8to7Dm(data);
    const padded = new Uint8Array(PACKED_SIZE2);
    padded.set(packed.slice(0, PACKED_SIZE2));
    const bank = Math.max(0, Math.min(7, Math.floor(slot / PROGRAMS_PER_BANK5)));
    const program = Math.max(0, Math.min(127, slot % PROGRAMS_PER_BANK5));
    return new Uint8Array([240, ...MANUFACTURER_ID2, MODEL_ID2, DEVICE_ID3, CMD_DUMP4, PROTOCOL_VERSION2, bank, program, ...padded, 0, 0, 247]);
  },
  parsePatchSysEx(sysex) {
    if (!isDeepMindMessage2(sysex)) return null;
    const slot = (sysex[8] & 7) * PROGRAMS_PER_BANK5 + (sysex[9] & 127);
    return { rawData: unpack7to8Dm(sysex.slice(10, 10 + PACKED_SIZE2)).slice(0, PATCH_DATA_SIZE4), slot };
  },
  buildDumpRequest(slot, _channel) {
    const bank = slot === "all" ? 0 : Math.max(0, Math.min(7, Math.floor(slot / PROGRAMS_PER_BANK5)));
    const program = slot === "all" ? 0 : Math.max(0, Math.min(127, slot % PROGRAMS_PER_BANK5));
    return new Uint8Array([240, ...MANUFACTURER_ID2, MODEL_ID2, DEVICE_ID3, CMD_REQUEST4, bank, program, 247]);
  },
  parseDumpResponse(sysex) {
    return splitSysexMessages(sysex).flatMap((message) => {
      const parsed = this.parsePatchSysEx?.(message);
      return parsed ? [parsed] : [];
    });
  },
  parseFile(data, _filename) {
    const parsed = splitSysexMessages(data).map((m) => this.parsePatchSysEx?.(m)).filter((p) => p !== null);
    if (parsed.length === 0) return null;
    const patches = parsed.map((p) => ({
      name: this.extractPatchName?.(p.rawData) || this.getProgramAddress(p.slot),
      category: this.defaultCategory,
      author: "Unknown",
      tags: [],
      notes: "",
      originAddress: this.getProgramAddress(p.slot),
      rawData: new Uint8Array(p.rawData),
      isFavorite: false,
      creationDate: (/* @__PURE__ */ new Date()).toISOString()
    }));
    return {
      modelId: this.modelId,
      bankName: `Behringer ${this.displayName}`,
      patches,
      warnings: []
    };
  },
  serializeFile(patches, options) {
    const msgs = patches.map((p) => this.buildPatchSysEx?.(p.rawData, p.slot, options.midiChannel) ?? new Uint8Array());
    if (msgs.length === 1) return msgs[0];
    const total = msgs.reduce((n, m) => n + m.length, 0);
    const out = new Uint8Array(total);
    let off = 0;
    for (const m of msgs) {
      out.set(m, off);
      off += m.length;
    }
    return out;
  },
  detectHardware(ports) {
    const port = ports.find((p) => /deep.?mind.?6|dm.?6/i.test(p.name || ""));
    return port ? { name: port.name || "DeepMind 6", inputId: port.id || "", outputId: port.id || "", manufacturer: "Behringer", modelId: this.modelId } : null;
  },
  legacySysEx: {
    modelIdByte: MODEL_ID2,
    buildDumpRequest: () => new Uint8Array([240, ...MANUFACTURER_ID2, MODEL_ID2, DEVICE_ID3, CMD_REQUEST4, 0, 0, 247]),
    validateSysEx: (bytes) => isDeepMindMessage2(bytes)
  }
};
var allBehringerDm6Contracts = [behringerDm6Contract];
allBehringerDm6Contracts.forEach((contract) => {
  const result = validateModelContract(contract);
  if (!result.valid) console.error(`\u274C ${contract.modelId} validation failed:`, result.errors);
});

// ../ABDShared/Code/BankManager/Contracts/Models/behringer-dm12d.ts
var PATCH_DATA_SIZE5 = 242;
var PATCH_NAME_MAX_LENGTH5 = 16;
var MODEL_ID3 = 32;
var MANUFACTURER_ID3 = [0, 32, 50];
var DEVICE_ID4 = 0;
var PROTOCOL_VERSION3 = 7;
var CMD_DUMP5 = 2;
var CMD_REQUEST5 = 1;
var PACKED_SIZE3 = 278;
var PROGRAMS_PER_BANK6 = 128;
var CATEGORIES7 = ["Bass", "Lead", "Pad", "Strings", "Brass", "FX", "Keys", "Other"];
function isDeepMindMessage3(message) {
  return message.length >= 13 && message[0] === 240 && message[1] === MANUFACTURER_ID3[0] && message[2] === MANUFACTURER_ID3[1] && message[3] === MANUFACTURER_ID3[2] && message[4] === MODEL_ID3 && message[6] === CMD_DUMP5 && message[message.length - 1] === 247;
}
var behringerDm12dContract = {
  modelId: "behringer-deepmind12d",
  displayName: "Behringer DeepMind 12D",
  manufacturer: "Behringer",
  icon: "behringer-logo.svg",
  thumbnail: "behringer-deepmind12d.webp",
  bankCapacity: 1024,
  banksCount: 8,
  programsPerBank: 128,
  getProgramAddress(index) {
    return `${"ABCDEFGH"[Math.floor(index / 128)]}${String(index % 128 + 1).padStart(3, "0")}`;
  },
  parseProgramAddress(address) {
    const match = address.match(/^([A-H])(\d{3})$/i);
    if (!match) return null;
    const bank = "ABCDEFGH".indexOf(match[1].toUpperCase());
    const program = Number(match[2]);
    return bank >= 0 && program >= 1 && program <= 128 ? bank * 128 + program - 1 : null;
  },
  patchDataSize: PATCH_DATA_SIZE5,
  patchNameMaxLength: PATCH_NAME_MAX_LENGTH5,
  extractPatchName(data) {
    if (data.length < 239) return "";
    return new TextDecoder().decode(data.slice(223, 239)).replace(/\0/g, "").trim();
  },
  categories: CATEGORIES7,
  defaultCategory: "Other",
  compatibleModels: ["behringer-deepmind12", "behringer-deepmind6"],
  sysexManufacturerId: MANUFACTURER_ID3,
  formatVersion: 1,
  sysexModelId: { offset: 4, values: [32] },
  midiDetection: { portPattern: /deep.?mind.?12d|dm.?12d/i, displayName: "DeepMind 12D" },
  parameterSchemaKey: "behringer-deepmind12",
  // Same parameters as DM12
  midi: { defaultChannel: 1, defaultDeviceId: DEVICE_ID4 },
  supportsEditBuffer: false,
  interMessageDelayMs: 50,
  dumpTimeoutMs: 5e3,
  computeChecksum: () => 0,
  verifyChecksum(sysex) {
    return isDeepMindMessage3(sysex) && sysex.length === 291;
  },
  buildPatchSysEx(rawData, slot, _channel) {
    const data = new Uint8Array(PATCH_DATA_SIZE5);
    data.set(rawData.slice(0, PATCH_DATA_SIZE5));
    const packed = pack8to7Dm(data);
    const padded = new Uint8Array(PACKED_SIZE3);
    padded.set(packed.slice(0, PACKED_SIZE3));
    const bank = Math.max(0, Math.min(7, Math.floor(slot / PROGRAMS_PER_BANK6)));
    const program = Math.max(0, Math.min(127, slot % PROGRAMS_PER_BANK6));
    return new Uint8Array([240, ...MANUFACTURER_ID3, MODEL_ID3, DEVICE_ID4, CMD_DUMP5, PROTOCOL_VERSION3, bank, program, ...padded, 0, 0, 247]);
  },
  parsePatchSysEx(sysex) {
    if (!isDeepMindMessage3(sysex)) return null;
    const slot = (sysex[8] & 7) * PROGRAMS_PER_BANK6 + (sysex[9] & 127);
    return { rawData: unpack7to8Dm(sysex.slice(10, 10 + PACKED_SIZE3)).slice(0, PATCH_DATA_SIZE5), slot };
  },
  buildDumpRequest(slot, _channel) {
    const bank = slot === "all" ? 0 : Math.max(0, Math.min(7, Math.floor(slot / PROGRAMS_PER_BANK6)));
    const program = slot === "all" ? 0 : Math.max(0, Math.min(127, slot % PROGRAMS_PER_BANK6));
    return new Uint8Array([240, ...MANUFACTURER_ID3, MODEL_ID3, DEVICE_ID4, CMD_REQUEST5, bank, program, 247]);
  },
  parseDumpResponse(sysex) {
    return splitSysexMessages(sysex).flatMap((message) => {
      const parsed = this.parsePatchSysEx?.(message);
      return parsed ? [parsed] : [];
    });
  },
  parseFile(data, _filename) {
    const parsed = splitSysexMessages(data).map((m) => this.parsePatchSysEx?.(m)).filter((p) => p !== null);
    if (parsed.length === 0) return null;
    const patches = parsed.map((p) => ({
      name: this.extractPatchName?.(p.rawData) || this.getProgramAddress(p.slot),
      category: this.defaultCategory,
      author: "Unknown",
      tags: [],
      notes: "",
      originAddress: this.getProgramAddress(p.slot),
      rawData: new Uint8Array(p.rawData),
      isFavorite: false,
      creationDate: (/* @__PURE__ */ new Date()).toISOString()
    }));
    return {
      modelId: this.modelId,
      bankName: `Behringer ${this.displayName}`,
      patches,
      warnings: []
    };
  },
  serializeFile(patches, options) {
    const msgs = patches.map((p) => this.buildPatchSysEx?.(p.rawData, p.slot, options.midiChannel) ?? new Uint8Array());
    if (msgs.length === 1) return msgs[0];
    const total = msgs.reduce((n, m) => n + m.length, 0);
    const out = new Uint8Array(total);
    let off = 0;
    for (const m of msgs) {
      out.set(m, off);
      off += m.length;
    }
    return out;
  },
  detectHardware(ports) {
    const port = ports.find((p) => /deep.?mind.?12d|dm.?12d/i.test(p.name || ""));
    return port ? { name: port.name || "DeepMind 12D", inputId: port.id || "", outputId: port.id || "", manufacturer: "Behringer", modelId: this.modelId } : null;
  },
  legacySysEx: {
    modelIdByte: MODEL_ID3,
    buildDumpRequest: () => new Uint8Array([240, ...MANUFACTURER_ID3, MODEL_ID3, DEVICE_ID4, CMD_REQUEST5, 0, 0, 247]),
    validateSysEx: (bytes) => isDeepMindMessage3(bytes)
  }
};
var allBehringerDm12dContracts = [behringerDm12dContract];
allBehringerDm12dContracts.forEach((contract) => {
  const result = validateModelContract(contract);
  if (!result.valid) console.error(`\u274C ${contract.modelId} validation failed:`, result.errors);
});

// ../ABDShared/Code/BankManager/Contracts/Models/behringer-pro800.ts
var PRO800_BANK_CAPACITY = 400;
var PRO800_BANKS_COUNT = 4;
var PRO800_PROGRAMS_PER_BANK = 100;
var PRO800_PATCH_DATA_SIZE = 173;
var PRO800_PATCH_NAME_MAX_LENGTH = 16;
var PRO800_FORMAT_VERSIONS = {
  109: { firmwareRange: { max: "1.2.7" }, rawDataSize: 173, label: "legacy-v109" },
  110: { firmwareRange: { max: "1.2.7" }, rawDataSize: 168, label: "legacy-v110" },
  111: { firmwareRange: { min: "1.3.6" }, rawDataSize: 173, label: "v111" }
};
var PRO800_NAME_OFFSET = 150;
var CATEGORIES8 = ["Bass", "Lead", "Pad", "Strings", "Brass", "FX", "Poly", "Other"];
var DEFAULT_CATEGORY5 = "Other";
var SYSEX_MANUFACTURER_ID5 = [0, 32, 50];
var FORMAT_VERSION5 = 1;
var PRO800_CMD_REQUEST = 119;
var PRO800_CMD_RESPONSE = 120;
var PRO800_HEADER_BYTES = [0, 32, 50, 0, 1, 36, 0];
function getFormatVersion(rawData) {
  const version = rawData[4];
  return PRO800_FORMAT_VERSIONS[version] ? version : null;
}
function isPro800SysEx(msg, cmd) {
  if (msg.length < 12) return false;
  if (msg[0] !== 240) return false;
  for (let i = 0; i < PRO800_HEADER_BYTES.length; i++) {
    if (msg[1 + i] !== PRO800_HEADER_BYTES[i]) return false;
  }
  if (msg[8] !== cmd) return false;
  if (msg[msg.length - 1] !== 247) return false;
  return true;
}
function getPro800BankLetter(index) {
  return "ABCD"[Math.floor(index / 100)];
}
function getPro800ProgramNumber(index) {
  return index % 100 + 1;
}
function clampSlot(slot) {
  if (slot === "all") return 0;
  return Math.max(0, Math.min(PRO800_BANK_CAPACITY - 1, slot));
}
var behringerPro800Contract = {
  modelId: "behringer-pro800",
  displayName: "Behringer Pro-800",
  manufacturer: "Behringer",
  icon: "behringer-logo.svg",
  thumbnail: "behringer-pro800.webp",
  bankCapacity: PRO800_BANK_CAPACITY,
  banksCount: PRO800_BANKS_COUNT,
  programsPerBank: PRO800_PROGRAMS_PER_BANK,
  getProgramAddress(globalIndex) {
    return `${getPro800BankLetter(globalIndex)}${String(getPro800ProgramNumber(globalIndex)).padStart(3, "0")}`;
  },
  parseProgramAddress(address) {
    const match = address.match(/^([A-D])(\d{1,3})$/i);
    if (!match) return null;
    const bank = match[1].toUpperCase();
    const prog = parseInt(match[2], 10);
    const bankIdx = "ABCD".indexOf(bank);
    if (bankIdx === -1 || prog < 1 || prog > 100) return null;
    return bankIdx * 100 + (prog - 1);
  },
  patchDataSize: PRO800_PATCH_DATA_SIZE,
  patchNameMaxLength: PRO800_PATCH_NAME_MAX_LENGTH,
  extractPatchName(data) {
    if (data.length <= PRO800_NAME_OFFSET) return "";
    const chars = [];
    const end = Math.min(data.length, PRO800_NAME_OFFSET + PRO800_PATCH_NAME_MAX_LENGTH);
    for (let i = PRO800_NAME_OFFSET; i < end; i++) {
      const c = data[i];
      if (c === 0) break;
      if (c >= 32 && c <= 126) chars.push(String.fromCharCode(c));
    }
    return chars.join("");
  },
  categories: CATEGORIES8,
  defaultCategory: DEFAULT_CATEGORY5,
  compatibleModels: [],
  sysexManufacturerId: SYSEX_MANUFACTURER_ID5,
  formatVersion: FORMAT_VERSION5,
  sysexModelId: { offset: 4, values: [0], multiByte: [1, 36] },
  midiDetection: { portPattern: /pro.?800/i, displayName: "Pro-800" },
  parameterSchemaKey: "behringer-pro800",
  midi: { defaultChannel: 1, defaultDeviceId: 16 },
  supportsEditBuffer: false,
  interMessageDelayMs: 50,
  dumpTimeoutMs: 5e3,
  computeChecksum() {
    return 0;
  },
  verifyChecksum(sysex) {
    if (!isPro800SysEx(sysex, PRO800_CMD_RESPONSE)) return false;
    const packed = sysex.slice(11, sysex.length - 1);
    const unpacked = unpack7to8NoPad(packed);
    return packed.length > 0 && isPro800SysEx(sysex, PRO800_CMD_RESPONSE);
  },
  buildPatchSysEx(rawData, slot, _channel) {
    const s = clampSlot(slot);
    const version = getFormatVersion(rawData);
    const size = version === 109 || version === 110 ? rawData.length : this.patchDataSize;
    const data = rawData.slice(0, size);
    const padded = new Uint8Array(size);
    padded.set(data);
    const packed = pack7to8NoPad(padded);
    const lsb = s % 128;
    const msb = Math.floor(s / 128);
    return new Uint8Array([
      240,
      ...PRO800_HEADER_BYTES,
      PRO800_CMD_RESPONSE,
      lsb,
      msb,
      ...packed,
      247
    ]);
  },
  parsePatchSysEx(sysex) {
    if (!isPro800SysEx(sysex, PRO800_CMD_RESPONSE)) return null;
    const packed = sysex.slice(11, sysex.length - 1);
    const unpacked = unpack7to8NoPad(packed);
    const version = getFormatVersion(unpacked);
    const versionSize = version === null ? this.patchDataSize : PRO800_FORMAT_VERSIONS[version].rawDataSize;
    const slot = sysex[9] + (sysex[10] << 7);
    const decodedSize = version === 109 ? unpacked.length : Math.min(versionSize, this.patchDataSize);
    return { rawData: new Uint8Array(unpacked.slice(0, decodedSize)), slot };
  },
  buildDumpRequest(slot, _channel) {
    const s = clampSlot(slot);
    const lsb = s % 128;
    const msb = Math.floor(s / 128);
    return new Uint8Array([
      240,
      ...PRO800_HEADER_BYTES,
      PRO800_CMD_REQUEST,
      lsb,
      msb,
      247
    ]);
  },
  parseDumpResponse(sysex) {
    const results = [];
    for (const msg of splitSysexMessages(sysex)) {
      const parsed = behringerPro800Contract.parsePatchSysEx?.(msg);
      if (parsed) results.push(parsed);
    }
    return results;
  },
  parseFile(data, _filename) {
    const parsed = splitSysexMessages(data).map((m) => this.parsePatchSysEx?.(m)).filter((p) => p !== null);
    if (parsed.length === 0) return null;
    const patches = parsed.map((p) => ({
      name: this.extractPatchName?.(p.rawData) || this.getProgramAddress(p.slot),
      category: this.defaultCategory,
      author: "Unknown",
      tags: [],
      notes: "",
      originAddress: this.getProgramAddress(p.slot),
      rawData: new Uint8Array(p.rawData),
      isFavorite: false,
      creationDate: (/* @__PURE__ */ new Date()).toISOString()
    }));
    return {
      modelId: this.modelId,
      bankName: `Behringer ${this.displayName}`,
      patches,
      warnings: []
    };
  },
  serializeFile(patches, options) {
    const msgs = patches.map((p) => this.buildPatchSysEx?.(p.rawData, p.slot, options.midiChannel) ?? new Uint8Array());
    if (msgs.length === 1) return msgs[0];
    const total = msgs.reduce((n, m) => n + m.length, 0);
    const out = new Uint8Array(total);
    let off = 0;
    for (const m of msgs) {
      out.set(m, off);
      off += m.length;
    }
    return out;
  },
  detectHardware(ports) {
    const port = ports.find((p) => /pro.?800/i.test(p.name || ""));
    return port ? { name: port.name || "Pro-800", inputId: port.id || "", outputId: port.id || "", manufacturer: "Behringer", modelId: this.modelId } : null;
  },
  legacySysEx: {
    // Real Pro-800 identity is the multi-byte sequence 00 01 24 — a single
    // modelIdByte cannot represent it. This is legacy-facing only; the app
    // uses parsePatchSysEx / getContractForSysex with the full header check.
    modelIdByte: 0,
    buildDumpRequest: () => new Uint8Array([240, 0, 32, 50, 0, 1, 36, 0, PRO800_CMD_REQUEST, 0, 0, 247]),
    validateSysEx: (bytes) => bytes.length >= 12 && bytes[0] === 240 && bytes[1] === 0 && bytes[2] === 32 && bytes[3] === 50 && bytes[4] === 0 && bytes[5] === 1 && bytes[6] === 36
  }
};
var allBehringerPro800Contracts = [
  behringerPro800Contract
];
allBehringerPro800Contracts.forEach((c) => {
  const result = validateModelContract(c);
  if (!result.valid) {
    console.error(`\u274C ${c.modelId} validation failed:`, result.errors);
  }
});

// ../ABDShared/Code/BankManager/Contracts/Models/yamaha-dx7.ts
var DX7_PATCH_DATA_SIZE = 128;
var DX7_PATCH_NAME_MAX_LENGTH = 10;
var DX7II_PATCH_DATA_SIZE = 155;
var DX7II_PATCH_NAME_MAX_LENGTH = 10;
var CATEGORIES9 = ["Piano", "Brass", "Strings", "Bass", "Lead", "Guitar", "Perc", "Other"];
var DEFAULT_CATEGORY6 = "Other";
var SYSEX_MANUFACTURER_ID6 = [67];
var FORMAT_VERSION6 = 1;
var CMD_BULK = 9;
var SUB_SINGLE = 32;
var N_OSC = 6;
var GLOBAL_VALID_RANGES = {
  "PR1": Array.from({ length: 100 }, (_, i) => i),
  "PR2": Array.from({ length: 100 }, (_, i) => i),
  "PR3": Array.from({ length: 100 }, (_, i) => i),
  "PR4": Array.from({ length: 100 }, (_, i) => i),
  "PL1": Array.from({ length: 100 }, (_, i) => i),
  "PL2": Array.from({ length: 100 }, (_, i) => i),
  "PL3": Array.from({ length: 100 }, (_, i) => i),
  "PL4": Array.from({ length: 100 }, (_, i) => i),
  "ALG": Array.from({ length: 32 }, (_, i) => i),
  "OKS": Array.from({ length: 2 }, (_, i) => i),
  "FB": Array.from({ length: 8 }, (_, i) => i),
  "LFS": Array.from({ length: 100 }, (_, i) => i),
  "LFD": Array.from({ length: 100 }, (_, i) => i),
  "LPMD": Array.from({ length: 100 }, (_, i) => i),
  "LAMD": Array.from({ length: 100 }, (_, i) => i),
  "LPMS": Array.from({ length: 8 }, (_, i) => i),
  "LFW": Array.from({ length: 6 }, (_, i) => i),
  "LKS": Array.from({ length: 2 }, (_, i) => i),
  "TRNSP": Array.from({ length: 49 }, (_, i) => i),
  "NAME CHAR 1": Array.from({ length: 128 }, (_, i) => i),
  "NAME CHAR 2": Array.from({ length: 128 }, (_, i) => i),
  "NAME CHAR 3": Array.from({ length: 128 }, (_, i) => i),
  "NAME CHAR 4": Array.from({ length: 128 }, (_, i) => i),
  "NAME CHAR 5": Array.from({ length: 128 }, (_, i) => i),
  "NAME CHAR 6": Array.from({ length: 128 }, (_, i) => i),
  "NAME CHAR 7": Array.from({ length: 128 }, (_, i) => i),
  "NAME CHAR 8": Array.from({ length: 128 }, (_, i) => i),
  "NAME CHAR 9": Array.from({ length: 128 }, (_, i) => i),
  "NAME CHAR 10": Array.from({ length: 128 }, (_, i) => i)
};
var OSCILLATOR_VALID_RANGES = {
  "R1": Array.from({ length: 100 }, (_, i) => i),
  "R2": Array.from({ length: 100 }, (_, i) => i),
  "R3": Array.from({ length: 100 }, (_, i) => i),
  "R4": Array.from({ length: 100 }, (_, i) => i),
  "L1": Array.from({ length: 100 }, (_, i) => i),
  "L2": Array.from({ length: 100 }, (_, i) => i),
  "L3": Array.from({ length: 100 }, (_, i) => i),
  "L4": Array.from({ length: 100 }, (_, i) => i),
  "BP": Array.from({ length: 100 }, (_, i) => i),
  "LD": Array.from({ length: 100 }, (_, i) => i),
  "RD": Array.from({ length: 100 }, (_, i) => i),
  "RC": Array.from({ length: 4 }, (_, i) => i),
  "LC": Array.from({ length: 4 }, (_, i) => i),
  "DET": Array.from({ length: 15 }, (_, i) => i),
  "RS": Array.from({ length: 8 }, (_, i) => i),
  "KVS": Array.from({ length: 8 }, (_, i) => i),
  "AMS": Array.from({ length: 4 }, (_, i) => i),
  "OL": Array.from({ length: 100 }, (_, i) => i),
  "FC": Array.from({ length: 32 }, (_, i) => i),
  "M": Array.from({ length: 2 }, (_, i) => i),
  "FF": Array.from({ length: 100 }, (_, i) => i)
};
var VOICE_KEYS = (() => {
  const oscKeys = [
    "R1",
    "R2",
    "R3",
    "R4",
    "L1",
    "L2",
    "L3",
    "L4",
    "BP",
    "LD",
    "RD",
    "RC",
    "LC",
    "DET",
    "RS",
    "KVS",
    "AMS",
    "OL",
    "FC",
    "M",
    "FF"
  ];
  const oscParams = [];
  for (let i = 0; i < 6; i++) {
    for (const key of [
      "R1",
      "R2",
      "R3",
      "R4",
      "L1",
      "L2",
      "L3",
      "L4",
      "BP",
      "LD",
      "RD",
      "RC",
      "LC",
      "DET",
      "RS",
      "KVS",
      "AMS",
      "OL",
      "FC",
      "M",
      "FF"
    ]) {
      oscParams.push(`${i}_${key}`);
    }
  }
  return oscParams.concat([
    "PR1",
    "PR2",
    "PR3",
    "PR4",
    "PL1",
    "PL2",
    "PL3",
    "PL4",
    "ALG",
    "OKS",
    "FB",
    "LFS",
    "LFD",
    "LPMD",
    "LAMD",
    "LPMS",
    "LFW",
    "LKS",
    "TRNSP",
    "NAME CHAR 1",
    "NAME CHAR 2",
    "NAME CHAR 3",
    "NAME CHAR 4",
    "NAME CHAR 5",
    "NAME CHAR 6",
    "NAME CHAR 7",
    "NAME CHAR 8",
    "NAME CHAR 9",
    "NAME CHAR 10"
  ]);
})();
var VOICE_PARAMETER_RANGES = {
  ...Object.fromEntries(
    Object.entries(OSCILLATOR_VALID_RANGES).flatMap(
      ([key, range]) => Array.from({ length: N_OSC }, (_, i) => [`${i}_${key}`, range])
    )
  ),
  ...GLOBAL_VALID_RANGES
};
function verifyVoice(params) {
  for (const [key, value] of Object.entries(params)) {
    const range = VOICE_PARAMETER_RANGES[key];
    if (!range || !range.includes(value)) {
      console.warn(`DX7 verify failed: ${key}=${value} not in range`);
      return false;
    }
  }
  return true;
}
var dx7Checksum = yamahaChecksum;
function unpackProgram(ved, vmem) {
  const bulk = vmem;
  for (let op = 0; op < 6; op++) {
    for (let i = 0; i < 11; i++) {
      ved[op * 21 + i] = bulk[op * 17 + i] & 127;
    }
    const curves = bulk[op * 17 + 11] & 15;
    ved[op * 21 + 11] = curves & 3;
    ved[op * 21 + 12] = curves >> 2 & 3;
    const detuneRs = bulk[op * 17 + 12] & 127;
    ved[op * 21 + 13] = detuneRs & 7;
    const kvsAms = bulk[op * 17 + 13] & 31;
    ved[op * 21 + 14] = kvsAms & 3;
    ved[op * 21 + 15] = kvsAms >> 2 & 7;
    ved[op * 21 + 16] = bulk[op * 17 + 14] & 127;
    const fcoarseMode = bulk[op * 17 + 15] & 63;
    ved[op * 21 + 17] = fcoarseMode & 1;
    ved[op * 21 + 18] = fcoarseMode >> 1 & 31;
    ved[op * 21 + 19] = bulk[op * 17 + 16] & 127;
    ved[op * 21 + 20] = detuneRs >> 3 & 127;
  }
  for (let i = 0; i < 8; i++) {
    ved[126 + i] = bulk[102 + i] & 127;
  }
  ved[134] = bulk[110] & 31;
  const oksFb = bulk[111] & 15;
  ved[135] = oksFb & 7;
  ved[136] = oksFb >> 3;
  ved[137] = bulk[112] & 127;
  ved[138] = bulk[113] & 127;
  ved[139] = bulk[114] & 127;
  ved[140] = bulk[115] & 127;
  const lpmsLfwLks = bulk[116] & 127;
  ved[141] = lpmsLfwLks & 1;
  ved[142] = lpmsLfwLks >> 1 & 7;
  ved[143] = lpmsLfwLks >> 4;
  ved[144] = bulk[117] & 127;
  for (let i = 0; i < 10; i++) {
    ved[145 + i] = bulk[118 + i] & 127;
  }
}
function packProgram(vmem, ved) {
  for (let op = 0; op < 6; op++) {
    for (let i = 0; i < 11; i++) {
      vmem[op * 17 + i] = ved[op * 21 + i] & 127;
    }
    vmem[op * 17 + 11] = ved[op * 21 + 11] & 3 | (ved[op * 21 + 12] & 3) << 2;
    vmem[op * 17 + 12] = ved[op * 21 + 13] & 7 | (ved[op * 21 + 20] & 127) << 3;
    vmem[op * 17 + 13] = ved[op * 21 + 14] & 3 | (ved[op * 21 + 15] & 7) << 2;
    vmem[op * 17 + 14] = ved[op * 21 + 16] & 127;
    vmem[op * 17 + 15] = ved[op * 21 + 17] & 1 | (ved[op * 21 + 18] & 31) << 1;
    vmem[op * 17 + 16] = ved[op * 21 + 19] & 127;
  }
  for (let i = 0; i < 8; i++) {
    vmem[102 + i] = ved[126 + i] & 127;
  }
  vmem[110] = ved[134] & 31;
  vmem[111] = ved[135] & 7 | (ved[136] & 1) << 3;
  vmem[112] = ved[137] & 127;
  vmem[113] = ved[138] & 127;
  vmem[114] = ved[139] & 127;
  vmem[115] = ved[140] & 127;
  vmem[116] = ved[141] & 1 | (ved[142] & 7) << 1 | (ved[143] & 7) << 4;
  vmem[117] = ved[144] & 127;
  for (let i = 0; i < 10; i++) {
    vmem[118 + i] = ved[145 + i] & 127;
  }
}
function buildDx7VoiceSysEx(ved, channel) {
  const ch = channel - 1 & 15;
  const checksum = dx7Checksum(ved.subarray(0, 155));
  const result = new Uint8Array(6 + 155 + 2);
  result.set([240, 67, ch, 0, 1, 27], 0);
  result.set(ved.subarray(0, 155), 6);
  result[6 + 155] = checksum;
  result[6 + 155 + 1] = 247;
  return result;
}
function dx7HeaderLen(msg) {
  if (msg.length >= 8 && msg[3] === CMD_BULK && msg[4] === SUB_SINGLE && msg[5] === 0) return 6;
  if (msg.length >= 9 && msg[4] === CMD_BULK && msg[5] === SUB_SINGLE) return 7;
  return 0;
}
function isDx7Voice(msg, modelByte) {
  if (msg[0] !== 240 || msg[1] !== 67 || msg[msg.length - 1] !== 247) return false;
  if (msg.length === 163 && msg[3] === 0 && msg[4] === 1 && msg[5] === 27) return true;
  const hdr = dx7HeaderLen(msg);
  if (hdr === 6) {
    return msg.length === hdr + DX7_PATCH_DATA_SIZE + 2;
  }
  if (hdr === 7) {
    return msg.length === hdr + DX7_PATCH_DATA_SIZE + 2 && msg[3] === modelByte;
  }
  return false;
}
function isDx7Bulk(msg, modelByte) {
  if (msg[0] !== 240 || msg[1] !== 67 || msg[msg.length - 1] !== 247) return false;
  const hdr = dx7HeaderLen(msg);
  if (hdr === 6) {
    return msg.length === hdr + 32 * DX7_PATCH_DATA_SIZE + 2;
  }
  if (hdr === 7) {
    return msg.length === hdr + 32 * DX7_PATCH_DATA_SIZE + 2 && msg[3] === modelByte;
  }
  return false;
}
function getDx7ProgramNumber(index) {
  return index % 32 + 1;
}
function getDx7iiProgramNumber(index) {
  return index % 64 + 1;
}
var yamahaDx7Contract = {
  modelId: "yamaha-dx7",
  displayName: "Yamaha DX7",
  manufacturer: "Yamaha",
  icon: "yamaha-logo.svg",
  thumbnail: "yamaha-dx7.webp",
  bankCapacity: 32,
  banksCount: 1,
  programsPerBank: 32,
  getProgramAddress(globalIndex) {
    return `V${String(getDx7ProgramNumber(globalIndex)).padStart(2, "0")}`;
  },
  parseProgramAddress(address) {
    const match = address.match(/^V(\d{2})$/i);
    if (!match) return null;
    const prog = parseInt(match[1], 10);
    if (prog < 1 || prog > 32) return null;
    return prog - 1;
  },
  patchDataSize: DX7_PATCH_DATA_SIZE,
  patchNameMaxLength: DX7_PATCH_NAME_MAX_LENGTH,
  extractPatchName(data) {
    if (data.length < 128) return "";
    const nameBytes = data.slice(118, 128);
    let name = "";
    for (const b of nameBytes) {
      if (b === 0) break;
      if (b >= 32 && b <= 126) name += String.fromCharCode(b);
    }
    return name.trimEnd();
  },
  categories: CATEGORIES9,
  defaultCategory: DEFAULT_CATEGORY6,
  compatibleModels: ["yamaha-dx7ii"],
  sysexManufacturerId: SYSEX_MANUFACTURER_ID6,
  formatVersion: FORMAT_VERSION6,
  // DX7 uses byte[3] = device byte (0x00=DX7, 0x01=DX7II) for disambiguation
  sysexModelId: { offset: 3, values: [0] },
  midiDetection: { portPattern: /dx.?7|fm.?1|m.?wave|cuvave/i, displayName: "DX7" },
  parameterSchemaKey: "yamaha-dx7",
  midi: { defaultChannel: 1, defaultDeviceId: 16 },
  supportsEditBuffer: false,
  interMessageDelayMs: 50,
  dumpTimeoutMs: 5e3,
  maxSysExMessageSize: 0,
  // DX7 bulk dumps must NOT be split — FM-1 expects single 4104-byte message
  computeChecksum(data) {
    return dx7Checksum(data);
  },
  verifyChecksum(sysex) {
    if (sysex.length < 8) return false;
    if (sysex[0] !== 240 || sysex[1] !== 67) return false;
    if (sysex[sysex.length - 1] !== 247) return false;
    if (sysex.length === 163 && sysex[3] === 0 && sysex[4] === 1 && sysex[5] === 27) {
      const payload2 = sysex.slice(6, sysex.length - 2);
      return sysex[sysex.length - 2] === dx7Checksum(payload2);
    }
    const hdr = dx7HeaderLen(sysex);
    if (hdr === 0) return false;
    const payload = sysex.slice(hdr, sysex.length - 2);
    return sysex[sysex.length - 2] === dx7Checksum(payload);
  },
  buildPatchSysEx(rawData, _slot, channel) {
    const ved = new Uint8Array(155);
    const paddedVmem = new Uint8Array(DX7_PATCH_DATA_SIZE);
    paddedVmem.set(rawData.slice(0, DX7_PATCH_DATA_SIZE));
    unpackProgram(ved, paddedVmem);
    return buildDx7VoiceSysEx(ved, channel);
  },
  buildBulkSysEx(patches, channel) {
    const ch = channel - 1 & 15;
    const header = new Uint8Array([240, 67, ch, CMD_BULK, SUB_SINGLE, 0]);
    const bankSize = 32 * DX7_PATCH_DATA_SIZE;
    const result = new Uint8Array(header.length + bankSize + 2);
    result.set(header, 0);
    for (const p of patches) {
      const offset = header.length + p.slot * DX7_PATCH_DATA_SIZE;
      const data = p.rawData.slice(0, DX7_PATCH_DATA_SIZE);
      result.set(data, offset);
    }
    const checksum = dx7Checksum(result.slice(header.length, header.length + bankSize));
    result[header.length + bankSize] = checksum;
    result[result.length - 1] = 247;
    return result;
  },
  parsePatchSysEx(sysex) {
    if (!isDx7Voice(sysex, 0)) return null;
    if (sysex.length === 163 && sysex[3] === 0 && sysex[4] === 1 && sysex[5] === 27) {
      const ved = new Uint8Array(sysex.slice(6, 6 + 155));
      const vmem = new Uint8Array(DX7_PATCH_DATA_SIZE);
      packProgram(vmem, ved);
      return { rawData: vmem, slot: 0 };
    }
    const hdr = dx7HeaderLen(sysex);
    return { rawData: new Uint8Array(sysex.slice(hdr, hdr + DX7_PATCH_DATA_SIZE)), slot: 0 };
  },
  buildDumpRequest(_slot, channel) {
    const ch = channel - 1 & 15;
    return new Uint8Array([240, 67, ch, CMD_BULK, SUB_SINGLE, 0, 247]);
  },
  // ─── Validation (from NeuralDX7 constants.py) ───
  verifyVoice(params) {
    return verifyVoice(params);
  },
  parseDumpResponse(sysex) {
    const msgs = splitSysexMessages(sysex);
    const results = [];
    for (const msg of msgs) {
      const hdr = dx7HeaderLen(msg);
      if (hdr === 0) continue;
      if (isDx7Voice(msg, 0)) {
        results.push({ rawData: new Uint8Array(msg.slice(hdr, hdr + DX7_PATCH_DATA_SIZE)), slot: results.length });
      } else if (isDx7Bulk(msg, 0)) {
        const patchData = msg.slice(hdr, hdr + 32 * DX7_PATCH_DATA_SIZE);
        for (let i = 0; i < 32; i++) {
          const s = i * DX7_PATCH_DATA_SIZE;
          results.push({ rawData: new Uint8Array(patchData.slice(s, s + DX7_PATCH_DATA_SIZE)), slot: i });
        }
      }
    }
    return results;
  },
  parseFile(data, _filename) {
    const parsed = splitSysexMessages(data).flatMap((msg) => {
      const hdr = dx7HeaderLen(msg);
      if (hdr === 0) return [];
      if (isDx7Voice(msg, 0)) {
        return [{ rawData: msg.slice(hdr, hdr + DX7_PATCH_DATA_SIZE), slot: 0 }];
      }
      if (isDx7Bulk(msg, 0)) {
        const patchData = msg.slice(hdr, hdr + 32 * DX7_PATCH_DATA_SIZE);
        const out = [];
        for (let i = 0; i < 32; i++) {
          const s = i * DX7_PATCH_DATA_SIZE;
          out.push({ rawData: new Uint8Array(patchData.slice(s, s + DX7_PATCH_DATA_SIZE)), slot: i });
        }
        return out;
      }
      return [];
    });
    if (parsed.length === 0) return null;
    const patches = parsed.map((p, i) => ({
      name: this.extractPatchName?.(p.rawData) || this.getProgramAddress(i),
      category: this.defaultCategory,
      author: "Unknown",
      tags: [],
      notes: "",
      originAddress: this.getProgramAddress(i),
      rawData: new Uint8Array(p.rawData),
      isFavorite: false,
      creationDate: (/* @__PURE__ */ new Date()).toISOString()
    }));
    return {
      modelId: this.modelId,
      bankName: `Yamaha ${this.displayName}`,
      patches,
      warnings: []
    };
  },
  serializeFile(patches, options) {
    if (options.format === "bank" && patches.length > 0) {
      return this.buildBulkSysEx(patches, options.midiChannel);
    }
    const msgs = patches.map((p) => this.buildPatchSysEx?.(p.rawData, p.slot, options.midiChannel) ?? new Uint8Array());
    if (msgs.length === 1) return msgs[0];
    const total = msgs.reduce((n, m) => n + m.length, 0);
    const out = new Uint8Array(total);
    let off = 0;
    for (const m of msgs) {
      out.set(m, off);
      off += m.length;
    }
    return out;
  },
  detectHardware(ports) {
    const port = ports.find((p) => /dx.?7|fm.?1|m.?wave|cuvave/i.test(p.name || ""));
    return port ? { name: port.name || "Yamaha DX7", inputId: port.id || "", outputId: port.id || "", manufacturer: "Yamaha", modelId: this.modelId } : null;
  },
  legacySysEx: {
    modelIdByte: 0,
    buildDumpRequest: (ch) => new Uint8Array([240, 67, ch - 1 & 15, 0, CMD_BULK, SUB_SINGLE, 0, 247]),
    validateSysEx: (bytes) => bytes.length >= 6 && bytes[0] === 240 && bytes[1] === 67 && bytes[3] === 0
  }
};
var yamahaDx7iiContract = {
  ...yamahaDx7Contract,
  modelId: "yamaha-dx7ii",
  displayName: "Yamaha DX7II",
  thumbnail: "yamaha-dx7.webp",
  sysexModelId: { offset: 3, values: [1] },
  midiDetection: { portPattern: /dx.?7ii|dx7.?ii/i, displayName: "DX7II" },
  parameterSchemaKey: "yamaha-dx7ii",
  bankCapacity: 64,
  banksCount: 2,
  programsPerBank: 32,
  patchDataSize: DX7II_PATCH_DATA_SIZE,
  patchNameMaxLength: DX7II_PATCH_NAME_MAX_LENGTH,
  // DX7II no comparte formato de volcado con DX7 original (2 banks x 32 + VCED
  // extendido); la compatibilidad inversa ya la declara el propio DX7.
  compatibleModels: [],
  getProgramAddress(globalIndex) {
    return `V${String(getDx7iiProgramNumber(globalIndex)).padStart(2, "0")}`;
  },
  parseProgramAddress(address) {
    const match = address.match(/^V(\d{2})$/i);
    if (!match) return null;
    const prog = parseInt(match[1], 10);
    if (prog < 1 || prog > 64) return null;
    return prog - 1;
  },
  extractPatchName(data) {
    if (data.length < 128) return "";
    const nameBytes = data.slice(118, 128);
    let name = "";
    for (const b of nameBytes) {
      if (b === 0) break;
      if (b >= 32 && b <= 126) name += String.fromCharCode(b);
    }
    return name.trimEnd();
  },
  buildPatchSysEx(rawData, _slot, channel) {
    const data = rawData.slice(0, DX7II_PATCH_DATA_SIZE);
    const padded = new Uint8Array(DX7II_PATCH_DATA_SIZE);
    padded.set(data);
    const ch = channel - 1 & 15;
    const header = new Uint8Array([240, 67, ch, 1, CMD_BULK, SUB_SINGLE, 0]);
    const payload = new Uint8Array(header.length + DX7II_PATCH_DATA_SIZE);
    payload.set(header, 0);
    payload.set(padded, header.length);
    const checksum = dx7Checksum(payload.slice(7));
    const result = new Uint8Array(payload.length + 2);
    result.set(payload, 0);
    result[payload.length] = checksum;
    result[result.length - 1] = 247;
    return result;
  },
  parsePatchSysEx(sysex) {
    if (sysex.length !== 7 + DX7II_PATCH_DATA_SIZE + 2) return null;
    if (sysex[0] !== 240 || sysex[1] !== 67) return null;
    if (sysex[3] !== 1) return null;
    if (sysex[4] !== CMD_BULK || sysex[5] !== SUB_SINGLE || sysex[6] !== 0) return null;
    if (sysex[sysex.length - 1] !== 247) return null;
    const payload = sysex.slice(7, sysex.length - 2);
    if (sysex[sysex.length - 2] !== dx7Checksum(payload)) return null;
    return { rawData: new Uint8Array(sysex.slice(7, 7 + DX7II_PATCH_DATA_SIZE)), slot: 0 };
  },
  legacySysEx: {
    modelIdByte: 1,
    buildDumpRequest: (ch) => new Uint8Array([240, 67, ch - 1 & 15, 1, CMD_BULK, SUB_SINGLE, 0, 247]),
    validateSysEx: (bytes) => bytes.length >= 6 && bytes[0] === 240 && bytes[1] === 67 && bytes[3] === 1
  }
};
var allYamahaContracts = [
  yamahaDx7Contract,
  yamahaDx7iiContract
];
allYamahaContracts.forEach((c) => {
  const result = validateModelContract(c);
  if (!result.valid) {
    console.error(`\u274C ${c.modelId} validation failed:`, result.errors);
  }
});

// ../ABDShared/Code/BankManager/Contracts/Models/roland-aira-shared.ts
var AIRA_MAIN_PARAM_COUNT = 10;
var AIRA_SLOT_COUNT = 6;
var AIRA_PARAMS_PER_SLOT = 4;
var AIRA_CONDITION_SOURCES = 22;
var AIRA_CONDITION_BYTES_PER_SOURCE = 6;
var AIRA_MAX_CABLES = 64;
var AIRA_PATCH_DATA_SIZE = 1 + AIRA_MAIN_PARAM_COUNT + AIRA_SLOT_COUNT + AIRA_SLOT_COUNT * AIRA_PARAMS_PER_SLOT + 1 + AIRA_MAX_CABLES * 2 + AIRA_CONDITION_SOURCES * AIRA_CONDITION_BYTES_PER_SOURCE;
var AIRA_CATEGORIES = {
  "roland-aira-bitrazer": ["Filter", "Crusher", "Delay", "Custom"],
  "roland-aira-torcido": ["Distortion", "Overdrive", "Custom"],
  "roland-aira-demora": ["Delay", "Buffer", "Custom"],
  "roland-aira-scooper": ["Looper", "Scatter", "Custom"]
};
var AIRA_DEFAULT_CATEGORY = "Custom";
function buildAiraContract(modelId, displayName, modelIdByte, thumbnail) {
  return {
    modelId,
    displayName,
    manufacturer: "Roland",
    icon: "roland-logo.svg",
    thumbnail,
    bankCapacity: 1,
    banksCount: 1,
    programsPerBank: 1,
    getProgramAddress: () => "10 00 00 00",
    parseProgramAddress: (address) => address === "10 00 00 00" ? 0 : null,
    patchDataSize: AIRA_PATCH_DATA_SIZE,
    patchNameMaxLength: 0,
    extractPatchName: () => "",
    categories: AIRA_CATEGORIES[modelId] ?? ["Custom"],
    defaultCategory: AIRA_DEFAULT_CATEGORY,
    compatibleModels: ["roland-aira-bitrazer", "roland-aira-torcido", "roland-aira-demora", "roland-aira-scooper"],
    sysexManufacturerId: [65],
    formatVersion: 1,
    sysexModelId: {
      offset: 6,
      values: [modelIdByte],
      multiByte: [0, 0, 0]
    },
    midiDetection: {
      portPattern: new RegExp(
        modelId.replace("roland-aira-", "") + "|aira",
        "i"
      ),
      displayName: displayName.replace("Roland AIRA ", "")
    },
    midi: {
      defaultChannel: 1,
      defaultDeviceId: 16
    },
    computeChecksum(data) {
      let sum = 0;
      for (const b of data) sum += b;
      return 128 - (sum & 127) & 127;
    },
    verifyChecksum(sysex) {
      if (sysex.length < 14) return false;
      if (sysex[0] !== 240 || sysex[1] !== 65 || sysex[2] !== 16) return false;
      if (sysex[6] !== modelIdByte || sysex[7] !== 18) return false;
      const body = sysex.slice(8, sysex.length - 2);
      const expected = this.computeChecksum(body);
      return sysex[sysex.length - 2] === expected;
    },
    detectHardware(ports) {
      const port = ports.find((p) => new RegExp(modelId.replace("roland-aira-", "") + "|aira", "i").test(p.name || ""));
      return port ? { name: port.name || displayName, inputId: port.id || "", outputId: port.id || "", manufacturer: "Roland", modelId } : null;
    }
  };
}

// ../ABDShared/Code/BankManager/Contracts/Models/roland-aira-bitrazer.ts
var rolandAiraBitrazerContract = buildAiraContract(
  "roland-aira-bitrazer",
  "Roland AIRA Bitrazer",
  21,
  "roland-bitrazer.webp"
);

// ../ABDShared/Code/BankManager/Contracts/Models/roland-aira-torcido.ts
var rolandAiraTorcidoContract = buildAiraContract(
  "roland-aira-torcido",
  "Roland AIRA Torcido",
  22,
  "roland-torcido.webp"
);

// ../ABDShared/Code/BankManager/Contracts/Models/roland-aira-demora.ts
var rolandAiraDemoraContract = buildAiraContract(
  "roland-aira-demora",
  "Roland AIRA Demora",
  23,
  "roland-demora.webp"
);

// ../ABDShared/Code/BankManager/Contracts/Models/roland-aira-scooper.ts
var rolandAiraScooperContract = buildAiraContract(
  "roland-aira-scooper",
  "Roland AIRA Scooper",
  24,
  "roland-scooper.webp"
);

// ../ABDShared/Code/BankManager/Contracts/Models/roland-aira.ts
var allRolandAiraContracts = [
  rolandAiraBitrazerContract,
  rolandAiraTorcidoContract,
  rolandAiraDemoraContract,
  rolandAiraScooperContract
];

// ../ABDShared/Code/BankManager/Contracts/SysEx/orchestration.ts
function letterNumberAddress(index, programsPerBank) {
  const bank = Math.floor(index / programsPerBank);
  const prog = index % programsPerBank + 1;
  return `${String.fromCharCode(65 + bank)}${prog}`;
}
function assemblePatches(contract, inputs, detectedModelId, bankName) {
  if (inputs.length === 0) return null;
  const hardwareIds = expandHardwareIds(contract, detectedModelId);
  const programsPerBank = contract.programsPerBank;
  const patches = inputs.map((input, i) => {
    const address = letterNumberAddress(input.index, programsPerBank);
    const fallbackName = address;
    return {
      name: input.name || fallbackName,
      category: contract.defaultCategory,
      author: "Unknown",
      tags: [],
      notes: "",
      originAddress: address,
      rawData: new Uint8Array(input.rawData),
      hardwareIds: hardwareIds.slice(),
      isFavorite: false,
      creationDate: (/* @__PURE__ */ new Date()).toISOString()
    };
  });
  return {
    modelId: detectedModelId,
    bankName,
    patches,
    warnings: []
  };
}
function expandHardwareIds(contract, modelId) {
  const ids = /* @__PURE__ */ new Set([modelId]);
  for (const id of contract.compatibleModels || []) ids.add(id);
  return Array.from(ids);
}
function toCanonicalSize(raw, size) {
  if (raw.length >= size) return raw.slice(0, size);
  const out = new Uint8Array(size);
  out.set(raw);
  return out;
}
function decodeAsciiName(bytes, maxLen) {
  const end = Math.min(bytes.length, maxLen);
  let name = "";
  for (let i = 0; i < end; i++) {
    const c = bytes[i];
    if (c === 0) break;
    if (c >= 32 && c <= 126) name += String.fromCharCode(c);
  }
  return name.replace(/\s+$/, "").trim();
}

// ../ABDShared/Code/BankManager/Contracts/Models/roland-d50.ts
var D50_BANK_CAPACITY = 64;
var D50_BANKS_COUNT = 8;
var D50_PROGRAMS_PER_BANK = 8;
var D50_PATCH_DATA_SIZE = 448;
var D50_BANK_BASE_ADDR = 32768;
var D50_MAX_DT1_PACKET = 256;
var D50_CHARSET = " ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz1234567890-";
var CATEGORIES10 = ["Keys", "Strings", "Brass", "Pad", "Lead", "Bass", "Mallet", "FX", "Other"];
function decodeD50Name(raw) {
  if (raw.length < 402) return "";
  let name = "";
  for (let i = 384; i < 402; i++) {
    const b = raw[i];
    if (b < D50_CHARSET.length) name += D50_CHARSET[b];
  }
  return name.trim();
}
function encodeD50Addr(addr) {
  return [addr >> 14 & 127, addr >> 7 & 127, addr & 127];
}
function isD50Dt1Frame(msg) {
  return msg.length >= 11 && msg[0] === 240 && msg[1] === 65 && msg[3] === 20 && msg[4] === 18 && msg[msg.length - 1] === 247;
}
function buildDt1Packet(addr, data, deviceId) {
  const [aa, bb, cc] = encodeD50Addr(addr);
  const body = new Uint8Array(3 + data.length);
  body[0] = aa;
  body[1] = bb;
  body[2] = cc;
  body.set(data, 3);
  const csum = yamahaChecksum(body);
  const out = new Uint8Array(5 + body.length + 2);
  out[0] = 240;
  out[1] = 65;
  out[2] = deviceId & 15;
  out[3] = 20;
  out[4] = 18;
  out.set(body, 5);
  out[out.length - 2] = csum;
  out[out.length - 1] = 247;
  return out;
}
function buildLinearPatchPackets(addr, patch448, deviceId) {
  const canonical = toCanonicalSize(patch448, D50_PATCH_DATA_SIZE).map((b) => b & 127);
  const packets = [];
  for (let off = 0; off < canonical.length; off += D50_MAX_DT1_PACKET) {
    const chunk = canonical.subarray(off, Math.min(off + D50_MAX_DT1_PACKET, canonical.length));
    packets.push(buildDt1Packet(addr + off, chunk, deviceId));
  }
  return packets;
}
function parseD50Stream(data) {
  const msgs = splitSysexMessages(data).filter(isD50Dt1Frame);
  if (msgs.length === 0) return [];
  const bankSize = D50_BANK_CAPACITY * D50_PATCH_DATA_SIZE;
  const bankMem = new Uint8Array(bankSize);
  const bankTouched = new Uint8Array(D50_BANK_CAPACITY);
  const tempMem = new Uint8Array(D50_PATCH_DATA_SIZE);
  let hasTemp = false;
  for (const msg of msgs) {
    const body = msg.subarray(5, msg.length - 2);
    if (msg[msg.length - 2] !== yamahaChecksum(body)) continue;
    const addr = body[0] << 14 | body[1] << 7 | body[2];
    const payload = body.subarray(3);
    if (addr >= D50_BANK_BASE_ADDR) {
      const relStart = addr - D50_BANK_BASE_ADDR;
      for (let i = 0; i < payload.length; i++) {
        const pos = relStart + i;
        if (pos >= 0 && pos < bankSize) {
          bankMem[pos] = payload[i];
          bankTouched[Math.floor(pos / D50_PATCH_DATA_SIZE)] = 1;
        }
      }
    } else if (addr < D50_PATCH_DATA_SIZE) {
      for (let i = 0; i < payload.length && addr + i < D50_PATCH_DATA_SIZE; i++) {
        tempMem[addr + i] = payload[i];
        hasTemp = true;
      }
    }
  }
  const results = [];
  for (let s = 0; s < D50_BANK_CAPACITY; s++) {
    if (bankTouched[s]) {
      const start = s * D50_PATCH_DATA_SIZE;
      results.push({ rawData: bankMem.slice(start, start + D50_PATCH_DATA_SIZE), slot: s });
    }
  }
  if (results.length === 0 && hasTemp) {
    results.push({ rawData: tempMem.slice(), slot: 0 });
  }
  return results;
}
var rolandD50Contract = {
  modelId: "roland-d50",
  displayName: "Roland D-50 / D-550",
  manufacturer: "Roland",
  icon: "roland-logo.svg",
  thumbnail: "roland-d50.webp",
  bankCapacity: D50_BANK_CAPACITY,
  banksCount: D50_BANKS_COUNT,
  programsPerBank: D50_PROGRAMS_PER_BANK,
  getProgramAddress: (idx) => `${Math.floor(idx / 8) + 1}${idx % 8 + 1}`,
  parseProgramAddress: (address) => {
    const num = address.match(/^([1-8])([1-8])$/);
    if (num) return (Number(num[1]) - 1) * 8 + (Number(num[2]) - 1);
    const alpha = address.match(/^([A-Ha-h])([1-8])$/);
    if (alpha) return (alpha[1].toUpperCase().charCodeAt(0) - 65) * 8 + (Number(alpha[2]) - 1);
    return null;
  },
  patchDataSize: D50_PATCH_DATA_SIZE,
  patchNameMaxLength: 18,
  extractPatchName: decodeD50Name,
  categories: CATEGORIES10,
  defaultCategory: "Pad",
  compatibleModels: [],
  sysexManufacturerId: [65],
  formatVersion: 1,
  sysexModelId: { offset: 3, values: [20] },
  midiDetection: { portPattern: /d-?50|d-?550|la-?50/i, displayName: "Roland D-50" },
  midi: { defaultChannel: 1, defaultDeviceId: 0 },
  supportsEditBuffer: true,
  interMessageDelayMs: 25,
  dumpTimeoutMs: 3500,
  computeChecksum: (data) => yamahaChecksum(data),
  verifyChecksum: (sysex) => {
    const msgs = splitSysexMessages(sysex).filter(isD50Dt1Frame);
    return msgs.length > 0 && msgs.every((m) => m[m.length - 2] === yamahaChecksum(m.subarray(5, m.length - 2)));
  },
  buildPatchSysEx(rawData, slot, channel) {
    const s = Math.max(0, Math.min(D50_BANK_CAPACITY - 1, slot));
    const packets = buildLinearPatchPackets(D50_BANK_BASE_ADDR + s * D50_PATCH_DATA_SIZE, rawData, Math.max(0, channel - 1));
    const total = packets.reduce((acc, p) => acc + p.length, 0);
    const out = new Uint8Array(total);
    for (let off = 0, i = 0; i < packets.length; off += packets[i].length, i++) out.set(packets[i], off);
    return out;
  },
  parsePatchSysEx: (sysex) => parseD50Stream(sysex)[0] ?? null,
  buildDumpRequest: (slot, channel) => {
    const addr = slot === "all" ? D50_BANK_BASE_ADDR : D50_BANK_BASE_ADDR + slot * D50_PATCH_DATA_SIZE;
    const len = slot === "all" ? D50_BANK_CAPACITY * D50_PATCH_DATA_SIZE : D50_PATCH_DATA_SIZE;
    const [aa, bb, cc] = encodeD50Addr(addr);
    const [la, lb, lc] = encodeD50Addr(len);
    const body = new Uint8Array([aa, bb, cc, la, lb, lc]);
    return new Uint8Array([240, 65, Math.max(0, channel - 1) & 15, 20, 17, ...body, yamahaChecksum(body), 247]);
  },
  parseDumpResponse: parseD50Stream,
  parseFile: (data) => {
    const parsed = parseD50Stream(data);
    return parsed.length > 0 ? assemblePatches(rolandD50Contract, parsed.map((p) => ({ rawData: p.rawData, index: p.slot, name: decodeD50Name(p.rawData) })), "roland-d50", "Roland D-50 Bank") : null;
  },
  serializeFile(patches, options) {
    const frames = patches.map((p) => rolandD50Contract.buildPatchSysEx(p.rawData, p.slot, options.midiChannel));
    const out = new Uint8Array(frames.reduce((n, f) => n + f.length, 0));
    for (let off = 0, i = 0; i < frames.length; off += frames[i].length, i++) out.set(frames[i], off);
    return out;
  }
};
var allRolandD50Contracts = [rolandD50Contract];

// ../ABDShared/Code/BankManager/Contracts/Models/roland-cm32.ts
var CM32_BANK_CAPACITY = 64;
var CM32_TIMBRE_SIZE = 246;
var CM32_SLOT_STRIDE = 256;
var CATEGORIES11 = ["Keys", "Strings", "Brass", "Pad", "Lead", "Bass", "Mallet", "FX", "Other"];
function decodeCm32Name(raw) {
  if (raw.length < 10) return "";
  let name = "";
  for (let i = 0; i < 10; i++) name += raw[i] >= 32 && raw[i] < 127 ? String.fromCharCode(raw[i]) : " ";
  return name.trim();
}
function isCm32Dt1Frame(msg) {
  return msg.length >= 11 && msg[0] === 240 && msg[1] === 65 && msg[3] === 22 && msg[4] === 18 && msg[msg.length - 1] === 247;
}
function parseCm32Stream(data, acceptAllTouched = false) {
  const msgs = splitSysexMessages(data).filter(isCm32Dt1Frame);
  if (msgs.length === 0) return [];
  const bank = new Uint8Array(CM32_BANK_CAPACITY * CM32_SLOT_STRIDE);
  const touched = new Uint8Array(CM32_BANK_CAPACITY);
  const temp = new Uint8Array(CM32_SLOT_STRIDE);
  let hasTemp = false;
  for (const msg of msgs) {
    const body = msg.subarray(5, msg.length - 2);
    if (msg[msg.length - 2] !== yamahaChecksum(body)) continue;
    const aa = body[0], linOff = body[1] << 7 | body[2], payload = body.subarray(3);
    if (aa === 8) {
      for (let i = 0; i < payload.length && linOff + i < bank.length; i++) {
        bank[linOff + i] = payload[i];
        touched[linOff + i >> 8] = 1;
      }
    } else if (aa === 2 || aa === 4) {
      const off = linOff & 255;
      for (let i = 0; i < payload.length && off + i < CM32_SLOT_STRIDE; i++) {
        temp[off + i] = payload[i];
        hasTemp = true;
      }
    }
  }
  const singleOrExplicit = acceptAllTouched || msgs.length === 1;
  const res = [];
  for (let s = 0; s < CM32_BANK_CAPACITY; s++) {
    if (touched[s] && (singleOrExplicit || (bank[s * CM32_SLOT_STRIDE + 12] & 15) !== 0)) {
      res.push({ rawData: bank.slice(s * CM32_SLOT_STRIDE, s * CM32_SLOT_STRIDE + CM32_TIMBRE_SIZE), slot: s });
    }
  }
  if (res.length === 0 && hasTemp) res.push({ rawData: temp.slice(0, CM32_TIMBRE_SIZE), slot: 0 });
  return res;
}
var rolandCm32Contract = {
  modelId: "roland-cm32",
  displayName: "Roland CM-32L / MT-32",
  manufacturer: "Roland",
  icon: "roland-logo.svg",
  thumbnail: "roland-cm32.webp",
  bankCapacity: CM32_BANK_CAPACITY,
  banksCount: 8,
  programsPerBank: 8,
  getProgramAddress: (idx) => `${Math.floor(idx / 8) + 1}${idx % 8 + 1}`,
  parseProgramAddress: (address) => {
    const num = address.match(/^([1-8])([1-8])$/);
    return num ? (Number(num[1]) - 1) * 8 + (Number(num[2]) - 1) : null;
  },
  patchDataSize: CM32_TIMBRE_SIZE,
  patchNameMaxLength: 10,
  extractPatchName: decodeCm32Name,
  categories: CATEGORIES11,
  defaultCategory: "Keys",
  compatibleModels: [],
  sysexManufacturerId: [65],
  formatVersion: 1,
  sysexModelId: { offset: 3, values: [22] },
  midiDetection: { portPattern: /cm-?32|mt-?32|lapc/i, displayName: "Roland CM-32L" },
  midi: { defaultChannel: 1, defaultDeviceId: 16 },
  supportsEditBuffer: true,
  interMessageDelayMs: 50,
  dumpTimeoutMs: 4e3,
  computeChecksum: (data) => yamahaChecksum(data),
  verifyChecksum: (sysex) => {
    const msgs = splitSysexMessages(sysex).filter(isCm32Dt1Frame);
    return msgs.length > 0 && msgs.every((m) => m[m.length - 2] === yamahaChecksum(m.subarray(5, m.length - 2)));
  },
  buildPatchSysEx(rawData, slot, channel) {
    const s = Math.max(0, Math.min(CM32_BANK_CAPACITY - 1, slot));
    const aa = 8 + (s * 2 >> 7), bb = s * 2 & 127;
    const payload = new Uint8Array(CM32_SLOT_STRIDE);
    payload.set(toCanonicalSize(rawData, CM32_TIMBRE_SIZE).map((b) => b & 127), 0);
    const body = new Uint8Array(3 + CM32_SLOT_STRIDE);
    body[0] = aa;
    body[1] = bb;
    body[2] = 0;
    body.set(payload, 3);
    return new Uint8Array([240, 65, Math.max(0, channel - 1) & 15, 22, 18, ...body, yamahaChecksum(body), 247]);
  },
  parsePatchSysEx: (sysex) => parseCm32Stream(sysex, true)[0] ?? null,
  buildDumpRequest: (slot, channel) => {
    const s = slot === "all" ? 0 : Math.max(0, Math.min(CM32_BANK_CAPACITY - 1, slot));
    const aa = 8 + (s * 2 >> 7), bb = s * 2 & 127;
    const la = slot === "all" ? 1 : 0, lb = slot === "all" ? 0 : 2, lc = 0;
    const body = new Uint8Array([aa, bb, 0, la, lb, lc]);
    return new Uint8Array([240, 65, Math.max(0, channel - 1) & 15, 22, 17, ...body, yamahaChecksum(body), 247]);
  },
  parseDumpResponse: parseCm32Stream,
  parseFile: (data) => {
    const parsed = parseCm32Stream(data);
    return parsed.length > 0 ? assemblePatches(rolandCm32Contract, parsed.map((p) => ({ rawData: p.rawData, index: p.slot, name: decodeCm32Name(p.rawData) })), "roland-cm32", "Roland CM-32L Bank") : null;
  },
  serializeFile(patches, options) {
    const frames = patches.map((p) => rolandCm32Contract.buildPatchSysEx(p.rawData, p.slot, options.midiChannel));
    const out = new Uint8Array(frames.reduce((n, f) => n + f.length, 0));
    for (let off = 0, i = 0; i < frames.length; off += frames[i].length, i++) out.set(frames[i], off);
    return out;
  }
};
var allRolandCm32Contracts = [rolandCm32Contract];

// ../ABDShared/Contracts/boss_dr5.json
var boss_dr5_default = {
  schemaVersion: "2.0",
  id: "boss_dr5",
  aliases: ["boss-dr5", "dr5", "boss-dr-5"],
  displayName: "Boss DR-5 Dr. Rhythm Section",
  description: "Boss DR-5 4-track programmable rhythm/bass/guitar/keys GS sound module (1993, Roland 41h GS NRPN/DT1 compatible).",
  deviceType: "AUTOMATED_MIDI_CC",
  category: "Drum Machine / Sound Module",
  brand: "Boss",
  brandLogo: "brands/boss-logo.svg",
  modelImage: "",
  midiIdentification: {
    manufacturer: "Roland",
    manufacturerIdHex: "41",
    model: "DR-5",
    modelIdHex: "42",
    familyIdHex: "3B 00",
    autoDetectSysEx: "F0 7E 7F 06 01 F7",
    portNameMatches: ["DR-5", "DR5"]
  },
  lifecycle: {
    preSessionSetup: [
      { description: "All Sound Off", method: "MIDI_CC", controlNumber: 120, normalizedValue: 0, settlingDelayMs: 30 },
      { description: "Reset All Controllers", method: "MIDI_CC", controlNumber: 121, normalizedValue: 0, settlingDelayMs: 30 },
      { description: "Zero Reverb Send (CC91 = 0)", method: "MIDI_CC", controlNumber: 91, normalizedValue: 0, settlingDelayMs: 20 }
    ],
    postSessionTeardown: [
      { description: "All Sound Off Post-Session", method: "MIDI_CC", controlNumber: 120, normalizedValue: 0, settlingDelayMs: 20 }
    ]
  },
  functions: [
    {
      id: "dr5_voice_channel",
      name: "DR-5 Track Volume, Pan & Reverb/Chorus",
      blockType: "AmplitudeGain",
      suggestedStimulus: "GATE_PULSE",
      routingGuide: {
        stimulusOutput: "MIDI Notes Ch 10 (Drums) & Ch 1..4 (Bass/Keys/Guitar)",
        responseInput: "Boss DR-5 Output L/R -> Audio Interface In 1/2",
        notes: "Supports standard MIDI CC 7/10/91/93 and GS Drum Key NRPNs (CC99=24,26,28,29)."
      },
      controls: [
        { index: 1, name: "Track Level", semanticRole: "PartVolume", type: "Knob", controlMethod: "MIDI_CC", cc: 7, minVal: 0, maxVal: 127, defaultVal: 100, unit: "midi" },
        { index: 2, name: "Track Pan", semanticRole: "PartPan", type: "Knob", controlMethod: "MIDI_CC", cc: 10, minVal: 0, maxVal: 127, defaultVal: 64, unit: "midi" },
        { index: 3, name: "Reverb Depth", semanticRole: "PartReverbSend", type: "Knob", controlMethod: "MIDI_CC", cc: 91, minVal: 0, maxVal: 127, defaultVal: 0, unit: "midi" }
      ]
    },
    {
      id: "dr5_gs_drum_nrpn",
      name: "DR-5 GS Drum Kit Per-Key NRPN (Pitch / Level / Pan / Reverb)",
      blockType: "SpectrumFilter",
      suggestedStimulus: "GATE_PULSE",
      routingGuide: {
        stimulusOutput: "MIDI Ch 10 Note + NRPN (CC99 -> CC98=DrumKey -> CC6=Value)",
        responseInput: "Boss DR-5 Output L/R -> Audio Interface In 1/2",
        notes: "GS/SC-55 Drum NRPNs: CC99=24 Pitch Coarse, CC99=26 TVA Level, CC99=28 Panpot, CC99=29 Reverb Send."
      },
      controls: [
        { index: 1, name: "Drum Pitch Coarse", semanticRole: "DrumKeyPitch", type: "Knob", controlMethod: "NRPN", nrpn: 3072, minVal: 0, maxVal: 127, defaultVal: 64, unit: "step" },
        { index: 2, name: "Drum TVA Level", semanticRole: "DrumKeyLevel", type: "Knob", controlMethod: "NRPN", nrpn: 3328, minVal: 0, maxVal: 127, defaultVal: 127, unit: "midi" },
        { index: 3, name: "Drum Panpot", semanticRole: "DrumKeyPan", type: "Knob", controlMethod: "NRPN", nrpn: 3584, minVal: 0, maxVal: 127, defaultVal: 64, unit: "step" },
        { index: 4, name: "Drum Reverb Send", semanticRole: "DrumKeyReverbSend", type: "Knob", controlMethod: "NRPN", nrpn: 3712, minVal: 0, maxVal: 127, defaultVal: 40, unit: "midi" }
      ]
    }
  ],
  bankManagement: {
    bankCapacity: 256,
    banksCount: 2,
    programsPerBank: 128,
    patchDataSize: 64,
    patchNameMaxLength: 12,
    categories: ["DrumKit", "Bass", "Guitar", "Keys", "Synth", "Perc", "SFX", "Other"],
    defaultCategory: "DrumKit",
    addressingFormat: "BANK_PATCH",
    compatibleModels: ["roland-sc55", "roland-mc303"],
    sysexProtocol: {
      manufacturerIdHex: "41",
      modelIdByteHex: "42",
      dumpCommandHex: "12",
      requestCommandHex: "11",
      checksumAlgorithm: "ROLAND_7BIT",
      encoding: "7_TO_8_BIT",
      supportsEditBuffer: true,
      interMessageDelayMs: 25,
      dumpTimeoutMs: 3500,
      midiDefaultChannel: 10,
      midiDefaultDeviceIdHex: "10",
      portNameMatches: ["DR-5", "DR5"]
    }
  }
};

// ../ABDShared/Contracts/roland_mc303.json
var roland_mc303_default = {
  schemaVersion: "2.0",
  id: "roland_mc303",
  aliases: ["roland-mc303", "mc303", "roland-mc-303"],
  displayName: "Roland MC-303 Groovebox",
  description: "Roland MC-303 Groovebox (1996, TC6116AF, Sound Module mode) - NRPN + DT1 SysEx profile.",
  deviceType: "AUTOMATED_NRPN",
  category: "Groovebox / Rompler",
  brand: "Roland",
  brandLogo: "brands/roland-logo.svg",
  modelImage: "",
  midiIdentification: {
    manufacturer: "Roland",
    manufacturerIdHex: "41",
    model: "MC-303",
    modelIdHex: "00 03",
    familyIdHex: "46 00",
    autoDetectSysEx: "F0 7E 7F 06 01 F7",
    portNameMatches: ["MC-303", "MC303"]
  },
  lifecycle: {
    preSessionSetup: [
      { description: "All Sound Off", method: "MIDI_CC", controlNumber: 120, normalizedValue: 0, settlingDelayMs: 30 },
      { description: "Reset All Controllers", method: "MIDI_CC", controlNumber: 121, normalizedValue: 0, settlingDelayMs: 30 },
      { description: "Disable Reverb Send (CC91 = 0)", method: "MIDI_CC", controlNumber: 91, normalizedValue: 0, settlingDelayMs: 20 },
      { description: "Disable Chorus Send (CC93 = 0)", method: "MIDI_CC", controlNumber: 93, normalizedValue: 0, settlingDelayMs: 20 }
    ],
    postSessionTeardown: [
      { description: "All Sound Off Post-Session", method: "MIDI_CC", controlNumber: 120, normalizedValue: 0, settlingDelayMs: 20 }
    ]
  },
  functions: [
    {
      id: "tvf_filter",
      name: "Time-Variant Filter (TVF)",
      blockType: "SpectrumFilter",
      suggestedStimulus: "LOG_SINE_SWEEP",
      routingGuide: {
        stimulusOutput: "MIDI Note / Tone (Sound Module Mode, Ch 1)",
        responseInput: "MC-303 Mix Out L/R -> Audio Interface In 1/2",
        notes: "Strict NRPN order: CC99=1 -> CC98=32/33 -> CC6=14..114."
      },
      controls: [
        { index: 1, name: "TVF Cutoff Freq", semanticRole: "FilterCutoff", type: "Knob", controlMethod: "NRPN", nrpn: 160, minVal: 14, maxVal: 114, defaultVal: 64, unit: "step" },
        { index: 2, name: "TVF Resonance", semanticRole: "FilterResonance", type: "Knob", controlMethod: "NRPN", nrpn: 161, minVal: 14, maxVal: 114, defaultVal: 64, unit: "step" }
      ]
    },
    {
      id: "tva_tvf_envelope",
      name: "TVA & TVF Envelope (Attack / Decay / Release)",
      blockType: "TimeDynamic",
      suggestedStimulus: "GATE_PULSE",
      routingGuide: {
        stimulusOutput: "MIDI Note On/Off (Ch 1)",
        responseInput: "MC-303 Mix Out L/R -> Audio Interface In 1/2",
        notes: "NRPN MSB=1 (CC99=1), LSB=99 (Attack), 100 (Decay), 102 (Release)."
      },
      controls: [
        { index: 1, name: "Env Attack Time", semanticRole: "AmpEnvAttack", type: "Knob", controlMethod: "NRPN", nrpn: 227, minVal: 14, maxVal: 114, defaultVal: 64, unit: "step" },
        { index: 2, name: "Env Decay Time", semanticRole: "AmpEnvDecay", type: "Knob", controlMethod: "NRPN", nrpn: 228, minVal: 14, maxVal: 114, defaultVal: 64, unit: "step" },
        { index: 3, name: "Env Release Time", semanticRole: "AmpEnvRelease", type: "Knob", controlMethod: "NRPN", nrpn: 230, minVal: 14, maxVal: 114, defaultVal: 64, unit: "step" }
      ]
    },
    {
      id: "vibrato_lfo",
      name: "Vibrato LFO (Rate / Depth / Delay)",
      blockType: "CyclicModulator",
      suggestedStimulus: "SUSTAINED_NOTE",
      routingGuide: {
        stimulusOutput: "MIDI Note On (Ch 1)",
        responseInput: "MC-303 Mix Out L/R -> Audio Interface In 1/2",
        notes: "NRPN MSB=1 (CC99=1), LSB=8 (Rate), 9 (Depth), 10 (Delay)."
      },
      controls: [
        { index: 1, name: "Vibrato Rate", semanticRole: "Lfo1Rate", type: "Knob", controlMethod: "NRPN", nrpn: 136, minVal: 14, maxVal: 114, defaultVal: 64, unit: "step" },
        { index: 2, name: "Vibrato Depth", semanticRole: "Lfo1Depth", type: "Knob", controlMethod: "NRPN", nrpn: 137, minVal: 14, maxVal: 114, defaultVal: 64, unit: "step" },
        { index: 3, name: "Vibrato Delay", semanticRole: "Lfo1Delay", type: "Knob", controlMethod: "NRPN", nrpn: 138, minVal: 14, maxVal: 114, defaultVal: 64, unit: "step" }
      ]
    },
    {
      id: "fx_sends",
      name: "Part Mixer, Effect Sends & Drum Kit NRPN",
      blockType: "AmplitudeGain",
      suggestedStimulus: "DIRAC_IMPULSE",
      routingGuide: {
        stimulusOutput: "MIDI Note On (Ch 1 / Ch 10)",
        responseInput: "MC-303 Mix Out L/R -> Audio Interface In 1/2",
        notes: "Part Mixer: CC7 Volume, CC10 Pan, CC91 Reverb, CC93 Chorus. Drum Kit per-key NRPN: CC99=24 Pitch, 26 Level, 28 Pan, 29 Reverb, 30 Chorus (CC98=key 11..118)."
      },
      controls: [
        { index: 1, name: "Part Volume", semanticRole: "PartVolume", type: "Knob", controlMethod: "MIDI_CC", cc: 7, minVal: 0, maxVal: 127, defaultVal: 100, unit: "midi" },
        { index: 2, name: "Part Pan", semanticRole: "PartPan", type: "Knob", controlMethod: "MIDI_CC", cc: 10, minVal: 0, maxVal: 127, defaultVal: 64, unit: "midi" },
        { index: 3, name: "Reverb Depth", semanticRole: "PartReverbSend", type: "Knob", controlMethod: "MIDI_CC", cc: 91, minVal: 0, maxVal: 127, defaultVal: 0, unit: "midi" },
        { index: 4, name: "Chorus Depth", semanticRole: "PartChorusSend", type: "Knob", controlMethod: "MIDI_CC", cc: 93, minVal: 0, maxVal: 127, defaultVal: 0, unit: "midi" },
        { index: 5, name: "Drum Pitch Coarse", semanticRole: "DrumKeyPitch", type: "Knob", controlMethod: "NRPN", nrpn: 3072, minVal: 0, maxVal: 127, defaultVal: 64, unit: "step" },
        { index: 6, name: "Drum TVA Level", semanticRole: "DrumKeyLevel", type: "Knob", controlMethod: "NRPN", nrpn: 3328, minVal: 0, maxVal: 127, defaultVal: 127, unit: "midi" },
        { index: 7, name: "Drum Panpot", semanticRole: "DrumKeyPan", type: "Knob", controlMethod: "NRPN", nrpn: 3584, minVal: 0, maxVal: 127, defaultVal: 64, unit: "step" },
        { index: 8, name: "Drum Reverb Send", semanticRole: "DrumKeyReverbSend", type: "Knob", controlMethod: "NRPN", nrpn: 3712, minVal: 0, maxVal: 127, defaultVal: 40, unit: "midi" },
        { index: 9, name: "Drum Chorus Send", semanticRole: "DrumKeyChorusSend", type: "Knob", controlMethod: "NRPN", nrpn: 3840, minVal: 0, maxVal: 127, defaultVal: 0, unit: "midi" }
      ]
    }
  ],
  bankManagement: {
    bankCapacity: 448,
    banksCount: 7,
    programsPerBank: 64,
    patchDataSize: 64,
    patchNameMaxLength: 12,
    categories: ["Bass", "Lead", "Pad", "Synth", "Acid", "DrumKit", "Perc", "Other"],
    defaultCategory: "Synth",
    addressingFormat: "BANK_PATCH",
    compatibleModels: ["boss-dr5", "roland-sc55", "roland-d2"],
    sysexProtocol: {
      manufacturerIdHex: "41",
      modelIdByteHex: "00",
      modelIdByteMultiHex: "03",
      dumpCommandHex: "12",
      requestCommandHex: "11",
      checksumAlgorithm: "ROLAND_7BIT",
      encoding: "7_TO_8_BIT",
      supportsEditBuffer: true,
      interMessageDelayMs: 25,
      dumpTimeoutMs: 3500,
      midiDefaultChannel: 1,
      midiDefaultDeviceIdHex: "10",
      portNameMatches: ["MC-303", "MC303"]
    }
  }
};

// ../ABDShared/Contracts/roland_d2.json
var roland_d2_default = {
  schemaVersion: "2.0",
  id: "roland_d2",
  aliases: ["roland-d2", "d2", "roland-d-2", "mc505"],
  displayName: "Roland D-2 Groovebox (MC-505 Engine)",
  description: "Roland D-2 / MC-505 4-Partial Structured Groove Engine (TVF multimode, 10 ring/booster structures, per-key drum edit).",
  deviceType: "AUTOMATED_NRPN",
  category: "Groovebox / Rompler",
  brand: "Roland",
  brandLogo: "brands/roland-logo.svg",
  modelImage: "",
  midiIdentification: {
    manufacturer: "Roland",
    manufacturerIdHex: "41",
    model: "D-2",
    modelIdHex: "00 0B",
    autoDetectSysEx: "F0 7E 7F 06 01 F7",
    portNameMatches: ["D-2", "MC-505", "JX-305"]
  },
  lifecycle: {
    preSessionSetup: [
      { description: "All Sound Off", method: "MIDI_CC", controlNumber: 120, normalizedValue: 0, settlingDelayMs: 30 },
      { description: "Reset All Controllers", method: "MIDI_CC", controlNumber: 121, normalizedValue: 0, settlingDelayMs: 30 }
    ],
    postSessionTeardown: [
      { description: "All Sound Off", method: "MIDI_CC", controlNumber: 120, normalizedValue: 0, settlingDelayMs: 20 }
    ]
  },
  functions: [
    {
      id: "d2_tvf",
      name: "Multimode TVF (Cutoff & Resonance)",
      blockType: "SpectrumFilter",
      suggestedStimulus: "LOG_SINE_SWEEP",
      routingGuide: {
        stimulusOutput: "MIDI Ch 1..7 / Ch 10 Drums",
        responseInput: "Roland D-2 Line Out L/R -> Audio Interface In 1/2",
        notes: "CC74 Cutoff / CC71 Resonance or NRPN MSB=1 LSB=32/33."
      },
      controls: [
        { index: 1, name: "TVF Cutoff", semanticRole: "FilterCutoff", type: "Knob", controlMethod: "MIDI_CC", cc: 74, minVal: 0, maxVal: 127, defaultVal: 64, unit: "midi" },
        { index: 2, name: "TVF Resonance", semanticRole: "FilterResonance", type: "Knob", controlMethod: "MIDI_CC", cc: 71, minVal: 0, maxVal: 127, defaultVal: 64, unit: "midi" }
      ]
    },
    {
      id: "d2_env",
      name: "TVA / TVF Envelope Offset",
      blockType: "TimeDynamic",
      suggestedStimulus: "GATE_PULSE",
      controls: [
        { index: 1, name: "Attack Time", semanticRole: "AmpEnvAttack", type: "Knob", controlMethod: "MIDI_CC", cc: 73, minVal: 0, maxVal: 127, defaultVal: 64, unit: "midi" },
        { index: 2, name: "Decay Time", semanticRole: "AmpEnvDecay", type: "Knob", controlMethod: "MIDI_CC", cc: 75, minVal: 0, maxVal: 127, defaultVal: 64, unit: "midi" },
        { index: 3, name: "Release Time", semanticRole: "AmpEnvRelease", type: "Knob", controlMethod: "MIDI_CC", cc: 72, minVal: 0, maxVal: 127, defaultVal: 64, unit: "midi" }
      ]
    }
  ],
  bankManagement: {
    bankCapacity: 256,
    banksCount: 2,
    programsPerBank: 128,
    patchDataSize: 128,
    patchNameMaxLength: 12,
    categories: ["Bass", "Lead", "Pad", "Synth", "Motion", "DrumKit", "FX", "Other"],
    defaultCategory: "Synth",
    addressingFormat: "BANK_PATCH",
    compatibleModels: ["roland-mc303"],
    sysexProtocol: {
      manufacturerIdHex: "41",
      modelIdByteHex: "00",
      modelIdByteMultiHex: "0B",
      dumpCommandHex: "12",
      requestCommandHex: "11",
      checksumAlgorithm: "ROLAND_7BIT",
      encoding: "7_TO_8_BIT",
      supportsEditBuffer: true,
      interMessageDelayMs: 20,
      dumpTimeoutMs: 3500,
      midiDefaultChannel: 1,
      midiDefaultDeviceIdHex: "10",
      portNameMatches: ["D-2", "MC-505", "JX-305"]
    }
  }
};

// ../ABDShared/Contracts/roland_sc55.json
var roland_sc55_default = {
  schemaVersion: "2.0",
  id: "roland_sc55",
  aliases: ["roland-sc55", "sc55", "roland-sc-55", "sc55mk2"],
  displayName: "Roland SC-55 / SC-55mkII Sound Canvas",
  description: "Roland GS 16-part Sound Canvas wavetable module (TC6116AF, Model ID 42h, DT1 F0 41 dev 42 12).",
  deviceType: "AUTOMATED_NRPN",
  category: "Sound Module / Rompler",
  brand: "Roland",
  brandLogo: "brands/roland-logo.svg",
  modelImage: "",
  midiIdentification: {
    manufacturer: "Roland",
    manufacturerIdHex: "41",
    model: "SC-55",
    modelIdHex: "42",
    sysexHeaderHex: "41 10 42 12",
    autoDetectSysEx: "F0 7E 7F 06 01 F7",
    portNameMatches: ["SC-55", "Sound Canvas", "SC55"]
  },
  lifecycle: {
    preSessionSetup: [
      { description: "GS Reset SysEx", method: "SYSEX_RAW", sysexHexPayload: "F0 41 10 42 12 40 00 7F 00 41 F7", settlingDelayMs: 120 },
      { description: "All Sound Off", method: "MIDI_CC", controlNumber: 120, normalizedValue: 0, settlingDelayMs: 30 }
    ],
    postSessionTeardown: [
      { description: "All Sound Off", method: "MIDI_CC", controlNumber: 120, normalizedValue: 0, settlingDelayMs: 20 }
    ]
  },
  functions: [
    {
      id: "sc55_tvf",
      name: "GS TVF Filter (NRPN MSB=1)",
      blockType: "SpectrumFilter",
      suggestedStimulus: "LOG_SINE_SWEEP",
      controls: [
        { index: 1, name: "TVF Cutoff", semanticRole: "FilterCutoff", type: "Knob", controlMethod: "NRPN", nrpn: 160, minVal: 14, maxVal: 114, defaultVal: 64, unit: "step" },
        { index: 2, name: "TVF Resonance", semanticRole: "FilterResonance", type: "Knob", controlMethod: "NRPN", nrpn: 161, minVal: 14, maxVal: 114, defaultVal: 64, unit: "step" }
      ]
    },
    {
      id: "sc55_env",
      name: "GS TVA/TVF Envelope (NRPN MSB=1)",
      blockType: "TimeDynamic",
      suggestedStimulus: "GATE_PULSE",
      controls: [
        { index: 1, name: "Attack Time", semanticRole: "AmpEnvAttack", type: "Knob", controlMethod: "NRPN", nrpn: 227, minVal: 14, maxVal: 114, defaultVal: 64, unit: "step" },
        { index: 2, name: "Decay Time", semanticRole: "AmpEnvDecay", type: "Knob", controlMethod: "NRPN", nrpn: 228, minVal: 14, maxVal: 114, defaultVal: 64, unit: "step" },
        { index: 3, name: "Release Time", semanticRole: "AmpEnvRelease", type: "Knob", controlMethod: "NRPN", nrpn: 230, minVal: 14, maxVal: 114, defaultVal: 64, unit: "step" }
      ]
    }
  ],
  bankManagement: {
    bankCapacity: 256,
    banksCount: 2,
    programsPerBank: 128,
    patchDataSize: 64,
    patchNameMaxLength: 12,
    categories: ["Keys", "Bass", "Strings", "Brass", "Lead", "Pad", "DrumKit", "Other"],
    defaultCategory: "Keys",
    addressingFormat: "BANK_PATCH",
    compatibleModels: ["boss-dr5", "roland-mc303"],
    sysexProtocol: {
      manufacturerIdHex: "41",
      modelIdByteHex: "42",
      dumpCommandHex: "12",
      requestCommandHex: "11",
      checksumAlgorithm: "ROLAND_7BIT",
      encoding: "7_TO_8_BIT",
      supportsEditBuffer: true,
      interMessageDelayMs: 25,
      dumpTimeoutMs: 3500,
      midiDefaultChannel: 1,
      midiDefaultDeviceIdHex: "10",
      portNameMatches: ["SC-55", "Sound Canvas", "SC55"]
    }
  }
};

// ../ABDShared/Contracts/abd_mcx0x.json
var abd_mcx0x_default = {
  schemaVersion: "2.0",
  id: "abd_mcx0x",
  aliases: ["abd-mcx0x", "abdmcx0x"],
  displayName: "ABD MCX0X (Structured Groove-Rompler)",
  description: "ABDSynths 4-Partial Structured Groove-Rompler & Hardware Mirror software synth. Supports native .abdrompler JSON banks and contract-driven DT1/NRPN hardware synchronization.",
  deviceType: "MOCK_DSP",
  category: "Groovebox / Rompler",
  brand: "ABDSynths",
  brandLogo: "",
  modelImage: "",
  isSoftsynth: true,
  midiIdentification: {
    manufacturer: "ABDSynths",
    manufacturerIdHex: "7D",
    model: "MCX0X",
    modelIdHex: "0B",
    sysexHeaderHex: "7D 0B",
    portNameMatches: []
  },
  bankManagement: {
    bankCapacity: 256,
    banksCount: 4,
    programsPerBank: 64,
    patchDataSize: 128,
    patchNameMaxLength: 16,
    categories: ["Bass", "Lead", "Pad", "Synth", "Acid", "DrumKit", "Perc", "Other"],
    defaultCategory: "Synth",
    addressingFormat: "BANK_PATCH",
    compatibleModels: ["boss-dr5", "roland-mc303", "roland-d2", "roland-sc55"],
    sysexProtocol: {
      manufacturerIdHex: "7D",
      modelIdByteHex: "0B",
      dumpCommandHex: "12",
      requestCommandHex: "11",
      checksumAlgorithm: "ROLAND_7BIT",
      encoding: "7_TO_8_BIT",
      supportsEditBuffer: true,
      interMessageDelayMs: 10,
      dumpTimeoutMs: 2e3,
      midiDefaultChannel: 1,
      midiDefaultDeviceIdHex: "10"
    }
  }
};

// ../ABDShared/Contracts/access_virus_bc.json
var access_virus_bc_default = {
  schemaVersion: "2.0",
  id: "access_virus_bc",
  aliases: ["access-virus-b", "access-virus-c", "mikrovius"],
  displayName: "Access Virus B / C / Indigo (ABDMikroVius VA)",
  description: "Polyphonic Virtual Analog & Wavetable Synthesizer compatible with Access Virus A/B/C MIDI CC (Page A), Polypressure (Page B), and 267-byte Single / Bank SysEx dumps.",
  deviceType: "AUTOMATED_MIDI_CC",
  isSoftsynth: true,
  brand: "Access Music",
  brandLogo: "brands/access-logo.svg",
  modelImage: "models/mikrovius.webp",
  midiIdentification: {
    manufacturer: "Access Music",
    manufacturerIdHex: "00 20 33",
    model: "Virus B / C",
    modelIdHex: "01",
    sysexHeaderHex: "00 20 33 01 10 10",
    autoDetectSysEx: "F0 7E 7F 06 01 F7",
    portNameMatches: ["Virus", "Virus B", "Virus C", "Virus TI", "ABDMikroVius"]
  },
  lifecycle: {
    preSessionSetup: [
      { description: "Reset Filter 1 Cutoff fully open (CC 40 = 127)", method: "MIDI_CC", channel: 1, cc: 40, normalizedValue: 1, settlingDelayMs: 20 },
      { description: "Reset Filter 1 Resonance to 0 (CC 42 = 0)", method: "MIDI_CC", channel: 1, cc: 42, normalizedValue: 0, settlingDelayMs: 20 },
      { description: "Bypass Chorus Mix (CC 105 = 0)", method: "MIDI_CC", channel: 1, cc: 105, normalizedValue: 0, settlingDelayMs: 20 },
      { description: "Bypass Delay/Reverb Send (CC 113 = 0)", method: "MIDI_CC", channel: 1, cc: 113, normalizedValue: 0, settlingDelayMs: 20 }
    ],
    postSessionTeardown: [
      { description: "Silence active notes (CC 123 = 0)", method: "MIDI_CC", channel: 1, cc: 123, normalizedValue: 0, settlingDelayMs: 50 }
    ]
  },
  functions: [
    {
      id: "dsp_dual_osc",
      name: "Dual Morphing Oscillator + Sub + FM",
      blockType: "WaveShaper",
      suggestedStimulus: "SUSTAINED_NOTE",
      routingGuide: {
        stimulusOutput: "MIDI Note On + CC Page A -> Bus virtual/hardware Access Virus B/C",
        responseInput: "Main Stereo Out (L/R) -> Entradas Audio 1 y 2",
        notes: "Captura de formas de onda, sub-oscilador y profundidad FM manteniendo filtro abierto y FX en bypass."
      },
      controls: [
        { index: 1, name: "Osc 1 Shape", semanticRole: "Osc1Waveform", type: "Knob", controlMethod: "MIDI_CC", cc: 17, ccNumber: 17, minVal: 0, maxVal: 1, defaultVal: 0.5, unit: "0-127" },
        { index: 2, name: "Osc 1 Wavetable", semanticRole: "Osc1SubWave", type: "Knob", controlMethod: "MIDI_CC", cc: 19, ccNumber: 19, minVal: 0, maxVal: 1, defaultVal: 0, unit: "0-127" },
        { index: 3, name: "Osc 2 Detune", semanticRole: "Osc2Detune", type: "Knob", controlMethod: "MIDI_CC", cc: 26, ccNumber: 26, minVal: 0, maxVal: 1, defaultVal: 0.25, unit: "0-127" },
        { index: 4, name: "Osc 2 FM Amount", semanticRole: "Osc2FmDepth", type: "Knob", controlMethod: "MIDI_CC", cc: 27, ccNumber: 27, minVal: 0, maxVal: 1, defaultVal: 0, unit: "0-127" },
        { index: 5, name: "Osc Balance", semanticRole: "OscMix", type: "Knob", controlMethod: "MIDI_CC", cc: 33, ccNumber: 33, minVal: 0, maxVal: 1, defaultVal: 0.5, unit: "0-127" }
      ]
    },
    {
      id: "dsp_dual_filter",
      name: "Dual Resonant ZDF Filters + Saturation",
      blockType: "SpectrumFilter",
      suggestedStimulus: "LOG_SINE_SWEEP",
      routingGuide: {
        stimulusOutput: "Entrada de audio externa o pulso de voz -> Filtro dual Virus",
        responseInput: "Main Stereo Out (L/R) -> Entradas Audio 1 y 2",
        notes: "Medicion de corte, resonancia, enrutamiento dual SER4/SER6/PAR/SPLT y etapas de saturacion."
      },
      controls: [
        { index: 1, name: "Filter 1 Cutoff", semanticRole: "FilterCutoff", type: "Knob", controlMethod: "MIDI_CC", cc: 40, ccNumber: 40, minVal: 0, maxVal: 1, defaultVal: 1, unit: "0-127" },
        { index: 2, name: "Filter 2 Cutoff", semanticRole: "Filter2Cutoff", type: "Knob", controlMethod: "MIDI_CC", cc: 41, ccNumber: 41, minVal: 0, maxVal: 1, defaultVal: 0.5, unit: "0-127" },
        { index: 3, name: "Filter 1 Resonance", semanticRole: "FilterResonance", type: "Knob", controlMethod: "MIDI_CC", cc: 42, ccNumber: 42, minVal: 0, maxVal: 1, defaultVal: 0, unit: "0-127" },
        { index: 4, name: "Filter 2 Resonance", semanticRole: "Filter2Resonance", type: "Knob", controlMethod: "MIDI_CC", cc: 43, ccNumber: 43, minVal: 0, maxVal: 1, defaultVal: 0, unit: "0-127" },
        { index: 5, name: "Filter Routing", semanticRole: "FilterRouting", type: "RotarySwitch", controlMethod: "MIDI_CC", cc: 53, ccNumber: 53, minVal: 0, maxVal: 1, defaultVal: 0, unit: "Mode", options: ["SER4", "SER6", "PAR", "SPLT"] },
        { index: 6, name: "Saturation Type", semanticRole: "DistortionType", type: "RotarySwitch", controlMethod: "MIDI_CC", cc: 49, ccNumber: 49, minVal: 0, maxVal: 1, defaultVal: 0, unit: "Type", options: ["Off", "Light", "Soft", "Mid", "Hard", "Digi", "Shpr", "Rect", "Bit", "Rate", "LP", "HP"] }
      ]
    },
    {
      id: "dsp_chorus_space",
      name: "Stereo Chorus, Phaser, Delay/Reverb & Shimmer",
      blockType: "TimeDynamic",
      suggestedStimulus: "IMPULSE",
      routingGuide: {
        stimulusOutput: "Impulso / nota corta -> Cadena Chorus, Delay y Reverb",
        responseInput: "Main Stereo Out (L/R) -> Entradas Audio 1 y 2",
        notes: "Captura de cola temporal estereo del chorus BBD y envios de delay/reverb."
      },
      controls: [
        { index: 1, name: "Chorus Mix", semanticRole: "PartChorusSend", type: "Knob", controlMethod: "MIDI_CC", cc: 105, ccNumber: 105, minVal: 0, maxVal: 1, defaultVal: 0, unit: "0-127" },
        { index: 2, name: "Delay / Reverb Mode", semanticRole: "EffectMode", type: "RotarySwitch", controlMethod: "MIDI_CC", cc: 112, ccNumber: 112, minVal: 0, maxVal: 1, defaultVal: 0, unit: "Mode", options: ["OFF", "DLY", "REV2", "REV3", "REV4"] },
        { index: 3, name: "Delay / Reverb Send", semanticRole: "PartDelaySend", type: "Knob", controlMethod: "MIDI_CC", cc: 113, ccNumber: 113, minVal: 0, maxVal: 1, defaultVal: 0, unit: "0-127" }
      ]
    }
  ],
  bankManagement: {
    bankCapacity: 1024,
    banksCount: 8,
    programsPerBank: 128,
    patchDataSize: 256,
    patchNameMaxLength: 10,
    categories: ["Lead", "Bass", "Pad", "Pluck", "Acid", "SFX", "Vocoder", "Init"],
    defaultCategory: "Lead",
    addressingFormat: "BANK_PATCH",
    compatibleModels: [],
    sysexProtocol: {
      manufacturerIdHex: "00 20 33",
      modelIdByteHex: "01",
      dumpCommandHex: "10",
      requestCommandHex: "30",
      allRequestCommandHex: "31",
      paramChangeCommandHex: "70",
      checksumAlgorithm: "SUM_7BIT",
      encoding: "RAW_7BIT",
      supportsEditBuffer: true,
      interMessageDelayMs: 20,
      dumpTimeoutMs: 3e3,
      midiDefaultChannel: 1,
      midiDefaultDeviceIdHex: "10"
    }
  }
};

// ../ABDShared/Code/BankManager/Contracts/Models/jsonContractHydrator.ts
function parseHexBytes(hex, fallback = []) {
  if (!hex || !hex.trim()) return fallback;
  const bytes = hex.trim().split(/\s+/).map((t) => parseInt(t, 16)).filter((n) => !Number.isNaN(n));
  return bytes.length > 0 ? bytes : fallback;
}
function resolveCanonicalModelId(p) {
  return p.aliases?.find((a) => a.includes("-")) ?? p.id.replace(/_/g, "-");
}
function computeChecksumFor(algo, body) {
  return algo === "SUM_7BIT" ? casioChecksum(body) : bulkChecksum(body);
}
function normalizeKey(v) {
  return v.toLowerCase().replace(/[^a-z0-9]/g, "");
}
function buildParameterMidiStreamFromContract(profile, params, channel = 1, options) {
  const ch0 = Math.max(0, Math.min(15, channel - 1 & 15)), messages = [];
  const lookup = /* @__PURE__ */ new Map();
  for (const [k, v] of Object.entries(params)) lookup.set(normalizeKey(k), v);
  const proto = profile.bankManagement.sysexProtocol ?? {};
  const mfrBytes = parseHexBytes(proto.manufacturerIdHex ?? profile.midiIdentification?.manufacturerIdHex, [65]);
  const modelBytes = parseHexBytes(proto.modelIdByteHex ?? profile.midiIdentification?.modelIdHex, [20]);
  const devId = parseHexBytes(proto.midiDefaultDeviceIdHex, [16])[0] & 127;
  const cmdId = parseHexBytes(proto.dumpCommandHex, [18])[0] & 127;
  for (const fn of profile.functions ?? []) {
    for (const ctrl of fn.controls ?? []) {
      const ccNum = ctrl.cc ?? ctrl.ccNumber ?? ctrl.midiCC, nrpnNum = ctrl.nrpn;
      const rawVal = params[ctrl.name] ?? lookup.get(normalizeKey(ctrl.name)) ?? (typeof ccNum === "number" && ccNum >= 0 ? lookup.get(`cc${ccNum}`) : void 0) ?? (typeof nrpnNum === "number" && nrpnNum >= 0 ? lookup.get(`nrpn${nrpnNum}`) : void 0);
      if (rawVal === void 0 || !Number.isFinite(rawVal)) continue;
      const minV = ctrl.minVal ?? 0, maxV = ctrl.maxVal ?? 127;
      const isNorm = rawVal >= 0 && rawVal <= 1, clamped = Math.max(minV, Math.min(maxV, rawVal));
      const intVal = Math.round(minV >= 0 && maxV <= 1 && (ctrl.controlMethod === "MIDI_CC" || ctrl.controlMethod === "NRPN") ? clamped * 127 : isNorm && minV >= 1 && maxV > 1 ? minV + rawVal * (maxV - minV) : clamped);
      if (ctrl.controlMethod === "SYSEX" && ctrl.sysexAddress) {
        const addr = parseHexBytes(ctrl.sysexAddress);
        if (addr.length > 0) {
          const body = new Uint8Array([...addr.map((b) => b & 127), intVal & 127]);
          messages.push(new Uint8Array([240, ...mfrBytes, devId, ...modelBytes, cmdId, ...body, computeChecksumFor(proto.checksumAlgorithm, body), 247]));
        }
      } else if ((ctrl.controlMethod === "NRPN" || ctrl.controlMethod === "NRPN_14BIT") && typeof nrpnNum === "number" && nrpnNum >= 0) {
        const msb = nrpnNum >> 7 & 127, lsb = options?.drumNote !== void 0 && msb >= 24 && msb <= 30 ? options.drumNote & 127 : nrpnNum & 127;
        if (ctrl.controlMethod === "NRPN_14BIT" && maxV > 127) {
          const v14 = Math.max(0, Math.min(16383, intVal));
          messages.push(new Uint8Array([176 | ch0, 99, msb]), new Uint8Array([176 | ch0, 98, lsb]), new Uint8Array([176 | ch0, 6, v14 >> 7 & 127]), new Uint8Array([176 | ch0, 38, v14 & 127]));
        } else {
          messages.push(new Uint8Array([176 | ch0, 99, msb]), new Uint8Array([176 | ch0, 98, lsb]), new Uint8Array([176 | ch0, 6, intVal & 127]));
        }
      } else if (typeof ccNum === "number" && ccNum >= 0) {
        messages.push(new Uint8Array([176 | ch0, ccNum & 127, intVal & 127]));
      }
    }
  }
  return messages;
}
function hydrateHardwareProfileContract(profile) {
  const bm = profile.bankManagement;
  const proto = bm.sysexProtocol ?? {};
  const modelId = resolveCanonicalModelId(profile);
  const mfrBytes = parseHexBytes(proto.manufacturerIdHex ?? profile.midiIdentification?.manufacturerIdHex, [65]);
  const modelBytes = parseHexBytes(proto.modelIdByteHex ?? profile.midiIdentification?.modelIdHex, [66]);
  if (proto.modelIdByteMultiHex) modelBytes.push(...parseHexBytes(proto.modelIdByteMultiHex));
  const deviceId = parseHexBytes(proto.midiDefaultDeviceIdHex, [16])[0];
  const dumpCmd = parseHexBytes(proto.dumpCommandHex, [18])[0];
  const reqCmd = parseHexBytes(proto.requestCommandHex, [17])[0];
  const patchSize = bm.patchDataSize ?? 64;
  const maxNameLen = bm.patchNameMaxLength ?? 0;
  const uses7to8 = proto.encoding === "7_TO_8_BIT";
  const hasChecksum = proto.checksumAlgorithm !== "NONE";
  const headerLen = 1 + mfrBytes.length + 1 + modelBytes.length + 1;
  const portMatches = proto.portNameMatches ?? profile.midiIdentification?.portNameMatches ?? [];
  const portRegex = portMatches.length > 0 ? new RegExp(portMatches.join("|"), "i") : null;
  const categories = bm.categories?.length ? bm.categories : ["Synth", "DrumKit", "Other"];
  const defaultCategory = bm.defaultCategory && categories.includes(bm.defaultCategory) ? bm.defaultCategory : categories[0];
  const isMatchingFrame = (msg) => {
    if (msg.length < headerLen + 4 + (hasChecksum ? 1 : 0)) return false;
    if (msg[0] !== 240 || msg[msg.length - 1] !== 247) return false;
    for (let i = 0; i < mfrBytes.length; i++) if (msg[1 + i] !== mfrBytes[i]) return false;
    const modelOff = 1 + mfrBytes.length + 1;
    for (let i = 0; i < modelBytes.length; i++) if (msg[modelOff + i] !== modelBytes[i]) return false;
    return msg[modelOff + modelBytes.length] === dumpCmd;
  };
  const extractPatchName = (data) => maxNameLen > 0 ? decodeAsciiName(data, maxNameLen) : "";
  const verifyChecksum = (sysex) => isMatchingFrame(sysex) && (!hasChecksum || sysex[sysex.length - 2] === computeChecksumFor(proto.checksumAlgorithm, sysex.slice(headerLen, sysex.length - 2)));
  const buildPatchSysEx = (rawData, slot, channel) => {
    const s = Math.max(0, Math.min(bm.bankCapacity - 1, slot)), raw = toCanonicalSize(rawData, patchSize);
    const wire = uses7to8 ? pack8to7NoPad(raw) : raw.map((b) => b & 127), body = new Uint8Array(3 + wire.length);
    body.set([32, Math.floor(s / bm.programsPerBank) & 127, s % bm.programsPerBank & 127], 0);
    body.set(wire, 3);
    const dev = (deviceId & 112 | channel & 15) & 127;
    return new Uint8Array([240, ...mfrBytes, dev, ...modelBytes, dumpCmd, ...body, ...hasChecksum ? [computeChecksumFor(proto.checksumAlgorithm, body), 247] : [247]]);
  };
  const parsePatchSysEx = (sysex) => {
    if (!verifyChecksum(sysex)) return null;
    const body = sysex.slice(headerLen, hasChecksum ? sysex.length - 2 : sysex.length - 1);
    if (body.length < 3) return null;
    return { rawData: toCanonicalSize(uses7to8 ? unpack7to8(body.slice(3)) : body.slice(3), patchSize), slot: Math.min(bm.bankCapacity - 1, (body[1] & 127) * bm.programsPerBank + (body[2] & 127)) };
  };
  const parseDumpResponse = (sysex) => splitSysexMessages(sysex).flatMap((m) => {
    const p = parsePatchSysEx(m);
    return p ? [p] : [];
  });
  const contract = {
    modelId,
    displayName: profile.displayName,
    manufacturer: profile.midiIdentification?.manufacturer ?? profile.brand ?? "Generic",
    icon: profile.brandLogo,
    thumbnail: (profile.modelImage || "").split("/").pop() || "placeholder-synth.svg",
    bankCapacity: bm.bankCapacity,
    banksCount: bm.banksCount,
    programsPerBank: bm.programsPerBank,
    getProgramAddress: (idx) => bm.banksCount === 1 ? `${idx + 1}` : `${Math.floor(idx / bm.programsPerBank) + 1}.${String(idx % bm.programsPerBank + 1).padStart(3, "0")}`,
    parseProgramAddress: (addr) => {
      const m = addr.match(/^(\d+)\.(\d+)$/);
      if (m) {
        const b = Number(m[1]) - 1, p = Number(m[2]) - 1;
        return b >= 0 && b < bm.banksCount && p >= 0 && p < bm.programsPerBank ? b * bm.programsPerBank + p : null;
      }
      const n = Number(addr);
      return Number.isInteger(n) && n >= 1 && n <= bm.bankCapacity ? n - 1 : null;
    },
    patchDataSize: patchSize,
    patchNameMaxLength: maxNameLen,
    extractPatchName,
    categories,
    defaultCategory,
    compatibleModels: bm.compatibleModels,
    isSoftsynth: profile.isSoftsynth,
    transport: profile.isSoftsynth ? { software: { read: true, write: true, audition: true, capture: true, systems: ["native", "sysex"] } } : { hardware: { read: true, write: true, audition: Boolean(proto.supportsEditBuffer), bulk: true, dumpRequest: true } },
    sysexManufacturerId: mfrBytes,
    formatVersion: 1,
    sysexModelId: { offset: 1 + mfrBytes.length + 1, values: [modelBytes[0]], ...modelBytes.length > 1 ? { multiByte: modelBytes.slice(1) } : {} },
    ...portRegex ? { midiDetection: { portPattern: portRegex, displayName: profile.displayName } } : {},
    midi: { defaultChannel: proto.midiDefaultChannel ?? 1, defaultDeviceId: deviceId },
    supportsEditBuffer: Boolean(proto.supportsEditBuffer),
    interMessageDelayMs: proto.interMessageDelayMs ?? 25,
    dumpTimeoutMs: proto.dumpTimeoutMs ?? 3500,
    computeChecksum: (data) => computeChecksumFor(proto.checksumAlgorithm, data),
    verifyChecksum,
    buildPatchSysEx,
    parsePatchSysEx,
    parseDumpResponse,
    buildDumpRequest(slot, channel) {
      const bank = slot === "all" ? 0 : Math.floor(slot / bm.programsPerBank) & 127, prog = slot === "all" ? 0 : slot % bm.programsPerBank & 127;
      const req = [32, bank, prog, 0, 0, 1];
      return new Uint8Array([240, ...mfrBytes, (deviceId & 112 | channel & 15) & 127, ...modelBytes, reqCmd, ...req, computeChecksumFor(proto.checksumAlgorithm, new Uint8Array(req)), 247]);
    },
    parseFile: (data) => assemblePatches(contract, parseDumpResponse(data).map((p) => ({ rawData: p.rawData, index: p.slot, name: extractPatchName(p.rawData) })), modelId, profile.displayName),
    serializeFile(patches, options) {
      const frames = patches.map((p) => buildPatchSysEx(p.rawData, p.slot, options.midiChannel)), out = new Uint8Array(frames.reduce((n, f) => n + f.length, 0));
      for (let off = 0, i = 0; i < frames.length; off += frames[i].length, i++) out.set(frames[i], off);
      return out;
    },
    detectHardware: (ports) => {
      const match = portRegex ? ports.find((p) => portRegex.test(p.name ?? "")) : void 0;
      return match ? { name: match.name ?? profile.displayName, inputId: match.id ?? "", outputId: match.id ?? "", manufacturer: profile.brand ?? "Roland", modelId } : null;
    }
  };
  return contract;
}
var jsonProfileCatalog = [boss_dr5_default, roland_mc303_default, roland_d2_default, roland_sc55_default, abd_mcx0x_default, access_virus_bc_default];
var jsonProfileByModelId = new Map(jsonProfileCatalog.map((p) => [resolveCanonicalModelId(p), p]));
var allJsonHydratedContracts = jsonProfileCatalog.map(hydrateHardwareProfileContract);
var hydratedContractMap = new Map(allJsonHydratedContracts.map((c) => [c.modelId, c]));
function getHydratedContract(modelId) {
  return hydratedContractMap.get(modelId);
}

// ../ABDShared/Code/BankManager/Contracts/HardwareQueueConfigs.ts
var HARDWARE_QUEUE_CONFIGS = {
  "casio-cz": { interMessageDelayMs: 100, dumpTimeoutMs: 5e3 },
  "roland-juno": { interMessageDelayMs: 50, dumpTimeoutMs: 3e3 },
  "korg-ms2000": { interMessageDelayMs: 20, dumpTimeoutMs: 2e3 },
  "behringer-dm12": { interMessageDelayMs: 10, dumpTimeoutMs: 1e3 },
  "yamaha-dx7": { interMessageDelayMs: 20, dumpTimeoutMs: 2e3 }
};

// ../ABDShared/Code/BankManager/Contracts/Models/index.ts
var allHandcraftedModelContracts = [
  ...allCasioContracts,
  ...allRolandJunoContracts,
  ...allKorgContracts,
  ...allKorgProphecyContracts,
  ...allBehringerDm12Contracts,
  ...allBehringerDm6Contracts,
  ...allBehringerDm12dContracts,
  ...allBehringerPro800Contracts,
  ...allYamahaContracts,
  ...allRolandAiraContracts,
  ...allRolandD50Contracts,
  ...allRolandCm32Contracts
];
var allModelContracts = [
  ...allHandcraftedModelContracts,
  ...allJsonHydratedContracts
];
var modelContractMap = new Map(allModelContracts.map((c) => [c.modelId, c]));
function getModelContract(modelId) {
  return modelContractMap.get(modelId) ?? hydratedContractMap.get(modelId);
}
function getCompatibleModels(modelId) {
  const contract = getModelContract(modelId);
  const compat = new Set(contract?.compatibleModels || []);
  for (const [id, c] of modelContractMap) {
    if (id !== modelId && c.compatibleModels?.includes(modelId)) compat.add(id);
  }
  return Array.from(compat);
}
function getHardwareIds(modelId) {
  const contract = getModelContract(modelId);
  if (!contract) return [modelId];
  const ids = /* @__PURE__ */ new Set([modelId]);
  if (contract.compatibleModels) {
    for (const id of contract.compatibleModels) ids.add(id);
  }
  for (const [id, c] of modelContractMap) {
    if (id !== modelId && c.compatibleModels?.includes(modelId)) ids.add(id);
  }
  return Array.from(ids);
}
function getContractsForManufacturer(manufacturer) {
  return allModelContracts.filter((c) => c.manufacturer === manufacturer);
}
var MANUFACTURER_TO_QUEUE_KEY = {
  Casio: "casio-cz",
  Roland: "roland-juno",
  Boss: "roland-juno",
  Korg: "korg-ms2000",
  Behringer: "behringer-dm12",
  Yamaha: "yamaha-dx7"
};
function getMidiConfig(modelId) {
  const contract = getModelContract(modelId);
  const isHydrated = hydratedContractMap.has(modelId);
  const queueKey = contract ? MANUFACTURER_TO_QUEUE_KEY[contract.manufacturer] : void 0;
  const queue = queueKey ? HARDWARE_QUEUE_CONFIGS[queueKey] : void 0;
  return {
    channel: contract?.midi?.defaultChannel ?? 1,
    deviceId: contract?.midi?.defaultDeviceId ?? 16,
    interMessageDelayMs: isHydrated ? contract?.interMessageDelayMs ?? queue?.interMessageDelayMs ?? 20 : queue?.interMessageDelayMs ?? 20,
    dumpTimeoutMs: isHydrated ? contract?.dumpTimeoutMs ?? queue?.dumpTimeoutMs ?? 3e3 : queue?.dumpTimeoutMs ?? 3e3
  };
}
export {
  CM32_BANK_CAPACITY,
  CM32_SLOT_STRIDE,
  CM32_TIMBRE_SIZE,
  D50_BANKS_COUNT,
  D50_BANK_BASE_ADDR,
  D50_BANK_CAPACITY,
  D50_CHARSET,
  D50_MAX_DT1_PACKET,
  D50_PATCH_DATA_SIZE,
  D50_PROGRAMS_PER_BANK,
  KORG_CHANNEL_BYTE_BASE,
  KORG_CHANNEL_ZERO_BASED,
  VOICE_KEYS,
  VOICE_PARAMETER_RANGES,
  abdAbyssMindProContract,
  allBehringerDm12Contracts,
  allBehringerDm12dContracts,
  allBehringerDm6Contracts,
  allBehringerPro800Contracts,
  allCasioContracts,
  allHandcraftedModelContracts,
  allJsonHydratedContracts,
  allKorgContracts,
  allKorgProphecyContracts,
  allModelContracts,
  allRolandAiraContracts,
  allRolandCm32Contracts,
  allRolandD50Contracts,
  allRolandJunoContracts,
  allYamahaContracts,
  buildKorgBankDumpFrame,
  buildKorgMs2000ModeChange,
  buildKorgMs2000ParamChange,
  buildKorgMs2000ProgramWriteRequest,
  buildParameterMidiStreamFromContract,
  casioCz1000Contract,
  casioCz1Contract,
  casioCz5000Contract,
  decodeCm32Name,
  decodeD50Name,
  dx7Checksum,
  encodeD50Addr,
  getCompatibleModels,
  getContractsForManufacturer,
  getHardwareIds,
  getHydratedContract,
  getMidiConfig,
  getModelContract,
  hydrateHardwareProfileContract,
  hydratedContractMap,
  jsonProfileByModelId,
  jsonProfileCatalog,
  korgAbdSm002Contract,
  korgChannelByte,
  korgMicrokorgContract,
  korgProphecyContract,
  modelContractMap,
  parseKorgMs2000ParamChange,
  rolandAiraBitrazerContract,
  rolandAiraDemoraContract,
  rolandAiraScooperContract,
  rolandAiraTorcidoContract,
  rolandCm32Contract,
  rolandD50Contract,
  rolandHs60Contract,
  rolandJuno60Contract,
  rolandJuno6Contract,
  verifyVoice,
  yamahaDx7iiContract
};
