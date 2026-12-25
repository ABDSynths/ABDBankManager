/**
 * Manufacturer lookup and SysEx contract matching helpers.
 */

import { MODEL_CONTRACTS } from "../contracts/modelContracts.js";

const MANUFACTURERS = {
  0x01: "Dave Smith Instruments",
  0x20: "Simmons",
  0x21: "Waldorf",
  0x23: "Hart Instruments",
  0x24: "Clavia",
  0x27: "Skaarhoj",
  0x3e: "Novation",
  0x40: "Kawai",
  0x41: "Roland",
  0x42: "Korg",
  0x43: "Yamaha",
  0x44: "Casio",
  0x45: "Akai",
  0x47: "Octave-Plateau",
  0x4e: "Ensoniq",
  0x50: "Oberheim",
  0x51: "Moog",
  0x52: "Hartung",
  0x54: "E-mu",
  0x56: "Viscount",
  0x5e: "ABS",
  0x60: "SSI",
  0x67: "Peak",
  0x7d: "Universal (MMA)",
  0x7e: "Non-Realtime",
  0x7f: "Realtime",
};

function matchesManufacturer(msg, contract) {
  const mfrId = contract.sysexManufacturerId;
  if (!mfrId || mfrId.length === 0) return false;
  if (msg.length < 1 + mfrId.length) return false;
  for (let i = 0; i < mfrId.length; i++) {
    if (msg[1 + i] !== mfrId[i]) return false;
  }
  return true;
}

function disambiguateByManufacturer(msg, contracts) {
  if (contracts.length === 0) return null;
  if (contracts.length === 1) return contracts[0];

  for (const contract of contracts) {
    if (!contract.sysexModelId) continue;
    const { offset, values, multiByte } = contract.sysexModelId;
    if (msg.length <= offset) continue;

    if (values.includes(msg[offset])) {
      if (multiByte) {
        if (msg.length > offset + multiByte.length) {
          let match = true;
          for (let j = 0; j < multiByte.length; j++) {
            if (msg[offset + 1 + j] !== multiByte[j]) {
              match = false;
              break;
            }
          }
          if (match) return contract;
        }
      } else {
        return contract;
      }
    }
  }

  return contracts.find((c) => !c.sysexModelId) || contracts[0];
}

/**
 * Find the best-matching ModelContract for a SysEx message.
 */
export function getContractForSysex(msg) {
  if (!msg || msg.length < 3 || msg[0] !== 0xf0) return null;

  const matchedContracts = MODEL_CONTRACTS.filter((c) => matchesManufacturer(msg, c));
  if (matchedContracts.length === 0) return null;
  if (matchedContracts.length === 1) return { contract: matchedContracts[0], confidence: "low" };

  const best = disambiguateByManufacturer(msg, matchedContracts);
  if (best) return { contract: best, confidence: "high" };

  return { contract: matchedContracts[0], confidence: "low" };
}

/**
 * Identify manufacturer from SysEx message.
 */
export function identifyManufacturer(bytes) {
  if (bytes.length < 3 || bytes[0] !== 0xf0) return null;

  const mfr1 = bytes[1];
  if (mfr1 === 0x00 && bytes.length >= 5) {
    if (bytes[2] === 0x20 && bytes[3] === 0x32) {
      return { manufacturer: "Behringer", manufacturerId: [0x00, 0x20, 0x32] };
    }
    if (bytes[2] === 0x20 && bytes[3] === 0x33) {
      return { manufacturer: "Access Music", manufacturerId: [0x00, 0x20, 0x33] };
    }
    return {
      manufacturer: `Unknown (0x${mfr1.toString(16)} 0x${bytes[2].toString(16)} 0x${bytes[3].toString(16)})`,
      manufacturerId: [mfr1, bytes[2], bytes[3]],
    };
  }

  const name = MANUFACTURERS[mfr1] || `Unknown (0x${mfr1.toString(16)})`;
  return { manufacturer: name, manufacturerId: [mfr1] };
}
