// @vitest-environment node
/**
 * @file workspaceEdgeCases.test.js
 * @brief Casos borde: zipExplode (Implode), romplerBankHelper, importDedupe, catalogAssetMirror.
 */

import { describe, expect, it } from "vitest";
import { explodeZipImplode } from "../src/zipExplode.js";
import { isStructuredRomplerManifest, extractRomplerPatches } from "../src/romplerBankHelper.js";
import { computeParsedContentHash, computeBinaryHash } from "../src/importDedupe.js";
import { mirrorCatalogAssetsToCovers } from "../src/catalogAssetMirror.js";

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
        items.push({ relPath, name: fname, sizeBytes: rec.bytes.length });
      }
      return { ok: true, items };
    },
    async readFile(relPath, encoding = "base64") {
      const rec = files.get(relPath);
      if (!rec) return { ok: false, error: "Not found" };
      const content =
        encoding === "utf8" ? new TextDecoder().decode(rec.bytes) : btoa(String.fromCharCode(...rec.bytes));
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
  };
}

describe("workspaceEdgeCases", () => {
  describe("zipExplode (Implode Method 6)", () => {
    it("retorna vacío sin lanzar para entrada no válida o sin tamaño", async () => {
      const empty = explodeZipImplode(new Uint8Array([0, 1, 2]), 0, 0);
      expect(empty.length).toBe(0);
      const notU8 = explodeZipImplode("no-u8", 0, 10);
      expect(notU8.length).toBe(0);
    });

    it("rechaza datos truncados/corruptos sin excepción no controlada", async () => {
      let threw = false;
      try {
        // Árbol de literales incompleto (truncado) con uncompSize > 0
        const truncated = new Uint8Array([0x00, 0x01, 0x02, 0x03]);
        explodeZipImplode(truncated, 4, 64);
      } catch (e) {
        threw = true;
        expect(e).toBeInstanceOf(Error);
      }
      expect(threw).toBe(true);
    });
  });

  describe("romplerBankHelper", () => {
    it("isStructuredRomplerManifest detecta abd_structured_rompler", () => {
      expect(isStructuredRomplerManifest({ formatId: "abd_structured_rompler" })).toBe(true);
      expect(isStructuredRomplerManifest({ drumKits: [{ id: "k1", name: "Kit" }] })).toBe(true);
      expect(isStructuredRomplerManifest({ tones: [{ id: "t1", name: "Tone" }] })).toBe(true);
      expect(isStructuredRomplerManifest({ wavePool: [{ id: "w1", name: "Wave" }] })).toBe(true);
      expect(isStructuredRomplerManifest({ formatId: "other" })).toBe(false);
      expect(isStructuredRomplerManifest({})).toBe(false);
    });

    it("extractRomplerPatches extrae drumKits y tones sin modificar el manifest", () => {
      const manifest = {
        schemaVersion: "1.0.0",
        formatId: "abd_structured_rompler",
        drumKits: [
          {
            id: "k1",
            name: "Drum Kit A",
            category: "Drums",
            subBank: "A",
            slots: [{ midiNote: 36, name: "Kick" }],
            defaultSequence: { notes: [] },
          },
        ],
        tones: [{ id: "t1", name: "Lead Synth", category: "Leads", subBank: "B" }],
        wavePool: [{ id: "w1", name: "Saw", rootKey: 60, playMode: "oneshot" }],
        author: "ABD",
      };
      const before = JSON.stringify(manifest);
      const patches = extractRomplerPatches(manifest);
      expect(patches.length).toBe(2);
      expect(patches[0].kind).toBe("drum_kit");
      expect(patches[0].name).toBe("Drum Kit A");
      expect(patches[1].kind).toBe("tone");
      expect(patches[1].name).toBe("Lead Synth");
      expect(JSON.stringify(manifest)).toBe(before); // no destructivo
    });
  });

  describe("importDedupe (computeParsedContentHash)", () => {
    it("mismo contenido parseado -> mismo hash, distinto nombre/formato", async () => {
      const patches = [{ name: "Bass", params: { cutoff: 1000 } }];
      const h1 = await computeParsedContentHash({ patches }, new Uint8Array([1, 2, 3]), ".abdbank");
      const h2 = await computeParsedContentHash({ patches }, new Uint8Array([9, 9, 9]), ".syx");
      expect(h1).toBe(h2);
    });

    it("distinto contenido -> hash distinto", async () => {
      const h1 = await computeParsedContentHash({ patches: [{ name: "A" }] }, new Uint8Array([1]), ".abdbank");
      const h2 = await computeParsedContentHash({ patches: [{ name: "B" }] }, new Uint8Array([1]), ".abdbank");
      expect(h1).not.toBe(h2);
    });

    it("fallback a huella binaria cuando no hay patches", async () => {
      const bytes = new Uint8Array([1, 2, 3, 4]);
      const h = await computeParsedContentHash({}, bytes, ".syx");
      expect(h).toBe(await computeBinaryHash(bytes));
    });
  });

  describe("catalogAssetMirror (mirrorCatalogAssetsToCovers)", () => {
    it("espeja assets en _covers/ y evita reescrituras con mirroredCache", async () => {
      const driver = createMemoryDriver();
      const catalog = [
        {
          modelCoverUrl: "data:image/webp;base64,UklGRh4AAABXRUJQVlA4",
          brandLogoUrl: "data:image/svg+xml;utf8,<svg/>",
        },
      ];
      const mirroredCache = new Set();
      const r1 = await mirrorCatalogAssetsToCovers({ driver, catalog, mirroredCache });
      expect(r1.mirroredCount).toBeGreaterThan(0);
      expect(r1.assets.length).toBeGreaterThan(0);
      const hasCover = [...driver.files.keys()].some((k) => k.startsWith("_covers/"));
      expect(hasCover).toBe(true);

      const r2 = await mirrorCatalogAssetsToCovers({ driver, catalog, mirroredCache });
      expect(r2.skippedCount).toBeGreaterThan(0);
      expect(r2.mirroredCount).toBe(0);
    });

    it("retorna vacío sin driver ni catálogo", async () => {
      const empty = await mirrorCatalogAssetsToCovers({ driver: undefined, catalog: [] });
      expect(empty.mirroredCount).toBe(0);
      expect(empty.skippedCount).toBe(0);
      expect(empty.assets).toEqual([]);
    });
  });
});
