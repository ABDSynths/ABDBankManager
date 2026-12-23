#!/usr/bin/env node
/**
 * ABD Bank Manager — Contract Validator (ABDSharedAssets SSOT)
 *
 * Compara los ModelContracts TypeScript (Source/Contracts/Models — fuente de la
 * lógica runtime de BankManager) contra los contratos normativos JSON de
 * ABDSharedAssets/contracts (fuente única de verdad del ecosistema ABDSynths:
 * ABDAudioLab, HardwareMidiDetect, ABDMS2000, ...).
 *
 * Reglas:
 *   - Identidad por alias: el JSON declara `id` canónico (snake_case) y
 *     `aliases` (p. ej. kebab-case de BankManager). El validator resuelve el
 *     modelId del TS mediante alias; los ids kebab son alias válidos hasta que
 *     cada subsistema migre al canónico.
 *   - Campos STRICT (deben coincidir exactamente cuando ambos lados los
 *     declaran): bankCapacity, banksCount, programsPerBank, patchDataSize,
 *     patchNameMaxLength, compatibleModels.
 *   - Campos INFO (solo se reportan si difieren; aún sin decisiones caso a
 *     caso): categories, defaultCategory, addressingFormat.
 *   - COVERAGE: modelIds del TS sin JSON asociado y JSON con bankManagement sin
 *     TS asociado se listan como pendientes (no fallan).
 *
 * Salida: exit 0 si no hay errores STRICT; exit 1 en caso contrario.
 * Uso: node scripts/sync_contracts.mjs   (también: npm run sync-contracts)
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { build } from "esbuild";
import { tmpdir } from "os";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");
const SHARED_CONTRACTS_DIR = path.resolve(ROOT, "..", "ABDShared", "Contracts");

console.log("================================================================");
console.log("  ABD Bank Manager — Contract Validation vs ABDSharedAssets");
console.log(`  Normative SSOT: ${SHARED_CONTRACTS_DIR}`);
console.log("================================================================\n");

if (!fs.existsSync(SHARED_CONTRACTS_DIR)) {
  console.error(`ERROR: shared contracts directory not found: ${SHARED_CONTRACTS_DIR}`);
  process.exit(1);
}

// ─── 1. Load normative JSON contracts (with alias resolution) ───

const jsonById = new Map(); // canonical id -> contract
const aliasToCanonical = new Map(); // any alias/kebab -> canonical id

for (const file of fs
  .readdirSync(SHARED_CONTRACTS_DIR)
  .filter(
    (f) =>
      f.endsWith(".json") && f !== "hardware_profile.schema.json" && !f.includes("spec") && !f.includes("submodules"),
  )) {
  const fullPath = path.join(SHARED_CONTRACTS_DIR, file);
  try {
    const data = JSON.parse(fs.readFileSync(fullPath, "utf8"));
    if (!data.bankManagement) continue;
    if (jsonById.has(data.id)) {
      console.error(`ERROR: duplicate canonical id '${data.id}' in ${file}`);
      process.exit(1);
    }
    jsonById.set(data.id, { file, data });
    aliasToCanonical.set(data.id, data.id);
    for (const alias of data.aliases || []) {
      if (aliasToCanonical.has(alias) && aliasToCanonical.get(alias) !== data.id) {
        console.error(`ERROR: alias '${alias}' declared in ${file} already maps to '${aliasToCanonical.get(alias)}'`);
        process.exit(1);
      }
      aliasToCanonical.set(alias, data.id);
    }
  } catch (err) {
    console.error(`ERROR: failed parsing ${file}: ${err.message}`);
    process.exit(1);
  }
}

function resolveToCanonical(modelId) {
  return aliasToCanonical.get(modelId) || null;
}

console.log(`Loaded ${jsonById.size} normative JSON contracts with bankManagement.\n`);

// ─── 2. Bundle the TS ModelContracts (same pipeline as build_contracts_web) ───

const ENTRY = path.join(ROOT, "Source", "Contracts", "Models", "index.ts");
const OUT_FILE = path.join(tmpdir(), `abdbm-contracts-validate-${process.pid}.mjs`);

let tsContracts = [];
let bundleError = null;
try {
  await build({
    entryPoints: [ENTRY],
    bundle: true,
    format: "esm",
    platform: "node",
    target: "es2022",
    outfile: OUT_FILE,
    logLevel: "silent",
    sourcemap: false,
  });
  const mod = await import(`file://${OUT_FILE.replace(/\\/g, "/")}`);
  tsContracts = (mod.allModelContracts || []).filter(Boolean);
} catch (err) {
  bundleError = err;
} finally {
  try {
    fs.rmSync(OUT_FILE, { force: true });
  } catch {
    /* ignore */
  }
}

