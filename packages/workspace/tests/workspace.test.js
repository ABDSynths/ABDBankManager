import { describe, expect, it, vi } from "vitest";
import {
  createFormatImporterRegistry,
  scanWorkspace,
  classifyBank,
  buildClassifiedFolder,
  encodeCoverToWebpDataUrl,
  fitDimensions,
  writeZipStoreEntries,
  parseAbdbankBytes,
  bytesToBase64,
} from "../src/index.js";

function createMemoryDriver() {
  const files = new Map();
  let tick = 1000;
  return {
    files,
    async listTree({ scopeModels = [] } = {}) {
      const items = [];
      for (const [relPath, rec] of files.entries()) {
        if (relPath.startsWith("_meta/")) continue;
        const fname = relPath.split("/").pop();
        if (fname === "library.json" || fname.endsWith(".webp") || fname.endsWith(".meta.json")) continue;
        if (scopeModels.length && !relPath.startsWith("_inbox/") && !scopeModels.includes(relPath.split("/")[0]))
          continue;
        const dot = fname.lastIndexOf(".");
        const parent = relPath.includes("/") ? relPath.slice(0, relPath.lastIndexOf("/")) : "";
        items.push({
          relPath,
          name: fname,
          ext: dot >= 0 ? fname.slice(dot) : "",
          sizeBytes: rec.bytes.length,
          mtimeMs: rec.mtimeMs,
          hasLibraryMeta: files.has(`${parent}/library.json`),
          hasSidecarMeta: files.has(`${relPath}.meta.json`),
        });
      }
      return { ok: true, banksRootDir: "mem://Banks", items };
    },
    async readFile(relPath, encoding = "base64") {
      const rec = files.get(relPath);
      if (!rec) return { ok: false, error: "Not found" };
      const content = encoding === "utf8" ? new TextDecoder().decode(rec.bytes) : bytesToBase64(rec.bytes);
      return { ok: true, relPath, encoding, content };
    },
    async writeFileAtomic(relPath, content, encoding = "utf8") {
      const bytes =
        encoding === "utf8"
          ? new TextEncoder().encode(String(content))
          : Uint8Array.from(atob(content), (c) => c.charCodeAt(0));
      files.set(relPath, { bytes, mtimeMs: ++tick });
      return { ok: true, relPath };
    },
    async moveItem(fromRelPath, toRelPath) {
      const rec = files.get(fromRelPath);
      if (!rec) return { ok: false, error: "Missing" };
      files.set(toRelPath, rec);
      files.delete(fromRelPath);
      for (const suf of [".meta.json", ".webp"]) {
        if (files.has(fromRelPath + suf)) {
          files.set(toRelPath + suf, files.get(fromRelPath + suf));
          files.delete(fromRelPath + suf);
        }
      }
      return { ok: true, fromRelPath, toRelPath };
    },
  };
}

