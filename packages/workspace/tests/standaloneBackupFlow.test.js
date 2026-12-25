// @vitest-environment node
/**
 * ABD BankManager -- standaloneBackupFlow.test.js
 * Flujo completo de backup/restauración con workspaceBackup + driver en memoria.
 * Strictly < 200 lines.
 */

import { describe, expect, it } from "vitest";
import { createWorkspaceBackup, inspectBackupRestorePlan, applyWorkspaceBackup } from "../src/workspaceBackup.js";
import { writeZipStoreEntries, bytesToBase64 } from "../src/index.js";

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
        if (fname === "library.json" || fname.endsWith(".meta.json")) continue;
        if (scopeModels.length && !relPath.startsWith("_inbox/") && !scopeModels.includes(relPath.split("/")[0]))
          continue;
        items.push({
          relPath,
          name: fname,
          sizeBytes: rec.bytes.length,
          mtimeMs: rec.mtimeMs,
          modelId: rec.modelId || "",
        });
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
      files.set(relPath, { bytes, mtimeMs: ++tick, modelId: relPath.split("/")[0] || "" });
      return { ok: true, relPath };
    },
  };
}

describe("standaloneBackupFlow", () => {
  it("backup completo y restauración desde cero", async () => {
    const driver = createMemoryDriver();
    await driver.writeFileAtomic("ABDSynths/brand.json", JSON.stringify({ name: "ABDSynths" }), "utf8");
    await driver.writeFileAtomic("ABDSynths/ABDMCX0X/model.json", JSON.stringify({ modelId: "abd-mcx0x" }), "utf8");
    const bank = makeBank("abd-mcx0x", "1", "hash-A", "");
    await driver.writeFileAtomic("ABDSynths/ABDMCX0X/Banks/Factory/test.abdbank", bytesToBase64(bank), "base64");
    await driver.writeFileAtomic("_originals/src1.bin", bytesToBase64(new Uint8Array([1, 2, 3])), "base64");
    await driver.writeFileAtomic("_covers/cover1.webp", bytesToBase64(new Uint8Array([4, 5, 6])), "base64");

    const backupBytes = await createWorkspaceBackup({ driver });
    expect(backupBytes).toBeInstanceOf(Uint8Array);

    const plan = await inspectBackupRestorePlan({ driver, backupBytes });
    expect(plan.entries.some((e) => e.relPath === "ABDSynths/ABDMCX0X/Banks/Factory/test.abdbank")).toBe(true);

    const fresh = createMemoryDriver();
    const res = await applyWorkspaceBackup({ driver: fresh, backupBytes });
    expect(res.errors).toHaveLength(0);
    expect(fresh.files.has("ABDSynths/ABDMCX0X/Banks/Factory/test.abdbank")).toBe(true);
    expect(fresh.files.has("ABDSynths/brand.json")).toBe(true);
    expect(fresh.files.has("ABDSynths/ABDMCX0X/model.json")).toBe(true);
    expect(fresh.files.has("_originals/src1.bin")).toBe(true);
    expect(fresh.files.has("_covers/cover1.webp")).toBe(true);
  });

  it("backup scoped por scopeModels excluye otros modelos", async () => {
    const driver = createMemoryDriver();
    await driver.writeFileAtomic(
      "ABDSynths/ABDMCX0X/Banks/Factory/A.abdbank",
      bytesToBase64(makeBank("abd-mcx0x", "1", "hash-A", "")),
      "base64",
    );
    await driver.writeFileAtomic(
      "Roland/Juno60/Banks/User/B.abdbank",
      bytesToBase64(makeBank("roland-juno60", "1", "hash-B", "")),
      "base64",
    );

    const backupBytes = await createWorkspaceBackup({ driver, scopeModels: ["abd-mcx0x"] });
    const plan = await inspectBackupRestorePlan({ driver, backupBytes, scopeModels: ["abd-mcx0x"] });
    const bankEntries = plan.entries.filter((e) => e.relPath.endsWith(".abdbank"));
    expect(bankEntries.map((e) => e.relPath)).toEqual(["ABDSynths/ABDMCX0X/Banks/Factory/A.abdbank"]);

    const fresh = createMemoryDriver();
    await applyWorkspaceBackup({ driver: fresh, backupBytes });
    expect(fresh.files.has("ABDSynths/ABDMCX0X/Banks/Factory/A.abdbank")).toBe(true);
    expect(fresh.files.has("Roland/Juno60/Banks/User/B.abdbank")).toBe(false);
  });

  it("detecta conflict / newer_in_backup / older_in_backup", async () => {
    const driver = createMemoryDriver();
    const bankA = makeBank("m1", "1", "hash-A", "");
    await driver.writeFileAtomic("m1/bank.abdbank", bytesToBase64(bankA), "base64");
    const backupBytes = await createWorkspaceBackup({ driver, scopeModels: ["m1"] });

    let plan = await inspectBackupRestorePlan({ driver, backupBytes, scopeModels: ["m1"] });
    expect(plan.entries[0].status).toBe("unchanged");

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

    const bankC = makeBank("m1", "3", "hash-C", "hash-A");
    await driver.writeFileAtomic("m1/bank.abdbank", bytesToBase64(bankC), "base64");
    plan = await inspectBackupRestorePlan({ driver, backupBytes, scopeModels: ["m1"] });
    expect(plan.entries[0].status).toBe("older_in_backup");

    const bankD = makeBank("m1", "4", "hash-D", "");
    await driver.writeFileAtomic("m1/bank.abdbank", bytesToBase64(bankD), "base64");
    plan = await inspectBackupRestorePlan({ driver, backupBytes, scopeModels: ["m1"] });
    expect(plan.entries[0].status).toBe("conflict");
  });

  it("estrategias skip / keepBoth / overwrite", async () => {
    const driver = createMemoryDriver();
    await driver.writeFileAtomic("m1/bank.abdbank", bytesToBase64(makeBank("m1", "1", "hash-A", "")), "base64");
    const backupBytes = await createWorkspaceBackup({ driver, scopeModels: ["m1"] });

    const r1 = await applyWorkspaceBackup({ driver, backupBytes, conflictStrategy: "skip" });
    expect(r1.skipped).toContain("m1/bank.abdbank");

    const r2 = await applyWorkspaceBackup({ driver, backupBytes, conflictStrategy: "overwrite" });
    expect(r2.applied).toContain("m1/bank.abdbank");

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
  });
});
