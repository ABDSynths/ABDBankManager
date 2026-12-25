/**
 * @file inboxProcessor.js
 * @brief Ingesta activa de _inbox/: procesa, deduplica y elimina el origen tras clasificarlo en destino.
 */

import { smartImportFiles } from "./smartImport.js";
import { base64ToBytes } from "./zipStoreCodec.js";

const INBOX_EXT_RE = /\.(zip|abdbank|abdmodbank|syx|mid|json|wav|abdpart|abdmulti)$/i;

export async function processInbox({
  driver,
  registry,
  modelCatalog = [],
  existingFingerprints = null,
  existingBanksIndex = null,
} = {}) {
  if (!driver || !registry) return { processed: 0, imported: [], merged: [], deduplicated: [], keptInInbox: [] };
  const tree = await driver.listTree();
  const inboxItems = (tree?.items || []).filter(
    (it) => String(it?.relPath || "").startsWith("_inbox/") && INBOX_EXT_RE.test(it?.name || ""),
  );
  if (!inboxItems.length) return { processed: 0, imported: [], merged: [], deduplicated: [], keptInInbox: [] };

  const files = [];
  for (const it of inboxItems) {
    const res = await driver.readFile(it.relPath, "base64");
    if (!res?.ok || !res.content) continue;
    files.push({ name: it.name, relPath: it.relPath, bytes: base64ToBytes(res.content) });
  }
  if (!files.length) return { processed: 0, imported: [], merged: [], deduplicated: [], keptInInbox: [] };

  const imp = await smartImportFiles({
    files,
    driver,
    registry,
    modelCatalog,
    scopeModels: [],
    skipInboxWrite: true,
    existingFingerprints,
    existingBanksIndex,
  });

  const keptInInbox = [];
  for (const f of files) {
    const hasOk =
      imp.imported.some((x) => x.sourceName === f.name || x.mergedSourceNames?.includes?.(f.name)) ||
      imp.merged.some((x) => x.sourceName === f.name || x.mergedSourceNames?.includes?.(f.name)) ||
      imp.deduplicated.some((x) => x.sourceName === f.name);
    const hasUnclassified = imp.unclassified.some((x) => x.sourceName === f.name);
    if (hasOk && !hasUnclassified) {
      await driver.deleteItem(f.relPath);
    } else {
      keptInInbox.push(f.relPath);
    }
  }

  return {
    processed: files.length,
    imported: imp.imported,
    merged: imp.merged,
    deduplicated: imp.deduplicated,
    keptInInbox,
  };
}
