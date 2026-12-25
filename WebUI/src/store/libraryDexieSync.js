/**
 * Dexie load/replace/persist synchronization helpers for libraryAdapter.
 */

import { getDb } from "./backend.js";
import { resolveSlotIdentity } from "../core/slotProfiles.js";
import { nowIso } from "./libraryAdapterUtils.js";

export const db = new Proxy(
  {},
  {
    get: (_target, prop) => getDb()[prop],
  },
);

function groupBy(array, key) {
  return array.reduce((acc, item) => {
    const k = item[key];
    (acc[k] = acc[k] || []).push(item);
    return acc;
  }, {});
}

function stripPatches(bank) {
  const { patches, ...rest } = bank;
  return rest;
}

function decodeBase64(value) {
  if (typeof atob !== "function") return new Uint8Array(0);
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function changedEntity(prev, next) {
  if (!prev || !next) return true;
  return prev.modifiedDate !== next.modifiedDate;
}

async function writeBankRow(bank) {
  const row = stripPatches(bank);
  if (bank.dbId) await db.banks.put(row);
  else await db.banks.add(row);
}

async function deleteBankAndPatches(bankId) {
  await db.patches.where("bankId").equals(bankId).delete();
  await db.banks.where("id").equals(bankId).delete();
}

async function persistPatchesForBank(bankId, patches, prevPatchesById) {
  const toPut = [];
  const toAdd = [];

  for (const p of patches) {
    const prev = prevPatchesById.get(p.id);
    if (prev) {
      if (changedEntity(prev, p) || p.bankId !== prev.bankId || p.index !== prev.index) {
        p.dbId = prev.dbId;
        toPut.push(p);
      }
    } else {
      toAdd.push(p);
    }
  }

  const removedIds = [...prevPatchesById.keys()].filter((id) => !patches.some((p) => p.id === id));
  if (removedIds.length) {
    await Promise.all(removedIds.map((id) => db.patches.where("id").equals(id).delete()));
  }
  if (toAdd.length) await db.patches.bulkAdd(toAdd);
  if (toPut.length) await db.patches.bulkPut(toPut);
}

export async function loadLibrary() {
  const [banks, patches] = await Promise.all([db.banks.toArray(), db.patches.toArray()]);
  const patchesByBank = groupBy(patches, "bankId");
  const today = nowIso();

  return {
    banks: banks.map((b) => ({
      ...b,
      patches: (patchesByBank[b.id] || [])
        .slice()
        .sort((a, z) => a.index - z.index)
        .map((p) => {
          const identity = resolveSlotIdentity(p, b, p.rawData);
          return {
            ...p,
            modelId: identity.modelId ?? p.modelId,
            profile: identity.profile ?? p.profile,
            modifiedDate: p.modifiedDate || today,
          };
        }),
    })),
  };
}

export async function replaceLibrary(nextLibrary) {
  const prev = await loadLibrary();
  const next = {
    banks: (nextLibrary?.banks || []).map((bank) => ({
      ...bank,
      patches: (bank.patches || []).map((patch) => {
        const rawData =
          patch.rawData instanceof Uint8Array
            ? patch.rawData
            : typeof patch.rawDataBase64 === "string"
              ? decodeBase64(patch.rawDataBase64)
              : new Uint8Array(patch.rawData || []);
        const identity = resolveSlotIdentity(patch, bank, rawData);
        return {
          ...patch,
          bankId: bank.id,
          rawData,
          modelId: identity.modelId ?? patch.modelId,
          profile: identity.profile ?? patch.profile,
        };
      }),
    })),
  };
  await persistLibrary(prev, next, { notify: false });
  return next;
}

export async function persistLibrary(prevLibrary, nextLibrary, { notify = true } = {}) {
  const prevBanksById = new Map(prevLibrary.banks.map((b) => [b.id, b]));
  const nextBanksById = new Map(nextLibrary.banks.map((b) => [b.id, b]));

  await db.transaction("rw", db.banks, db.patches, async () => {
    for (const bank of nextLibrary.banks) {
      const prevBank = prevBanksById.get(bank.id);
      if (!prevBank) {
        await writeBankRow(bank);
        if (bank.patches?.length) {
          await db.patches.bulkAdd(bank.patches.map((p) => ({ ...p })));
        }
      } else if (changedEntity(prevBank, bank)) {
        await writeBankRow(bank);
        const prevPatchesById = new Map(prevBank.patches?.map((p) => [p.id, p]) || []);
        await persistPatchesForBank(bank.id, bank.patches, prevPatchesById);
      }
    }

    for (const bank of prevLibrary.banks) {
      if (!nextBanksById.has(bank.id)) {
        await deleteBankAndPatches(bank.id);
      }
    }
  });

  if (notify && typeof window !== "undefined" && typeof window.dispatchEvent === "function") {
    window.dispatchEvent(new CustomEvent("abd-library-changed", { detail: nextLibrary }));
  }
}

export function findPatchLocation(library, patchId) {
  for (const bank of library.banks) {
    const idx = bank.patches?.findIndex((p) => p.id === patchId);
    if (idx !== -1) return { bankId: bank.id, index: idx };
  }
  return null;
}

export function findBank(library, bankId) {
  return library.banks.find((b) => b.id === bankId);
}
