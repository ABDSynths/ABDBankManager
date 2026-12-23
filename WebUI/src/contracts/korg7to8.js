/**
 * Códec Korg 8↔7 usado por los dumps de programa (254 B → 291 B).
 *
 * Cada grupo de siete bytes de 8 bits viaja como un byte de control (los MSB)
 * seguido de esos siete bytes con el bit 7 a cero. El último grupo puede ser
 * parcial y no se rellena: 254 B producen 36 grupos completos y uno de 2 datos.
 */

export const KORG_PROGRAM_RAW_SIZE = 254;
export const KORG_FRAME_HEADER_SIZE = 5;
export const KORG_EOX = 0xf7;

/** Bytes empaquetados que ocupa un bloque de `rawSize` bytes. */
export function korgPackedSize(rawSize) {
  return rawSize + Math.ceil(rawSize / 7);
}

/** 254 B de programa ocupan 291 B en el cable; derivado de la misma fórmula. */
export const KORG_PROGRAM_PAYLOAD_SIZE = korgPackedSize(KORG_PROGRAM_RAW_SIZE);

/** ID de familia que comparten MS2000 y microKORG en la cabecera Korg. */
export const KORG_FAMILY_MODEL_ID = 0x58;

/**
 * Perfil del payload cuando la cabecera 0x58 no lo distingue.
 * microKORG usa 0x0E/0x0F para su patrón de arpegio; el MS2000 los deja a cero.
 */
export function detectKorgSynthModeFromRaw(rawData) {
  const data = rawData instanceof Uint8Array ? rawData : new Uint8Array(rawData ?? []);
  return ((data[0x0e] || 0) | (data[0x0f] || 0)) !== 0 ? 1 : 0;
}

/** Bytes desempaquetados que puede entregar un payload de `packedLength` bytes. */
export function korgUnpackedSize(packedLength) {
  return packedLength - Math.ceil(packedLength / 8);
}

/**
 * Empaqueta bytes de 8 bits al formato Korg 7→8 sin rellenar el último grupo.
 * El byte de control conserva el MSB de cada byte y el orden es el del dump
 * real (`fixtures/sysex/korg-microkorg/tools/make_golden.mjs`).
 */
export function packKorg8to7(data) {
  const packed = new Uint8Array(korgPackedSize(data.length));
  let out = 0;

  for (let i = 0; i < data.length; i += 7) {
    const count = Math.min(7, data.length - i);
    let control = 0;
    for (let j = 0; j < count; j++) {
      if ((data[i + j] & 0x80) !== 0) control |= 1 << j;
    }

    packed[out++] = control;
    for (let j = 0; j < count; j++) packed[out++] = data[i + j] & 0x7f;
  }

  return packed;
}

/**
 * Desempaqueta un payload Korg 7→8 sin rellenar el último grupo.
 * Devuelve `null` si el payload no alcanza el tamaño de programa esperado.
 */
export function unpackKorg7to8(payload, rawSize) {
  const raw = new Uint8Array(rawSize);
  let offset = 0;

  for (let i = 0; i < payload.length && offset < rawSize; i += 8) {
    const control = payload[i];
    const count = Math.min(7, payload.length - i - 1, rawSize - offset);
    for (let j = 1; j <= count; j++) {
      raw[offset++] = payload[i + j] | (((control >> (j - 1)) & 1) << 7);
    }
  }

  return offset === rawSize ? raw : null;
}

/**
 * Construye la trama Korg de programa (`0x40`) a partir de los 254 B ya
 * codificados. Es el único constructor de frame que usan factoryPresets y el
 * Bank Manager: el perfil no se reinterpreta aquí, viaja en el payload.
 */
export function buildKorgProgramDumpFrame(rawData, midiChannel = 1, modelId = KORG_FAMILY_MODEL_ID) {
  const raw = rawData instanceof Uint8Array ? rawData : new Uint8Array(rawData ?? []);
  const padded = new Uint8Array(KORG_PROGRAM_RAW_SIZE);
  padded.set(raw.subarray(0, KORG_PROGRAM_RAW_SIZE));
  const packed = packKorg8to7(padded);
  const frame = new Uint8Array(KORG_FRAME_HEADER_SIZE + packed.length + 1);

  const channelNibble = Math.max(0, Math.min(15, Math.round(Number(midiChannel) || 1) - 1));
  frame.set([0xf0, 0x42, 0x30 | channelNibble, modelId & 0x7f, 0x40], 0);
  frame.set(packed, KORG_FRAME_HEADER_SIZE);
  frame[frame.length - 1] = KORG_EOX;
  return frame;
}
