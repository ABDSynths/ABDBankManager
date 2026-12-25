#!/usr/bin/env node
/**
 * ABD Bank Manager — ContractRegistry Data Build (WebUI)
 *
 * Genera `contractRegistry.gen.js` directamente desde `createStandaloneRegistry()`
 * en `Source/Contracts/ContractRegistry.ts` (fuente canónica ABDShared) usando esbuild.
 *
 * Uso: node scripts/build_contractRegistry_web.js
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { tmpdir } from "os";
import { build } from "esbuild";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

const REGISTRY_ENTRY = path.join(ROOT, "Source", "Contracts", "ContractRegistry.ts");
const OUT_DIR = path.join(ROOT, "WebUI", "src", "contracts", "gen");
const OUT_FILE = path.join(OUT_DIR, "contractRegistry.gen.js");

async function main() {
  if (!fs.existsSync(REGISTRY_ENTRY)) {
    throw new Error(`ContractRegistry.ts no encontrado en ${REGISTRY_ENTRY}`);
  }

  const tmpBundle = path.join(tmpdir(), `abdbm-registry-build-${process.pid}.mjs`);
  try {
    await build({
      entryPoints: [REGISTRY_ENTRY],
      bundle: true,
      format: "esm",
      platform: "node",
      target: "es2022",
      outfile: tmpBundle,
      logLevel: "warning",
      sourcemap: false,
    });
    const mod = await import(`file://${tmpBundle.replace(/\\/g, "/")}`);
    const registry = mod.createStandaloneRegistry();
    const models = registry.getModels();
    const importAdapters = registry.getImportAdapters().map((a) => ({
      adapterId: a.adapterId,
      displayName: a.displayName,
      targetModelIds: [...(a.targetModelIds || [])],
    }));
    const exportAdapters = registry.getExportAdapters().map((a) => ({
      adapterId: a.adapterId,
      displayName: a.displayName,
      targetModelIds: [...(a.targetModelIds || [])],
    }));
    const hardwareLinks = registry.getHardwareLinks().map((l) => ({
      modelId: l.modelId,
      displayName: l.constructor?.name?.replace(/HardwareLink$/, " Hardware Link") || `${l.modelId} Hardware Link`,
    }));

    const data = {
      mode: registry.mode,
      issues: registry.getIssues(),
      hardwareLinks: {},
      importAdapters: {},
      exportAdapters: {},
      registeredModelIds: models.map((m) => m.modelId),
      modelMetadata: {},
    };

    for (const model of models) {
      const id = model.modelId;
      data.hardwareLinks[id] = hardwareLinks.filter((l) => l.modelId === id);
      data.importAdapters[id] = importAdapters.filter((a) => a.targetModelIds.includes(id));
      data.exportAdapters[id] = exportAdapters.filter((a) => a.targetModelIds.includes(id));
      data.modelMetadata[id] = {
        modelId: id,
        displayName: model.displayName,
        thumbnail: model.thumbnail,
        manufacturer: model.manufacturer,
        bankCapacity: model.bankCapacity,
        programsPerBank: model.programsPerBank,
        patchDataSize: model.patchDataSize,
        patchNameMaxLength: model.patchNameMaxLength,
        categories: model.categories,
        defaultCategory: model.defaultCategory,
        sysexManufacturerId: model.sysexManufacturerId,
        formatVersion: model.formatVersion,
        compatibleModels: model.compatibleModels || [],
      };
    }

    fs.mkdirSync(OUT_DIR, { recursive: true });
    const banner = `// GENERATED FILE — DO NOT EDIT\n// Generator: scripts/build_contractRegistry_web.js\n// Fuente canónica: Source/Contracts/ContractRegistry.ts (ABDShared SSOT)\n`;
    const artifactContent = banner + `export const contractRegistryData = ${JSON.stringify(data, null, 2)};\n`;
    fs.writeFileSync(OUT_FILE, artifactContent);
    console.log(
      `Generated: ${path.relative(ROOT, OUT_FILE)} (${models.length} models, ${(artifactContent.length / 1024).toFixed(1)} KB)`,
    );
  } finally {
    try {
      fs.rmSync(tmpBundle, { force: true });
    } catch {
      /* ignore */
    }
  }
}

main().catch((e) => {
  console.error("build_contractRegistry_web failed:", e);
  process.exit(1);
});
