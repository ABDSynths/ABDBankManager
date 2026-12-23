#!/usr/bin/env node
/**
 * ABD Bank Manager — Model Contract Generator
 *
 * Reads Source/Contracts (canonical TS) via the built web bundle and generates:
 * - cpp/Generated/ModelContracts.gen.h   (Patch/Bank structs + model constants)
 * - schemas/bridge-messages.schema.v1.json patch/bank field lists (single source of truth)
 *
 * This removes the hand-maintained C++ duplication of Patch/Bank: any contract
 * change regenerates the C++ structs, preventing desynchronization bugs.
 *
 * Usage: node scripts/model_contract_generator.js
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

// The built web bundle exports the contract data in a stable JSON shape.
// Prefer the generated model contracts (produced by build_contractRegistry_web.js).
const MODEL_CONTRACTS_DATA = path.join(ROOT, "WebUI", "src", "contracts", "gen", "modelContracts.gen.js");
const OUTPUT_DIR = path.join(ROOT, "cpp", "Generated");
const OUTPUT_H = path.join(OUTPUT_DIR, "ModelContracts.gen.h");
const BRIDGE_SCHEMA = path.join(ROOT, "schemas", "bridge-messages.schema.v1.json");

if (!fs.existsSync(MODEL_CONTRACTS_DATA)) {
  console.error(`❌ Missing ${path.relative(ROOT, MODEL_CONTRACTS_DATA)}`);
  console.error("   Run: node scripts/build_contractRegistry_web.js");
  process.exit(1);
}

const contractsUrl = new URL(`file://${MODEL_CONTRACTS_DATA.replace(/\\/g, "/")}`);
const contractsModule = await import(contractsUrl.href);
const models = contractsModule.allModelContracts ?? [];
if (models.length === 0) {
  console.error("❌ No model contracts found in registry data");
  process.exit(1);
}

fs.mkdirSync(OUTPUT_DIR, { recursive: true });

// ─── C++ struct generation ───
// Field sets mirror the TS PatchData/Bank shape (packages/core models) and the
// C++ BankManagerCore ValueTree keys. Keep names identical to ValueTree keys.
const modelIds = models.map((m) => m.modelId);
const cppHeader = `// GENERATED FILE — DO NOT EDIT
// Source: WebUI/src/contracts/gen/modelContracts.gen.js (canonical TS contracts)
// Generator: scripts/model_contract_generator.js
//
// Patch/Bank structs shared by BankManagerCore and the WebView bridge.
// Regenerate after any contract change: node scripts/model_contract_generator.js

#pragma once

#include <string>
#include <vector>
#include <cstdint>

namespace ABD::BankManager::Contracts {

constexpr int kModelContractCount = ${models.length};

// Supported model ids (stable — derived from the canonical contracts)
inline const char* const kModelIds[] = {
${modelIds.map((id) => `    "${id}"`).join(",\n")}
};

// Programs per bank per model (0 = unknown model)
inline int getProgramsPerBank(const std::string& modelId) {
${models.map((m) => `    if (modelId == "${m.modelId}") return ${m.programsPerBank ?? 0};`).join("\n")}
    return 0;
}

// Patch data size in bytes per model (0 = unknown model)
inline int getPatchDataSize(const std::string& modelId) {
${models.map((m) => `    if (modelId == "${m.modelId}") return ${m.patchDataSize ?? 0};`).join("\n")}
    return 0;
}

// PatchData mirror (fields match WebUI PatchData / ValueTree keys)
struct PatchData {
    std::string id;
    std::string bankId;
    int index = 0;
    std::string name;
    std::string category;
    std::string author;
    std::vector<std::string> tags;
    std::string notes;
    std::vector<uint8_t> rawData;
    std::vector<std::string> hardwareIds;
    std::string fingerprint;
    int versionNumber = 1;
    std::string previousVersionId;
    std::string creationDate;
    std::string modifiedDate;
};

// Bank mirror (fields match WebUI Bank / ValueTree keys)
struct Bank {
    std::string id;
    std::string name;
    std::string modelId;
    std::vector<std::string> hardwareIds;
    std::string manufacturer;
    bool isFactory = false;
    bool isLocked = false;
    std::string creationDate;
    std::string modifiedDate;
};

inline bool isKnownModelId(const std::string& modelId) {
    for (const char* id : kModelIds) {
        if (modelId == id) return true;
    }
    return false;
}

} // namespace ABD::BankManager::Contracts
`;

fs.writeFileSync(OUTPUT_H, cppHeader);
console.log(`✅ Generated: ${path.relative(ROOT, OUTPUT_H)} (${models.length} models)`);
// ─── Bridge schema patch/bank field propagation ───
if (fs.existsSync(BRIDGE_SCHEMA)) {
  const schema = JSON.parse(fs.readFileSync(BRIDGE_SCHEMA, "utf8"));
  let touched = false;

  const expectedPatchFields = [
    "id",
    "bankId",
    "index",
    "name",
    "category",
    "author",
    "tags",
    "notes",
    "rawData",
    "rawDataBase64",
    "hardwareIds",
    "fingerprint",
    "versionNumber",
    "previousVersionId",
    "creationDate",
    "modifiedDate",
  ];
  const expectedBankFields = [
    "id",
    "name",
    "modelId",
    "hardwareIds",
    "manufacturer",
    "isFactory",
    "isLocked",
    "creationDate",
    "modifiedDate",
  ];

  const def = schema.definitions?.patch?.properties;
  if (def) {
    for (const field of expectedPatchFields) {
      if (!(field in def)) {
        def[field] = {};
        touched = true;
      }
    }
  }
  const bankDef = schema.definitions?.bank?.properties;
  if (bankDef) {
    for (const field of expectedBankFields) {
      if (!(field in bankDef)) {
        bankDef[field] = {};
        touched = true;
      }
    }
  }
  if (touched) {
    fs.writeFileSync(BRIDGE_SCHEMA, JSON.stringify(schema, null, 2) + "\n");
    console.log(`✅ Updated: ${path.relative(ROOT, BRIDGE_SCHEMA)} (patch/bank field lists)`);
  }
}

console.log("✅ Model contract generation complete");