if (bundleError) {
  console.error(`ERROR: could not bundle TS ModelContracts: ${bundleError.message}`);
  process.exit(1);
}
console.log(`Bundled ${tsContracts.length} TS ModelContracts from Source/Contracts/Models.\n`);

// ─── 3. Compare ───

const STRICT_FIELDS = ["bankCapacity", "banksCount", "programsPerBank", "patchDataSize", "patchNameMaxLength"];
const INFO_FIELDS = ["categories", "defaultCategory", "addressingFormat"];

let errors = 0;
let warnings = 0;
let compared = 0;

function fieldLabel(bm, key) {
  if (key === "compatibleModels") return bm.compatibleModels || [];
  return bm[key];
}

const header = "Model".padEnd(26) + "Field".padEnd(22) + "TS".padEnd(34) + "JSON (SSOT)".padEnd(34) + "Level";
console.log(header);
console.log("-".repeat(header.length + 6));

for (const ts of tsContracts) {
  const canonicalId = resolveToCanonical(ts.modelId);

  if (!canonicalId) {
    console.log(`${ts.modelId.padEnd(26)}${"(no JSON contract)".padEnd(22)}${"".padEnd(34)}${"".padEnd(34)}COVERAGE`);
    warnings++;
    continue;
  }

  const json = jsonById.get(canonicalId).data;
  const bm = json.bankManagement;
  compared++;

  // STRICT: numeric/structural fields
  for (const key of STRICT_FIELDS) {
    if (bm[key] === undefined) continue; // JSON may omit optional fields
    const a = ts[key];
    const b = bm[key];
    if (a !== undefined && a !== b) {
      console.log(`${ts.modelId.padEnd(26)}${key.padEnd(22)}${String(a).padEnd(34)}${String(b).padEnd(34)}ERROR`);
      errors++;
    }
  }

  // STRICT: compatibleModels (set comparison, order-insensitive).
  // El TS puede auto-incluirse (patrón buildAiraContract); se normaliza fuera
  // porque el compartido getHardwareIds() añade el propio id dinámicamente.
  {
    const a = (ts.compatibleModels || []).filter((id) => id !== ts.modelId).sort();
    const b = [...(bm.compatibleModels || [])].sort();
    if (JSON.stringify(a) !== JSON.stringify(b)) {
      console.log(
        `${ts.modelId.padEnd(26)}${"compatibleModels".padEnd(22)}${JSON.stringify(ts.compatibleModels || []).padEnd(34)}${JSON.stringify(bm.compatibleModels || []).padEnd(34)}ERROR`,
      );
      errors++;
    }
  }

  // INFO: pending case-by-case decisions
  for (const key of INFO_FIELDS) {
    if (bm[key] === undefined) continue;
    const a = ts[key];
    const b = fieldLabel(bm, key);
    const aNorm = Array.isArray(a) ? JSON.stringify(a) : String(a);
    const bNorm = Array.isArray(b) ? JSON.stringify(b) : String(b);
    if (a !== undefined && aNorm !== bNorm) {
      console.log(`${ts.modelId.padEnd(26)}${key.padEnd(22)}${aNorm.padEnd(34)}${bNorm.padEnd(34)}INFO`);
      warnings++;
    }
  }
}

console.log("-".repeat(header.length + 6));

// Coverage: JSON contracts without a TS counterpart
for (const [id] of jsonById) {
  const hasTs = tsContracts.some((ts) => resolveToCanonical(ts.modelId) === id);
  if (!hasTs) {
    console.log(`${id.padEnd(26)}${"(no TS ModelContract)".padEnd(22)}${"".padEnd(34)}${"".padEnd(34)}COVERAGE`);
    warnings++;
  }
}

console.log(`
----------------------------------------------------------------`);
console.log(`Compared: ${compared} | Errors (STRICT): ${errors} | Warnings (INFO/COVERAGE): ${warnings}`);
console.log("----------------------------------------------------------------\n");

if (errors > 0) {
  console.error("FAILED: TS ModelContracts diverge from ABDSharedAssets normative contracts.");
  console.error("Fix the STRICT divergences above (the JSON in ABDSharedAssets/contracts is the source of truth).");
  process.exit(1);
}

console.log("OK: TS ModelContracts consistent with ABDSharedAssets (STRICT fields).");
console.log(
  "NOTE: COVERAGE pendings = TS variants sin contrato JSON propio (crear en ABDSharedAssets cuando proceda).",
);
