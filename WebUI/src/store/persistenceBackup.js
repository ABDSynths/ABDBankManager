/**
 * Pre-migration auto-backup helpers for ABD Bank Manager Dexie upgrades.
 */

import { db, CURRENT_SCHEMA_VERSION } from "./persistenceSchema.js";

export function shouldBackupBeforeMigration(installedVersion) {
  return Number.isInteger(installedVersion) && installedVersion > 0 && installedVersion < CURRENT_SCHEMA_VERSION;
}

export async function getInstalledDbVersion() {
  if (typeof indexedDB === "undefined") return null;
  try {
    if (typeof indexedDB.databases === "function") {
      const dbs = await indexedDB.databases();
      const match = (dbs || []).find((d) => d.name === "ABDBankManager");
      return match ? match.version : 0;
    }
  } catch {
    /* fall through */
  }
  return 0;
}

export function buildMigrationBackupPayload(banks, patches, version) {
  return {
    format: "abdlibrary-json",
    schemaVersion: CURRENT_SCHEMA_VERSION,
    fpVersion: 1,
    sourceVersion: version,
    timestamp: Date.now(),
    bankCount: banks.length,
    patchCount: patches.length,
    banks,
    patches,
  };
}

export function downloadJsonBackup(payload, filename) {
  if (typeof document === "undefined" || typeof URL === "undefined" || typeof Blob === "undefined") {
    return { downloaded: false, reason: "no-document" };
  }
  const blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
  return { downloaded: true };
}

export async function backupBeforeMigration(version, { banks, patches } = {}) {
  const payload = buildMigrationBackupPayload(
    banks || (await db.banks.toArray()),
    patches || (await db.patches.toArray()),
    version,
  );
  const download = downloadJsonBackup(payload, `abd-backup-v${version}-${Date.now()}.json`);
  console.log(`[DB] Backup created before migration to v${version}`);
  return { ok: true, download, payload };
}

let preMigrationBackupCompleted = false;

export async function runPreMigrationBackup() {
  if (preMigrationBackupCompleted) return { attempted: false, reason: "already-run" };
  if (typeof indexedDB === "undefined") return { attempted: false, reason: "no-indexeddb" };

  let installedVersion;
  try {
    installedVersion = await getInstalledDbVersion();
  } catch (e) {
    return { attempted: true, ok: false, error: String(e?.message || e) };
  }
  if (!shouldBackupBeforeMigration(installedVersion)) {
    return { attempted: false, reason: "no-upgrade-pending", installedVersion };
  }

  preMigrationBackupCompleted = true;
  try {
    await backupBeforeMigration(installedVersion);
    return { attempted: true, ok: true, fromVersion: installedVersion };
  } catch (e) {
    console.warn("[DB] Pre-migration backup failed, continuing migration:", e);
    return { attempted: true, ok: false, fromVersion: installedVersion, error: String(e?.message || e) };
  }
}
