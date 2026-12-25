/**
 * ABD Bank Manager — Storage backend factory (Dexie / IndexedDB)
 *
 * Devuelve la instancia Dexie real registrada via `setDexieDb` para
 * `persistence.js` y `libraryAdapter.js`.
 */

let dexieDbInstance = null;

export function setDexieDb(db) {
  dexieDbInstance = db;
}

export function getDb() {
  if (!dexieDbInstance) {
    throw new Error("backend.js: getDb() called before setDexieDb()");
  }
  return dexieDbInstance;
}
