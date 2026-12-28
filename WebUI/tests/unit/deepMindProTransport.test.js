/**
 * T5.6c — Behringer DeepMind 12 hardware (`behringer-deepmind12`, 8x128 A..H) +
 * ABD AbyssMind Pro softsynth (`abd-abyssmind-pro`, `sysex` + `native` with `patch.params`).
 */
import { describe, it, expect, beforeAll } from "vitest";
import { getModelContract } from "../../src/contracts/modelContracts.js";
import {
  describeTransports,
  hardwareCapabilities,
  softwareCapabilities,
} from "../../src/core/transportCapabilities.js";
import {
  BehringerDm12ImportAdapter,
  BehringerDm12ExportAdapter,
} from "../../../Source/Contracts/Adapters/behringerDm12Adapter.ts";
import {
  ABYSSMIND_PRO_ENVELOPE_FORMAT,
  decodeAbyssMindProNativePayload,
  encodeAbyssMindProNativePayload,
} from "../../../../ABDShared/Packages/BankManager/Contracts/Models/behringerDm12ProCodec.ts";

let createSoftwareTransport;

beforeAll(async () => {
  globalThis.window = {};
  globalThis.document = { contains: () => false };
  ({ createSoftwareTransport } = await import("../../src/bridge/softwareTransport.js"));
});

function makeBridge() {
  const handlers = new Map();
  const sent = [];
  return {
    sent,
    on(action, cb) {
      if (!handlers.has(action)) handlers.set(action, new Set());
      handlers.get(action).add(cb);
      return () => handlers.get(action)?.delete(cb);
    },
    send(action, data) {
      sent.push({ action, data });
    },
    emit(action, data) {
      handlers.get(action)?.forEach((cb) => cb(data));
    },
    lastSent(action) {
      return [...sent].reverse().find((m) => m.action === action);
    },
  };
}

function makeUnpackedPatch(seed = 1, name = "PRO PAD") {
  const bytes = new Uint8Array(242);
  for (let i = 0; i < 223; i++) bytes[i] = (i * 13 + seed) & 0xff;
  for (let i = 0; i < 16; i++) bytes[223 + i] = i < name.length ? name.charCodeAt(i) : 0x20;
  return bytes;
}

