/**
 * Dexie.js database schema and migrations (v1 -> v4) for ABD Bank Manager.
 */

import Dexie from "dexie";
import { getDb, setDexieDb } from "./backend.js";

export function purgeLegacySettingsStore(tx) {
  const idb = tx.idbtrans.db;
  if (idb.objectStoreNames.contains("settings")) {
    idb.deleteObjectStore("settings");
    console.log('[DB] Object store "settings" purged (migration v4)');
  }
}

class BankManagerDB extends Dexie {
  constructor() {
    super("ABDBankManager");

    this.version(1).stores({
      banks: "++dbId, id, modelId, name, isFactory",
      patches: "++dbId, id, bankId, [bankId+index], name, fingerprint, isFavorite",
      settings: "key",
      history: "++dbId, patchId, timestamp",
    });

    this.version(2).stores({
      banks: "++dbId, id, modelId, name, isFactory",
      patches: "++dbId, id, bankId, [bankId+index], name, fingerprint, isFavorite, category",
      settings: "key",
      history: "++dbId, patchId, timestamp",
      tags: "++dbId, name",
      patchTags: "++dbId, [patchId+tagId]",
    });

    this.version(3).stores({
      banks: "++dbId, id, modelId, name, isFactory, creationDate",
      patches: "++dbId, id, bankId, [bankId+index], name, fingerprint, isFavorite, category, creationDate",
      history: "++dbId, patchId, timestamp",
      tags: "++dbId, name",
      patchTags: "++dbId, [patchId+tagId]",
    });

    this.version(4)
      .stores({
        banks: "++dbId, id, modelId, name, isFactory, creationDate",
        patches: "++dbId, id, bankId, [bankId+index], name, fingerprint, isFavorite, category, creationDate",
        history: "++dbId, patchId, timestamp",
        tags: "++dbId, name",
        patchTags: "++dbId, [patchId+tagId]",
        settings: null,
      })
      .upgrade((tx) => {
        purgeLegacySettingsStore(tx);
      });

    this.banks.hook("creating", (_primKey, obj) => {
      obj.creationDate = obj.creationDate || new Date().toISOString();
      obj.modifiedDate = obj.modifiedDate || new Date().toISOString();
    });

    this.banks.hook("updating", (modifications) => {
      modifications.modifiedDate = new Date().toISOString();
    });
  }
}

const dexieDb = new BankManagerDB();
setDexieDb(dexieDb);

export const db = getDb();
export const CURRENT_SCHEMA_VERSION = dexieDb.verno;
