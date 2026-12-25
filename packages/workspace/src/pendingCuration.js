/**
 * @file pendingCuration.js
 * @brief Gestión de la bandeja oficial _pending/ y promoción atómica hacia Banks/Factory o Banks/User.
 */

import { classifyBank, sanitizeFolderName } from "./bankClassifier.js";

const KIND_RE = /^(banks|presets|tapes)$/i;
export const normKey = (v) =>
  String(v || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");

export function isPendingRelPath(relPath) {
  const parts = String(relPath || "")
    .split("/")
    .filter(Boolean);
  return parts[0] === "_pending";
}

export function parseWorkspaceFolderHints(relPath, byModelName = new Map()) {
  const parts = String(relPath || "")
    .split("/")
    .filter(Boolean);
  const first = parts[0] || "";
  if (!first || first === "_inbox" || first === "_meta") {
    return {
      folderModelId: null,
      folderBrand: "",
      folderModelName: "",
      folderKind: "",
      folderOrigin: null,
      folderLibrary: "",
    };
  }
  if (first === "_pending") {
    const brand = parts.length >= 3 ? parts[1] : "";
    const model = parts.length >= 4 ? parts[2] : parts.length === 3 ? parts[1] : "";
    const matched = model ? byModelName.get(normKey(model)) : null;
    return {
      folderModelId: matched?.modelId || null,
      folderBrand: brand,
      folderModelName: model,
      folderKind: "",
      folderOrigin: "pending",
      folderLibrary: "",
    };
  }
  if (parts.length >= 4 && KIND_RE.test(parts[2])) {
    const matched = byModelName.get(normKey(parts[1]));
    const folderOrigin = parts.length >= 5 && parts[3] !== "_meta" ? parts[3] : null;
    const folderLibrary = parts.length >= 6 ? parts[4] : "";
    return {
      folderModelId: matched?.modelId || null,
      folderBrand: parts[0],
      folderModelName: parts[1],
      folderKind: parts[2],
      folderOrigin,
      folderLibrary,
    };
  }
  const sub = parts.length >= 3 ? parts[1] : "";
  const folderOrigin = sub && sub !== "_inbox" && sub !== "_meta" ? sub : null;
  return {
    folderModelId: first,
    folderBrand: "",
    folderModelName: "",
    folderKind: "",
    folderOrigin,
    folderLibrary: "",
  };
}

export async function stageToPending({ driver, sourceRelPath, brand = "", modelName = "", overwrite = false } = {}) {
  if (!driver || !sourceRelPath) throw new Error("driver and sourceRelPath are required");
  const fileName = String(sourceRelPath).split("/").pop();
  const segments = ["_pending"];
  if (brand) segments.push(sanitizeFolderName(brand));
  if (modelName) segments.push(sanitizeFolderName(modelName));
  segments.push(fileName);
  const targetRelPath = segments.join("/");
  if (String(sourceRelPath).toLowerCase() === targetRelPath.toLowerCase()) {
    return { ok: true, fromRelPath: sourceRelPath, toRelPath: targetRelPath };
  }
  const res = await driver.moveItem(sourceRelPath, targetRelPath, { overwrite });
  if (res?.ok === false) throw new Error(res.error || "Failed to stage into _pending");
  return { ok: true, fromRelPath: sourceRelPath, toRelPath: targetRelPath };
}

export async function promotePendingBank({
  driver,
  relPath,
  metadata = {},
  targetTier = "user",
  suiteModelFolder = "",
  overwrite = false,
} = {}) {
  if (!driver || !relPath) throw new Error("driver and relPath are required");
  if (!isPendingRelPath(relPath)) throw new Error(`Expected a path under _pending/: ${relPath}`);

  const tier = String(targetTier || "user").toLowerCase() === "factory" ? "factory" : "user";
  const modelFolder = suiteModelFolder || metadata.suiteModelFolder || "";

  if (modelFolder) {
    const fileName = String(relPath).split("/").pop();
    const tierDir = tier === "factory" ? "Factory" : "User";
    const targetRelPath = `ABDSynths/${sanitizeFolderName(modelFolder)}/Banks/${tierDir}/${fileName}`;
    const moveRes = await driver.moveItem(relPath, targetRelPath, { overwrite });
    if (moveRes?.ok === false) throw new Error(moveRes.error || "Promotion move failed");
    const classified = await classifyBank({
      driver,
      relPath: targetRelPath,
      metadata: {
        ...metadata,
        origin: tier === "factory" ? "official" : metadata.origin || "user",
      },
      moveFile: false,
      overwrite,
    });
    return { ...classified, promotedFrom: relPath, targetTier: tier };
  }

  const classified = await classifyBank({
    driver,
    relPath,
    metadata: {
      ...metadata,
      origin: tier === "factory" ? "official" : metadata.origin || "user",
    },
    moveFile: true,
    overwrite,
  });
  return { ...classified, promotedFrom: relPath, targetTier: tier };
}
