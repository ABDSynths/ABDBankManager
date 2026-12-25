/**
 * @file workspaceBackup.test.js
 * @brief Pruebas de createWorkspaceBackup, inspectBackupRestorePlan, applyWorkspaceBackup.
 */

import { describe, expect, it } from "vitest";
import { writeZipStoreEntries, bytesToBase64 } from "../src/index.js";
import { createWorkspaceBackup, inspectBackupRestorePlan, applyWorkspaceBackup } from "../src/workspaceBackup.js";

const enc = new TextEncoder();

function makeBank(modelId, revision, contentHash, baseContentHash) {
  const manifest = { schemaVersion: 2, modelId, revision, contentHash, baseContentHash, bankName: "Test Bank" };
  return writeZipStoreEntries(
    new Map([
      ["manifest.json", enc.encode(JSON.stringify(manifest))],
      ["patches/bank.json", enc.encode("[]")],
    ]),
  );
}

function createMemoryDriver() {
  const files = new Map();
  let tick = 1000;
  return {
    files,
    async listTree({ scopeModels = [] } = {}) {
      const items = [];
      for (const [relPath, rec] of files.entries()) {
        if (relPath.startsWith("_meta/")) continue;
        const fname = relPath.split("/").pop();
        if (fname === "library.json" || fname.endsWith(".webp") || fname.endsWith(".meta.json")) continue;
        if (scopeModels.length && !relPath.startsWith("_inbox/") && !scopeModels.includes(relPath.split("/")[0]))
          continue;
        items.push({ relPath, name: fname, sizeBytes: rec.bytes.length, modelId: rec.modelId || "" });
      }
      return { ok: true, items };
    },
    async readFile(relPath, encoding = "base64") {
      const rec = files.get(relPath);
      if (!rec) return { ok: false, error: "Not found" };
      const content = encoding === "utf8" ? new TextDecoder().decode(rec.bytes) : bytesToBase64(rec.bytes);
      return { ok: true, relPath, encoding, content };
    },
    async writeFileAtomic(relPath, content, encoding = "utf8") {
      const bytes =
        encoding === "utf8"
          ? new TextEncoder().encode(String(content))
          : Uint8Array.from(atob(content), (c) => c.charCodeAt(0));
      files.set(relPath, { bytes, mtimeMs: ++tick });
      return { ok: true, relPath };
    },
  };
}

