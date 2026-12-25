/**
 * @file standaloneWorkspaceHelper.js
 * @brief Índice de hashes del workspace y asistente de migración al cambiar banksRootDir.
 */

import { createWebFsAccessDriver } from "@abdsynths/shared/utils/BanksStorage/webFsAccessDriver.js";
import { createContractSysexDetector } from "@abdsynths/shared/components/BankManager/contractBankHelper.js";
import { extractSysexFromSmf } from "@abdsynths/shared/bank-manager-core";
import { openWorkspaceMigrationModal } from "@abdsynths/shared/components/BankManager/workspaceMigrationModal.js";
import {
  classifyBank,
  loadWorkspaceCatalogOverrides,
  migrateWorkspaceSelection,
  mirrorCatalogAssetsToCovers,
} from "@abdsynths/bank-manager-workspace";

const mirroredUrlsByRoot = new Map();

export async function syncWorkspaceCatalog({ driver, baseCatalog = [], rootKey = "default" } = {}) {
  const res = await loadWorkspaceCatalogOverrides({ driver, baseCatalog });
  let cache = mirroredUrlsByRoot.get(rootKey);
  if (!cache) {
    cache = new Set();
    mirroredUrlsByRoot.set(rootKey, cache);
  }
  await mirrorCatalogAssetsToCovers({ driver, catalog: res.catalog, mirroredCache: cache }).catch(() => null);
  return res;
}

function parseHeaderBytes(hdr) {
  const tokens = String(hdr || "").match(/[0-9a-f]{2}/gi);
  if (!tokens?.length) return [];
  const bytes = tokens.map((t) => parseInt(t, 16));
  if (bytes[0] === 0xf0) bytes.shift();
  if (bytes.length && bytes[bytes.length - 1] === 0xf7) bytes.pop();
  return bytes;
}

function frameMatchesHeader(frame, hdrBytes) {
  if (!frame || frame[0] !== 0xf0 || !hdrBytes.length || frame.length < hdrBytes.length + 2) return false;
  return hdrBytes.every((b, i) => frame[1 + i] === b);
}

export function createCatalogAwareSysexDetector(contracts = [], getCatalog = null) {
  const baseDetect = createContractSysexDetector(contracts);
  return (bytes, ctx = {}) => {
    const hit = baseDetect(bytes, ctx);
    if (hit) return hit;
    if (!bytes || bytes.length < 4) return null;
    const isSmf = bytes[0] === 0x4d && bytes[1] === 0x54 && bytes[2] === 0x68 && bytes[3] === 0x64;
    const frames = isSmf ? extractSysexFromSmf(bytes) : bytes[0] === 0xf0 ? [bytes] : [];
    if (!frames.length) return null;
    const customModels = (typeof getCatalog === "function" ? getCatalog() : []).filter(
      (m) => m?.custom && m?.sysexHeader,
    );
    for (const m of customModels) {
      const hdr = parseHeaderBytes(m.sysexHeader);
      if (hdr.length && frames.some((f) => frameMatchesHeader(f, hdr))) {
        return { modelId: m.modelId, confidence: "medium" };
      }
    }
    return null;
  };
}

export function buildWorkspaceFingerprintSet(banks = []) {
  return new Set(
    (banks || [])
      .filter((b) => (b?.contentHash || b?.sourceFingerprint) && b?.modelId)
      .map((b) => `${String(b.modelId).toLowerCase()}::${b.contentHash || b.sourceFingerprint}`),
  );
}

export function buildWorkspaceBanksIndex(banks = []) {
  const map = new Map();
  for (const b of banks || []) {
    if (!b?.relPath || !b?.modelId) continue;
    const mid = String(b.modelId).toLowerCase();
    for (const h of [
      b.contentHash,
      b.baseContentHash,
      b.sourceFingerprint,
      ...(b.sources || []).map((s) => s?.sourceHash),
    ]) {
      if (h && !map.has(`${mid}::${h}`)) map.set(`${mid}::${h}`, b.relPath);
    }
  }
  return map;
}

export async function pickWorkspaceDirWithMigration({ driver, getBanks, getLocale, onDone, setStatus }) {
  const prevCfg = await driver.getConfig().catch(() => null);
  const prevHandle = driver.getHandle?.() || null;
  const prevDir = prevCfg?.banksRootDir || "";
  const prevBanks = (getBanks?.() || []).filter((b) => b && !b.isBuiltIn);

  const res = await driver.pickBanksRootDir();
  const nextDir = typeof res === "string" ? res : res?.banksRootDir;
  if (prevHandle && prevBanks.length && nextDir && nextDir !== prevDir) {
    const sourceDriver = createWebFsAccessDriver(prevHandle);
    openWorkspaceMigrationModal({
      fromDir: prevDir,
      toDir: nextDir,
      banks: prevBanks,
      locale: getLocale?.() || "es",
      onStartFresh: () => onDone?.(),
      onMigrate: async ({ relPaths, mode }) => {
        if (!relPaths?.length) {
          await onDone?.();
          return;
        }
        const mig = await migrateWorkspaceSelection({ sourceDriver, targetDriver: driver, relPaths, mode });
        const n = mig.copied.length + mig.moved.length;
        setStatus?.(`Migrated ${n} bank(s)${mig.errors.length ? `, ${mig.errors.length} errors` : ""}`);
        await onDone?.();
      },
    });
  } else {
    await onDone?.();
  }
  return res;
}

export async function saveStandaloneProperties({ driver, catalog = [], bank, payload, refresh }) {
  const c = catalog.find((m) => m.modelId === (payload.modelId || bank.modelId));
  await classifyBank({
    driver,
    relPath: bank.relPath,
    metadata: {
      ...payload,
      brand: c?.brand || bank.brand || "",
      modelName: c?.modelName || bank.modelName || "",
      kind: bank.kind || "Banks",
    },
    moveFile: payload.moveFile,
  });
  await refresh?.();
}

export async function classifyStandaloneUnclassified({ driver, catalog = [], item, payload, refresh }) {
  const c = catalog.find((m) => m.modelId === payload.modelId);
  await classifyBank({
    driver,
    relPath: item.relPath,
    metadata: { ...payload, brand: c?.brand || "", modelName: c?.modelName || "", kind: "Banks" },
    moveFile: payload.moveFile !== false,
  });
  await refresh?.();
}

export async function organizeStandaloneBanks({ driver, catalog = [], items = [], refresh }) {
  for (const b of items || []) {
    const c = catalog.find((m) => m.modelId === b.modelId);
    await classifyBank({
      driver,
      relPath: b.relPath,
      metadata: {
        modelId: b.modelId,
        brand: c?.brand || "",
        modelName: c?.modelName || "",
        kind: b.kind || "Banks",
        origin: b.origin || "User",
        libraryName: b.libraryName,
      },
      moveFile: true,
    });
  }
  await refresh?.();
}

export function promptStandaloneImport(importFiles) {
  return new Promise((resolve) => {
    const inp = document.createElement("input");
    inp.type = "file";
    inp.multiple = true;
    inp.accept = ".zip,.abdbank,.abdmodbank,.abdmod,.abdpart,.abdmulti,.syx,.mid,.json";
    inp.onchange = async () => {
      await importFiles(inp.files);
      resolve();
    };
    inp.click();
  });
}