describe("@abdsynths/bank-manager-workspace", () => {
  it("detects model by content over mixed folder and marks outOfPlace", async () => {
    const driver = createMemoryDriver();
    const virusSyx = new Uint8Array([0xf0, 0x00, 0x20, 0x33, 0x01, 0x10, 0xf7]);
    await driver.writeFileAtomic("compras_2026/virus_pack.syx", bytesToBase64(virusSyx), "base64");

    const registry = createFormatImporterRegistry({
      detectSysexModel: (bytes) => (bytes[3] === 0x33 ? { modelId: "access-virus-b", confidence: "high" } : null),
    });

    const res = await scanWorkspace({ driver, registry });
    expect(res.unclassified).toHaveLength(0);
    expect(res.banks).toHaveLength(1);
    expect(res.banks[0].modelId).toBe("access-virus-b");
    expect(res.banks[0].outOfPlace).toBe(true);
  });

  it("disambiguates .wav FSK tape by folder hint and custom tape decoder", async () => {
    const driver = createMemoryDriver();
    const wavHeader = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x41, 0x56, 0x45]);
    await driver.writeFileAtomic("roland-juno60/tapes/factory_side_a.wav", bytesToBase64(wavHeader), "base64");

    const registry = createFormatImporterRegistry();
    const res = await scanWorkspace({ driver, registry });
    expect(res.banks).toHaveLength(1);
    expect(res.banks[0].modelId).toBe("roland-juno60");
    expect(res.banks[0].origin).toBe("tapes");
    expect(res.banks[0].tags).toContain("fsk");
  });

  it("places unknown binaries in unclassified tray and supports manual classification + sidecar", async () => {
    const driver = createMemoryDriver();
    await driver.writeFileAtomic(
      "_inbox/mystery.bin",
      bytesToBase64(new Uint8Array([0xde, 0xad, 0xbe, 0xef])),
      "base64",
    );

    const registry = createFormatImporterRegistry();
    const firstScan = await scanWorkspace({ driver, registry });
    expect(firstScan.unclassified).toHaveLength(1);
    expect(firstScan.unclassified[0].hexPreview).toBe("DE AD BE EF");

    const classified = await classifyBank({
      driver,
      relPath: "_inbox/mystery.bin",
      metadata: {
        modelId: "korg-ms2000",
        origin: "commercial",
        libraryName: "Retro Pack",
        author: "SoundLab",
        tags: ["leads", "acid"],
        coverDataUrl: "data:image/webp;base64,UklGRh4AAABXRUJQVlA4",
        manualOverride: true,
      },
      moveFile: true,
    });
    expect(classified.relPath).toBe("korg-ms2000/commercial/retro-pack/mystery.bin");
    expect(driver.files.has("korg-ms2000/commercial/retro-pack/library.json")).toBe(true);
    expect(classified.sidecar.coverHash).toBeTruthy();
    expect(driver.files.has(`_covers/${classified.sidecar.coverHash}.webp`)).toBe(true);

    const secondScan = await scanWorkspace({ driver, registry });
    expect(secondScan.unclassified).toHaveLength(0);
    expect(secondScan.banks[0].tags).toEqual(expect.arrayContaining(["leads", "acid"]));
  });

  it("reads .abdbank v1 JSON and v2 ZIP Store, and repacks manifest + cover.webp on classify", async () => {
    const driver = createMemoryDriver();
    const v1Json = JSON.stringify({ schemaVersion: 1, modelId: "behringer-dm12", bankName: "Legacy V1" });
    await driver.writeFileAtomic("behringer-dm12/user/legacy.abdbank", v1Json, "utf8");

    const enc = new TextEncoder();
    const zipBytes = writeZipStoreEntries(
      new Map([
        ["manifest.json", enc.encode(JSON.stringify({ schemaVersion: 2, modelId: "abd-mcx0x", bankName: "MCX Pack" }))],
        ["patches/p01.json", enc.encode('{"id":1}')],
      ]),
    );
    await driver.writeFileAtomic("_inbox/mcx.abdbank", bytesToBase64(zipBytes), "base64");

    const registry = createFormatImporterRegistry();
    const scan = await scanWorkspace({ driver, registry });
    expect(scan.banks.map((b) => b.modelId).sort()).toEqual(["abd-mcx0x", "behringer-dm12"]);

    await classifyBank({
      driver,
      relPath: "_inbox/mcx.abdbank",
      metadata: {
        modelId: "abd-mcx0x",
        origin: "community",
        libraryName: "Groove Box",
        tags: ["techno"],
        coverDataUrl: "data:image/webp;base64,UklGRh4AAABXRUJQVlA4",
      },
    });
    const movedPath = `${buildClassifiedFolder({ modelId: "abd-mcx0x", origin: "community", libraryName: "Groove Box" })}/mcx.abdbank`;
    const readBack = await driver.readFile(movedPath, "base64");
    const parsed = parseAbdbankBytes(Uint8Array.from(atob(readBack.content), (c) => c.charCodeAt(0)));
    expect(parsed.isZip).toBe(true);
    expect(parsed.manifest.tags).toEqual(["techno"]);
    expect(parsed.entries.has("patches/p01.json")).toBe(true);
    expect(parsed.entries.has("cover.webp")).toBe(false);
    expect(parsed.manifest.coverHash).toBeTruthy();
    expect(driver.files.has(`_covers/${parsed.manifest.coverHash}.webp`)).toBe(true);
  });

  it("uses incremental index cache on second scan when size and mtime match", async () => {
    const driver = createMemoryDriver();
    await driver.writeFileAtomic("abd-modular/user/patch.abdmodbank", JSON.stringify({ name: "Mod1" }), "utf8");
    const readSpy = vi.spyOn(driver, "readFile");
    const registry = createFormatImporterRegistry();

    await scanWorkspace({ driver, registry });
    const firstCalls = readSpy.mock.calls.filter(([p]) => p === "abd-modular/user/patch.abdmodbank").length;
    expect(firstCalls).toBe(1);

    await scanWorkspace({ driver, registry });
    const secondCalls = readSpy.mock.calls.filter(([p]) => p === "abd-modular/user/patch.abdmodbank").length;
    expect(secondCalls).toBe(1);
  });

  it("coverImageCodec scales dimensions proportionally <= 512px and encodes webp", async () => {
    expect(fitDimensions(1024, 512, 512)).toEqual({ width: 512, height: 256 });
    expect(fitDimensions(300, 200, 512)).toEqual({ width: 300, height: 200 });

    const out = await encodeCoverToWebpDataUrl("fake-blob", {
      decodeBitmap: async () => ({ width: 1000, height: 500 }),
      createCanvas: (w, h) => ({
        width: w,
        height: h,
        getContext: () => ({ drawImage: vi.fn() }),
        toDataURL: () => "data:image/webp;base64,MOCKWEBP",
      }),
    });
    expect(out).toBe("data:image/webp;base64,MOCKWEBP");
  });

  it("preserves any custom workspace subfolder name as origin without restricting to hardcoded folders", async () => {
    const driver = createMemoryDriver();
    const junoSyx = new Uint8Array([0xf0, 0x41, 0x35, 0x00, 0xf7]);
    await driver.writeFileAtomic("roland-juno60/directo_2026/live.syx", bytesToBase64(junoSyx), "base64");

    const registry = createFormatImporterRegistry({
      detectSysexModel: (bytes) => (bytes[1] === 0x41 ? { modelId: "roland-juno60", confidence: "high" } : null),
    });
    const res = await scanWorkspace({ driver, registry });
    expect(res.banks).toHaveLength(1);
    expect(res.banks[0].origin).toBe("directo_2026");
    expect(res.banks[0].outOfPlace).toBe(false);
  });

  it("recovers when readFile throws on missing _meta/index.cache.json", async () => {
    const driver = createMemoryDriver();
    const origRead = driver.readFile.bind(driver);
    driver.readFile = async (rel, enc) => {
      if (rel === "_meta/index.cache.json") throw new Error("NotFoundError");
      return origRead(rel, enc);
    };
    const junoSyx = new Uint8Array([0xf0, 0x41, 0x35, 0x00, 0xf7]);
    await driver.writeFileAtomic("roland-juno60/user/test.syx", bytesToBase64(junoSyx), "base64");
    const registry = createFormatImporterRegistry({
      detectSysexModel: (bytes) => (bytes[1] === 0x41 ? { modelId: "roland-juno60", confidence: "high" } : null),
    });
    const res = await scanWorkspace({ driver, registry });
    expect(res.banks).toHaveLength(1);
    expect(res.banks[0].relPath).toBe("roland-juno60/user/test.syx");
  });

  it("builds and scans Brand/Model/Banks/Group hierarchy and isolates scoped models under ABDSynths", async () => {
    expect(buildClassifiedFolder({ brand: "Korg", modelName: "MS2000", kind: "Banks", origin: "Factory" })).toBe(
      "Korg/MS2000/Banks/Factory",
    );
    expect(
      buildClassifiedFolder({
        brand: "ABDSynths",
        modelName: "ABDEep",
        kind: "Banks",
        origin: "User",
        libraryName: "Live Pack",
      }),
    ).toBe("ABDSynths/ABDEep/Banks/User/Live Pack");

    const driver = createMemoryDriver();
    const enc = new TextEncoder();
    const mkZip = (modelId, brand, modelName, bankName) =>
      writeZipStoreEntries(
        new Map([
          ["manifest.json", enc.encode(JSON.stringify({ schemaVersion: 2, modelId, brand, modelName, bankName }))],
          ["patches/bank.json", enc.encode("[]")],
        ]),
      );
    await driver.writeFileAtomic(
      "Korg/MS2000/Banks/Factory/Bank0001.abdbank",
      bytesToBase64(mkZip("korg-ms2000", "Korg", "MS2000", "Bank0001")),
      "base64",
    );
    await driver.writeFileAtomic(
      "ABDSynths/ABDEep/Banks/User/ProSet.abdbank",
      bytesToBase64(mkZip("abd-abyssmind-pro", "ABDSynths", "ABDEep", "ProSet")),
      "base64",
    );
    await driver.writeFileAtomic(
      "ABDSynths/ABDMS2000/Banks/User/SmSet.abdbank",
      bytesToBase64(mkZip("abd-sm002", "ABDSynths", "ABDMS2000", "SmSet")),
      "base64",
    );

    const registry = createFormatImporterRegistry();
    const full = await scanWorkspace({ driver, registry });
    expect(full.banks).toHaveLength(3);
    expect(full.banks.find((b) => b.modelId === "korg-ms2000")).toMatchObject({
      brand: "Korg",
      modelName: "MS2000",
      kind: "Banks",
      origin: "Factory",
      outOfPlace: false,
    });

    const abdeepCatalog = [
      { modelId: "abd-abyssmind-pro", brand: "ABDSynths", modelName: "ABDEep" },
      { modelId: "behringer-deepmind12", brand: "Behringer", modelName: "DeepMind 12" },
    ];
    const scoped = await scanWorkspace({
      driver,
      registry,
      scopeModels: ["behringer-deepmind12", "abd-abyssmind-pro"],
      modelCatalog: abdeepCatalog,
    });
    expect(scoped.banks.map((b) => b.relPath)).toEqual(["ABDSynths/ABDEep/Banks/User/ProSet.abdbank"]);
  });
});
