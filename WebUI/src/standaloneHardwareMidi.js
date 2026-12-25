/**
 * @file standaloneHardwareMidi.js
 * @brief Puente Standalone para Enviar a HW / Recibir de HW vía openHardwareTransferModal.
 */

import { openHardwareTransferModal } from "@abdsynths/shared/components/BankManager/index.js";
import { readStandaloneBankPresets } from "./unifiedStandaloneCatalog.js";

function pickContract({ bank, activeModel, contracts = [], isFetch = false }) {
  const byId = (id) => contracts.find((c) => c?.modelId === id);
  const pref = byId(bank?.modelId) || (activeModel && activeModel !== "all" ? byId(activeModel) : null);
  if (pref && (isFetch ? typeof pref.buildDumpRequest === "function" : typeof pref.buildPatchSysEx === "function"))
    return pref;
  return (
    contracts.find((c) =>
      isFetch ? typeof c?.buildDumpRequest === "function" : typeof c?.buildPatchSysEx === "function",
    ) ||
    pref ||
    contracts[0] ||
    null
  );
}

export async function sendStandaloneBankToHardware({
  bank,
  presets = [],
  target = null,
  driver,
  contracts = [],
  locale = "en",
  setStatus,
}) {
  if (!bank) return null;
  const loaded = Array.isArray(presets) && presets.length ? presets : await readStandaloneBankPresets(driver, bank);
  const contract = pickContract({ bank, contracts, isFetch: false });
  return openHardwareTransferModal({
    mode: "send",
    bank,
    presets: loaded,
    contract,
    allContracts: contracts,
    selectedTarget: target,
    locale,
  });
}

export async function fetchStandaloneBankFromHardware({
  bank = null,
  activeModel = "all",
  target = null,
  contracts = [],
  importFiles,
  locale = "en",
  setStatus,
}) {
  const contract = pickContract({ bank, activeModel, contracts, isFetch: true });
  return openHardwareTransferModal({
    mode: "fetch",
    bank,
    contract,
    allContracts: contracts,
    selectedTarget: target,
    locale,
    onImportSysexBytes: async (bytes, { suggestedName, summary }) => {
      if (typeof importFiles !== "function" || !bytes?.length) return;
      const file =
        typeof File === "function"
          ? new File([bytes], suggestedName, { type: "application/octet-stream" })
          : { name: suggestedName, arrayBuffer: async () => bytes.slice().buffer };
      await importFiles([file]);
      if (summary?.message) setStatus?.(summary.message);
    },
  });
}