describe("workspaceBackup", () => {
  it("backup completo y restauración desde cero", async () => {
    const driver = createMemoryDriver();
    await driver.writeFileAtomic("Korg/brand.json", JSON.stringify({ name: "Korg" }), "utf8");
    await driver.writeFileAtomic("Korg/MS2000/model.json", JSON.stringify({ modelId: "korg-ms2000" }), "utf8");
    const bank = makeBank("korg-ms2000", "1", "hash-A", "");
    await driver.writeFileAtomic("Korg/MS2000/Banks/Factory/Bank0001.abdbank", bytesToBase64(bank), "base64");
    await driver.writeFileAtomic("_originals/aaaa.bin", bytesToBase64(new Uint8Array([1, 2, 3])), "base64");
    await driver.writeFileAtomic("_covers/cover1.webp", bytesToBase64(new Uint8Array([4, 5, 6])), "base64");

    const backupBytes = await createWorkspaceBackup({ driver });
    expect(backupBytes).toBeInstanceOf(Uint8Array);
    expect(backupBytes.length).toBeGreaterThan(0);

    const parsed = await inspectBackupRestorePlan({ driver, backupBytes });
    expect(parsed.manifest.schemaVersion).toBe(1);
    expect(parsed.entries.some((e) => e.relPath === "Korg/MS2000/Banks/Factory/Bank0001.abdbank")).toBe(true);

    const fresh = createMemoryDriver();
    const res = await applyWorkspaceBackup({ driver: fresh, backupBytes });
    expect(res.errors).toHaveLength(0);
    expect(fresh.files.has("Korg/MS2000/Banks/Factory/Bank0001.abdbank")).toBe(true);
    expect(fresh.files.has("Korg/brand.json")).toBe(true);
    expect(fresh.files.has("Korg/MS2000/model.json")).toBe(true);
  });

  it("backup filtrado por scopeModels excluye otros modelos", async () => {
    const driver = createMemoryDriver();
    await driver.writeFileAtomic(
      "Korg/MS2000/Banks/Factory/BankA.abdbank",
      bytesToBase64(makeBank("korg-ms2000", "1", "hash-A", "")),
      "base64",
    );
    await driver.writeFileAtomic(
      "Roland/Juno60/Banks/User/BankB.abdbank",
      bytesToBase64(makeBank("roland-juno60", "1", "hash-B", "")),
      "base64",
    );

    const backupBytes = await createWorkspaceBackup({ driver, scopeModels: ["korg-ms2000"] });
    const plan = await inspectBackupRestorePlan({ driver, backupBytes, scopeModels: ["korg-ms2000"] });
    expect(plan.entries.filter((e) => e.relPath.endsWith(".abdbank")).map((e) => e.relPath)).toEqual([
      "Korg/MS2000/Banks/Factory/BankA.abdbank",
    ]);

    const fresh = createMemoryDriver();
    await applyWorkspaceBackup({ driver: fresh, backupBytes });
    expect(fresh.files.has("Korg/MS2000/Banks/Factory/BankA.abdbank")).toBe(true);
    expect(fresh.files.has("Roland/Juno60/Banks/User/BankB.abdbank")).toBe(false);
  });

  it("detecta unchanged, newer_in_backup, older_in_backup y conflict", async () => {
    const driver = createMemoryDriver();
    const bankA = makeBank("m1", "1", "hash-A", "");
    await driver.writeFileAtomic("m1/bank.abdbank", bytesToBase64(bankA), "base64");

    const backupBytes = await createWorkspaceBackup({ driver, scopeModels: ["m1"] });

    let plan = await inspectBackupRestorePlan({ driver, backupBytes, scopeModels: ["m1"] });
    expect(plan.entries[0].status).toBe("unchanged");
    expect(plan.entries[0].modelId).toBe("m1");
    expect(plan.entries[0].backupHash).toBe("hash-A");

    // backup es más nuevo que el actual (backup desciende del actual)
    const manualBackup = writeZipStoreEntries(
      new Map([
        ["m1/bank.abdbank", makeBank("m1", "2", "hash-B", "hash-A")],
        [
          "backup.manifest.json",
          enc.encode(
            JSON.stringify({
              schemaVersion: 1,
              createdAt: "t",
              scopeModels: [],
              items: [
                {
                  relPath: "m1/bank.abdbank",
                  kind: "bank",
                  modelId: "m1",
                  revision: "2",
                  contentHash: "hash-B",
                  baseContentHash: "hash-A",
                  size: 0,
                },
              ],
            }),
          ),
        ],
      ]),
    );
    plan = await inspectBackupRestorePlan({ driver, backupBytes: manualBackup, scopeModels: ["m1"] });
    expect(plan.entries[0].status).toBe("newer_in_backup");

    // el actual desciende del backup (backup es más viejo)
    const bankC = makeBank("m1", "3", "hash-C", "hash-A");
    await driver.writeFileAtomic("m1/bank.abdbank", bytesToBase64(bankC), "base64");
    plan = await inspectBackupRestorePlan({ driver, backupBytes, scopeModels: ["m1"] });
    expect(plan.entries[0].status).toBe("older_in_backup");

    // conflict: hashes distintos sin descendencia lineal
    const bankD = makeBank("m1", "4", "hash-D", "");
    await driver.writeFileAtomic("m1/bank.abdbank", bytesToBase64(bankD), "base64");
    plan = await inspectBackupRestorePlan({ driver, backupBytes, scopeModels: ["m1"] });
    expect(plan.entries[0].status).toBe("conflict");
  });

  it("estrategias skip / overwrite / keepBoth", async () => {
    const driver = createMemoryDriver();
    const bank = makeBank("m1", "1", "hash-A", "");
    await driver.writeFileAtomic("m1/bank.abdbank", bytesToBase64(bank), "base64");
    const backupBytes = await createWorkspaceBackup({ driver, scopeModels: ["m1"] });

    // skip: existe → se omite
    const r1 = await applyWorkspaceBackup({ driver, backupBytes, conflictStrategy: "skip" });
    expect(r1.skipped).toContain("m1/bank.abdbank");
    expect(r1.applied).toHaveLength(0);

    // overwrite: existe → se sobrescribe
    const r2 = await applyWorkspaceBackup({ driver, backupBytes, conflictStrategy: "overwrite" });
    expect(r2.applied).toContain("m1/bank.abdbank");
    expect(r2.skipped).toHaveLength(0);

    // keepBoth: existe → se crea copia con sufijo _restored_revN
    const r3 = await applyWorkspaceBackup({ driver, backupBytes, conflictStrategy: "keepBoth" });
    const restored = r3.applied.find((p) => p.includes("_restored_") && p.endsWith(".abdbank"));
    expect(restored).toBeTruthy();
    expect(driver.files.has(restored)).toBe(true);
  });

  it("apply con selectedRelPaths restaura solo lo indicado", async () => {
    const driver = createMemoryDriver();
    await driver.writeFileAtomic("m1/bank.abdbank", bytesToBase64(makeBank("m1", "1", "hash-A", "")), "base64");
    await driver.writeFileAtomic("m2/bank.abdbank", bytesToBase64(makeBank("m2", "1", "hash-B", "")), "base64");
    const backupBytes = await createWorkspaceBackup({ driver });

    const fresh = createMemoryDriver();
    const res = await applyWorkspaceBackup({
      driver: fresh,
      backupBytes,
      selectedRelPaths: ["m1/bank.abdbank"],
      conflictStrategy: "overwrite",
    });
    expect(fresh.files.has("m1/bank.abdbank")).toBe(true);
    expect(fresh.files.has("m2/bank.abdbank")).toBe(false);
    expect(res.applied).toContain("m1/bank.abdbank");
  });

  it("respalda brand.json, model.json por modelId real y _covers/ por scopeModels", async () => {
    const driver = createMemoryDriver();
    await driver.writeFileAtomic(
      "ABDSynths/brand.json",
      JSON.stringify({ id: "ABDSynths", logoDarkRelPath: "_covers/logo1.svg" }),
      "utf8",
    );
    await driver.writeFileAtomic(
      "ABDSynths/ABD AbyssMind Pro/model.json",
      JSON.stringify({ modelId: "abd-abyssmind-pro", coverRelPath: "_covers/mdl1.webp" }),
      "utf8",
    );
    await driver.writeFileAtomic("_covers/logo1.svg", bytesToBase64(new Uint8Array([9, 8])), "base64");
    await driver.writeFileAtomic("_covers/mdl1.webp", bytesToBase64(new Uint8Array([7, 6])), "base64");
    await driver.writeFileAtomic(
      "ABDSynths/ABD AbyssMind Pro/Banks/User/b1.abdbank",
      bytesToBase64(makeBank("abd-abyssmind-pro", "1", "hash-P1", "")),
      "base64",
    );
    await driver.writeFileAtomic(
      "Roland/D-50/Banks/User/b2.abdbank",
      bytesToBase64(makeBank("roland-d50", "1", "hash-D50", "")),
      "base64",
    );

    const backupBytes = await createWorkspaceBackup({ driver, scopeModels: ["abd-abyssmind-pro"] });
    const fresh = createMemoryDriver();
    await applyWorkspaceBackup({ driver: fresh, backupBytes, scopeModels: ["abd-abyssmind-pro"] });
    expect(fresh.files.has("ABDSynths/brand.json")).toBe(true);
    expect(fresh.files.has("ABDSynths/ABD AbyssMind Pro/model.json")).toBe(true);
    expect(fresh.files.has("_covers/logo1.svg")).toBe(true);
    expect(fresh.files.has("_covers/mdl1.webp")).toBe(true);
    expect(fresh.files.has("ABDSynths/ABD AbyssMind Pro/Banks/User/b1.abdbank")).toBe(true);
    expect(fresh.files.has("Roland/D-50/Banks/User/b2.abdbank")).toBe(false);
  });
});