describe("behringer-deepmind12 hardware & abd-abyssmind-pro softsynth contracts (T5.6c)", () => {
  const hwContract = getModelContract("behringer-deepmind12");
  const proContract = getModelContract("abd-abyssmind-pro");

  it("declares 8 banks x 128 slots (A..H) on hardware contract and hybrid destinations on softsynth contract", () => {
    expect(hwContract).toBeTruthy();
    expect(hwContract.isSoftsynth).toBeUndefined();
    expect(hwContract.bankCapacity).toBe(1024);
    expect(hwContract.banksCount).toBe(8);
    expect(hwContract.programsPerBank).toBe(128);
    expect(hwContract.compatibleModels).toContain("abd-abyssmind-pro");
    expect(hwContract.getProgramAddress(0)).toBe("A001");
    expect(hwContract.getProgramAddress(127)).toBe("A128");
    expect(hwContract.getProgramAddress(128)).toBe("B001");
    expect(hwContract.getProgramAddress(1023)).toBe("H128");
    expect(hwContract.parseProgramAddress("H128")).toBe(1023);
    expect(hardwareCapabilities(hwContract)).toMatchObject({
      read: true,
      write: true,
      bulk: true,
      dumpRequest: true,
      declared: true,
    });
    expect(softwareCapabilities(hwContract)).toBeNull();

    expect(proContract).toBeTruthy();
    expect(proContract.isSoftsynth).toBe(true);
    expect(proContract.compatibleModels).toContain("behringer-deepmind12");
    expect(softwareCapabilities(proContract)).toEqual({
      systems: ["sysex", "native"],
      sysex: true,
      native: true,
      read: true,
      write: true,
      audition: true,
      capture: true,
    });
    expect(describeTransports(proContract).destinations).toEqual(["hardware", "software"]);
  });

  it("roundtrips buildBulkSysEx (128 patches) through parseDumpResponse", () => {
    const patches = Array.from({ length: 128 }, (_, slot) => ({
      slot,
      rawData: makeUnpackedPatch(slot + 1, `BANK B ${slot + 1}`),
    }));
    const bulk = hwContract.buildBulkSysEx(patches, 1);
    expect(bulk.length).toBe(128 * 291);
    const parsed = hwContract.parseDumpResponse(bulk);
    expect(parsed).toHaveLength(128);
    expect(parsed[0].slot).toBe(0);
    expect(parsed[127].slot).toBe(127);
    expect(Array.from(parsed[42].rawData)).toEqual(Array.from(patches[42].rawData));
  });

  it("preserves extended AbyssMind Pro patch.params in .abyss.json / .abyssbank.json & downgrades cleanly to SysEx", () => {
    const proParams = {
      vcf_model: 1.0,
      fx1_type: 42 / 56,
      mod_matrix_slot12_src: 0.25,
      lfo1_ext_mode: 1.0,
    };
    const jsonBytes = new TextEncoder().encode(
      JSON.stringify({
        bankName: "AbyssMind Pro Bank",
        targetModel: "AbyssMind Pro",
        patches: [
          {
            name: "Ladder FX Lead",
            params: proParams,
            unpackedBytes: Array.from(makeUnpackedPatch(7, "Ladder FX Lead")),
            meta: { category: "Lead", favorite: true },
          },
        ],
      }),
    );

    const importer = new BehringerDm12ImportAdapter();
    expect(importer.targetModelIds).toEqual(["behringer-deepmind12", "abd-abyssmind-pro"]);
    expect(importer.canParse(jsonBytes, "pro_bank.abyssbank.json")).toBe(true);
    const result = importer.parse(jsonBytes, "pro_bank.abyssbank.json");
    expect(result.success).toBe(true);
    expect(result.patches).toHaveLength(1);
    expect(result.patches[0].name).toBe("Ladder FX Lead");
    expect(result.patches[0].parameters).toEqual(proParams);
    expect(proContract.extractPatchName(result.patches[0].rawData)).toBe("Ladder FX Lead");

    const decoded = decodeAbyssMindProNativePayload(result.patches[0].rawData);
    expect(decoded.params).toEqual(proParams);
    expect(decoded.unpackedBytes.length).toBe(242);

    const syx = hwContract.buildPatchSysEx(result.patches[0].rawData, 130, 1);
    expect(syx.length).toBe(291);
    const reparsed = hwContract.parsePatchSysEx(syx);
    expect(reparsed.slot).toBe(130);
    expect(reparsed.rawData.length).toBe(242);

    const exporter = new BehringerDm12ExportAdapter();
    expect(exporter.targetModelIds).toEqual(["behringer-deepmind12", "abd-abyssmind-pro"]);
    expect(exporter.serialize(result.patches, "pro_bank").length).toBe(291);
  });

  it("transports native AbyssMind Pro payloads with extended params over createSoftwareTransport", async () => {
    const bridge = makeBridge();
    const transport = createSoftwareTransport({
      contract: proContract,
      system: "native",
      bridgeManager: bridge,
      timeoutMs: 100,
    });

    const proPayload = encodeAbyssMindProNativePayload({
      name: "Pro Pad 9",
      unpackedBytes: makeUnpackedPatch(9, "Pro Pad 9"),
      params: { vcf_model: 0.5, mod_matrix_slot18_src: 0.4, lfo2_ext_mode: 1 },
    });

    const sendPromise = transport.sendPatch({ rawData: proPayload, name: "Pro Pad 9" }, 257, 1, { confirm: true });
    const sentWrite = bridge.lastSent("preset.write");
    expect(sentWrite.data.system).toBe("native");
    expect(sentWrite.data.slot).toBe(257);
    const decodedSent = JSON.parse(Buffer.from(sentWrite.data.payload, "base64").toString("utf8"));
    expect(decodedSent.format).toBe(ABYSSMIND_PRO_ENVELOPE_FORMAT);
    expect(decodedSent.params).toEqual({ vcf_model: 0.5, mod_matrix_slot18_src: 0.4, lfo2_ext_mode: 1 });
    bridge.emit("preset.written", { requestId: sentWrite.data.requestId, slot: 257, name: "Pro Pad 9" });
    await expect(sendPromise).resolves.toMatchObject({ slot: 257, name: "Pro Pad 9" });

    const capPromise = transport.capture({ slot: 257 });
    const sentCap = bridge.lastSent("preset.capture");
    expect(sentCap.data.system).toBe("native");
    bridge.emit("preset.captured", {
      requestId: sentCap.data.requestId,
      slot: 257,
      name: "Pro Pad 9",
      payload: Buffer.from(proPayload).toString("base64"),
    });
    const captured = await capPromise;
    expect(decodeAbyssMindProNativePayload(captured.rawData).params).toEqual({
      vcf_model: 0.5,
      mod_matrix_slot18_src: 0.4,
      lfo2_ext_mode: 1,
    });
  });
});
