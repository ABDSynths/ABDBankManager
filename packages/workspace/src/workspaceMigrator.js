/**
 * @file workspaceMigrator.js
 * @brief Migración selectiva entre carpetas de bancos (copia/movimiento seguro con sidecars y library.json).
 */

async function copyCompanion(src, dst, relPath, mode) {
  const res = await src.readFile(relPath, "base64");
  if (!res?.ok || res.content === undefined) return false;
  const w = await dst.writeFileAtomic(relPath, res.content, "base64");
  if (w?.ok === false) return false;
  if (mode === "move") await src.deleteItem?.(relPath).catch(() => null);
  return true;
}

export async function migrateWorkspaceSelection({ sourceDriver, targetDriver, relPaths = [], mode = "copy" } = {}) {
  if (!sourceDriver || !targetDriver) throw new Error("sourceDriver and targetDriver are required");
  const copied = [];
  const moved = [];
  const errors = [];
  const copiedDirs = new Set();

  for (const rel of relPaths) {
    try {
      const read = await sourceDriver.readFile(rel, "base64");
      if (!read?.ok || read.content === undefined) {
        errors.push({ relPath: rel, error: "Read failed" });
        continue;
      }
      const wr = await targetDriver.writeFileAtomic(rel, read.content, "base64");
      if (wr?.ok === false) {
        errors.push({ relPath: rel, error: wr.error || "Write failed" });
        continue;
      }

      await copyCompanion(sourceDriver, targetDriver, `${rel}.meta.json`, mode);
      await copyCompanion(sourceDriver, targetDriver, `${rel}.webp`, mode);
      const dir = rel.includes("/") ? rel.slice(0, rel.lastIndexOf("/")) : "";
      if (dir && !copiedDirs.has(dir)) {
        copiedDirs.add(dir);
        await copyCompanion(sourceDriver, targetDriver, `${dir}/library.json`, mode);
        await copyCompanion(sourceDriver, targetDriver, `${dir}/cover.webp`, mode);
      }

      if (mode === "move") {
        await sourceDriver.deleteItem(rel);
        moved.push(rel);
      } else {
        copied.push(rel);
      }
    } catch (err) {
      errors.push({ relPath: rel, error: err?.message || "Migration failed" });
    }
  }
  return { copied, moved, errors };
}
