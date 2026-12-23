/**
 * ABDBankManager — per-slot modelId/profile in an MS2000-family bank.
 *
 * MS2000 and microKORG share the 0x58 program frame, so a bank cannot pick the
 * codec from its own modelId. Each slot carries modelId/profile and the export
 * uses the same Korg frame builder as the synth WebUI.
 */

import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import saveAs from "file-saver";
import { buildLibraryZip, exportToFile } from "../../src/core/exportEngine.js";
import { importFile } from "../../src/core/importEngine.js";
import { decodeKorgProgramFrame } from "../../src/core/slotProfiles.js";
import { buildSyxFile } from "../../src/core/syxExport.js";
import { splitSysExMessages } from "../../src/core/sysexParser.js";
import { buildKorgProgramDumpFrame } from "../../src/contracts/korg7to8.js";

vi.mock("file-saver", () => ({ default: vi.fn() }));

function firstProgramRaw(relativePath) {
  const bytes = new Uint8Array(fs.readFileSync(path.resolve(relativePath)));
  const frame = splitSysExMessages(bytes)[0];
  const raw = decodeKorgProgramFrame(frame);
  expect(raw).not.toBeNull();
  return raw;
}

const MICRO_RAW = firstProgramRaw("fixtures/sysex/korg-microkorg/factory/MicroKORG_Bank_A.syx");
const MS_RAW = firstProgramRaw("fixtures/sysex/korg-ms2000/factory/MS2000_Bank_A.syx");
// The old full-bank fixture carries data in 0x0E/0x0F; the MS2000 profile leaves
// those arp-pattern bytes clear, which is how a 0x58 frame is identified.
MS_RAW[0x0e] = 0;
MS_RAW[0x0f] = 0;

function fileLike(bytes, name) {
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  return { name, arrayBuffer: async () => buffer };
}

describe("BankManager — per-slot Korg profile and shared .syx codec", () => {
  it("exports a microKORG slot inside an MS2000 bank with the shared Korg frame", async () => {
    const bank = { id: "mixed-bank", name: "Mixed Korg", modelId: "korg-ms2000" };
    const patches = [
      {
        id: "micro-slot",
        index: 0,
        name: "Micro slot",
        rawData: MICRO_RAW,
        modelId: "korg-microkorg",
        profile: 1,
      },
      {
        id: "ms-slot",
        index: 1,
        name: "MS slot",
        rawData: MS_RAW,
        modelId: "korg-ms2000",
        profile: 0,
      },
    ];

    const exported = buildSyxFile(bank, patches);
    expect(exported.skippedCount).toBe(0);
    expect(exported.exportedCount).toBe(2);
    expect(exported.warnings).toEqual([]);

    const messages = splitSysExMessages(exported.bytes);
    expect(messages).toHaveLength(2);
    expect(messages[0]).toEqual(buildKorgProgramDumpFrame(MICRO_RAW, 1));
    expect([...messages[0].subarray(0, 5)]).toEqual([0xf0, 0x42, 0x30, 0x58, 0x40]);

    const imported = await importFile(fileLike(exported.bytes, "mixed-korg.syx"));
    expect(imported.success).toBe(true);
    expect(imported.patches).toHaveLength(2);
    expect(imported.patches[0].modelId).toBe("korg-microkorg");
    expect(imported.patches[0].profile).toBe(1);
    expect(imported.patches[0].rawData).toEqual(MICRO_RAW);
    expect(imported.patches[1].modelId).toBe("korg-ms2000");
    expect(imported.patches[1].profile).toBe(0);
    expect(imported.patches[1].rawData).toEqual(MS_RAW);
  });

  it("uses the same codec through exportToFile, the app export path", async () => {
    saveAs.mockClear();
    const bank = { id: "app-bank", name: "App Export", modelId: "korg-ms2000" };
    const patches = [
      {
        id: "app-micro",
        index: 0,
        name: "Micro slot",
        rawData: MICRO_RAW,
        modelId: "korg-microkorg",
        profile: 1,
      },
    ];

    const result = await exportToFile(bank, patches, "syx");
    expect(result.success).toBe(true);
    expect(result.filename).toBe("App_Export.syx");
    expect(saveAs).toHaveBeenCalledTimes(1);

    const [blob, filename] = saveAs.mock.calls[0];
    expect(filename).toBe("App_Export.syx");
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const messages = splitSysExMessages(bytes);
    expect(messages).toHaveLength(1);
    expect(messages[0]).toEqual(buildKorgProgramDumpFrame(MICRO_RAW, 1));
  });

  it("persists the per-slot identity in an .abdlibrary manifest", async () => {
    const bank = { id: "archive-bank", name: "Archive Korg", modelId: "korg-ms2000" };
    const patches = [
      {
        id: "archive-micro",
        index: 0,
        name: "Micro slot",
        rawData: MICRO_RAW,
        // Legacy row: the bank marker is MS2000, but the payload says microKORG.
        modelId: "korg-ms2000",
        profile: null,
      },
    ];

    const zip = await buildLibraryZip([{ bank, patches }]);
    const manifest = JSON.parse(await zip.file("manifest.json").async("string"));
    expect(manifest.banks[0].patches[0].modelId).toBe("korg-microkorg");
    expect(manifest.banks[0].patches[0].profile).toBe(1);
  });
});
