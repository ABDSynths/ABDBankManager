import { describe, expect, it } from "vitest";
import {
  bytesToBase64,
  createFormatImporterRegistry,
  isPendingRelPath,
  promotePendingBank,
  scanWorkspace,
  stageToPending,
} from "../src/index.js";

function createMemoryDriver() {
  const files = new Map();
  let tick = 1000;
  return {
    files,
    async listTree({ scopeModels = [], includePending = false } = {}) {
      const items = [];
      for (const [relPath, rec] of files.entries()) {
        if (relPath.startsWith("_meta/")) continue;
        if (!includePending && relPath.startsWith("_pending/")) continue;
        const fname = relPath.split("/").pop();
        if (fname === "library.json" || fname.endsWith(".webp") || fname.endsWith(".meta.json")) continue;
        if (scopeModels.length) {
          const head = relPath.split("/")[0];
          const allowed = head === "_inbox" || (includePending && head === "_pending") || scopeModels.includes(head);
          if (!allowed) continue;
        }
        const dot = fname.lastIndexOf(".");
        items.push({
          relPath,
          name: fname,
          ext: dot >= 0 ? fname.slice(dot) : "",
          sizeBytes: rec.bytes.length,
          mtimeMs: rec.mtimeMs,
          hasLibraryMeta: false,
          hasSidecarMeta: files.has(`${relPath}.meta.json`),
        });
      }
      return { ok: true, banksRootDir: "mem://WORKING FOLDER", items };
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
      return { ok: true, fromRelPath, toRelPath };
    },
  };
}

describe("_pending curation workflow", () => {
  it("aisla _pending/ en escaneos normales y lo expone con includePending=true", async () => {
    const driver = createMemoryDriver();
    const syx = new Uint8Array([0xf0, 0x41, 0x10, 0x14, 0x12, 0xf7]);
    await driver.writeFileAtomic("ABDSynths/ABDRD50/Banks/Factory/d50_live.syx", bytesToBase64(syx), "base64");
    await driver.writeFileAtomic("_pending/Roland/D-50/d50_uncurated.syx", bytesToBase64(syx), "base64");

    const registry = createFormatImporterRegistry({
      detectSysexModel: (bytes) => (bytes[3] === 0x14 ? { modelId: "roland-d50", confidence: "high" } : null),
    });

    const liveScan = await scanWorkspace({ driver, registry });
    expect(liveScan.banks).toHaveLength(1);
    expect(liveScan.banks[0].relPath).toBe("ABDSynths/ABDRD50/Banks/Factory/d50_live.syx");
    expect(liveScan.pending).toHaveLength(0);

    const curationScan = await scanWorkspace({ driver, registry, includePending: true });
    expect(curationScan.banks).toHaveLength(2);
    expect(curationScan.pending).toHaveLength(1);
    expect(curationScan.pending[0].isPending).toBe(true);
    expect(curationScan.pending[0].outOfPlace).toBe(true);
  });

  it("stageToPending y promotePendingBank mueven atómicamente a Banks/Factory o Banks/User", async () => {
    const driver = createMemoryDriver();
    const syx = new Uint8Array([0xf0, 0x41, 0x10, 0x14, 0x12, 0xf7]);
    await driver.writeFileAtomic("_inbox/dump_sin_curar.syx", bytesToBase64(syx), "base64");

    const staged = await stageToPending({
      driver,
      sourceRelPath: "_inbox/dump_sin_curar.syx",
      brand: "Roland",
      modelName: "D-50",
    });
    expect(isPendingRelPath(staged.toRelPath)).toBe(true);
    expect(staged.toRelPath).toBe("_pending/Roland/D-50/dump_sin_curar.syx");

    const promoted = await promotePendingBank({
      driver,
      relPath: staged.toRelPath,
      targetTier: "factory",
      suiteModelFolder: "ABDRD50",
      metadata: {
        modelId: "roland-d50",
        brand: "Roland",
        modelName: "D-50",
        displayName: "D-50 Curated Bank",
      },
    });
    expect(promoted.ok).toBe(true);
    expect(promoted.relPath).toBe("ABDSynths/ABDRD50/Banks/Factory/dump_sin_curar.syx");
    expect(driver.files.has("_pending/Roland/D-50/dump_sin_curar.syx")).toBe(false);
    expect(driver.files.has("ABDSynths/ABDRD50/Banks/Factory/dump_sin_curar.syx.meta.json")).toBe(true);
  });
});
