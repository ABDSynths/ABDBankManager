/**
 * @file standaloneBankViewConfig.js
 * @brief Construcción de opciones de UnifiedBankView para ABDBankManager Standalone.
 */
import { encodeCoverToWebpDataUrl, saveBrandMeta, saveModelMeta } from "@abdsynths/bank-manager-workspace";
import {
  STANDALONE_CONTRACTS,
  STANDALONE_MODEL_CATALOG,
  createStandaloneUserBank,
  deleteStandaloneUserBank,
  exportStandalonePreset,
  readStandaloneBankPresets,
} from "./unifiedStandaloneCatalog.js";
import { deleteStandalonePreset, editStandalonePreset } from "./standalonePresetEdit.js";
import {
  downloadStandaloneBankSource,
  exportStandaloneBankArtifact,
  exportStandaloneBankPortable,
  restoreStandaloneBankFromOriginal,
  transferStandalonePresets,
} from "./standaloneBankExport.js";
import { fetchStandaloneBankFromHardware, sendStandaloneBankToHardware } from "./standaloneHardwareMidi.js";
import { openStandaloneBackupModal } from "./standaloneBackup.js";
import {
  classifyStandaloneUnclassified,
  organizeStandaloneBanks,
  promptStandaloneImport,
  saveStandaloneProperties,
} from "./standaloneWorkspaceHelper.js";

export function buildStandaloneViewOptions({
  driver,
  registry,
  getView,
  getCatalog,
  getLocale,
  refresh,
  importFiles,
  setStatus,
  openSettings,
}) {
  return {
    modelId: "multi",
    scopeModels: [],
    hardwareContracts: STANDALONE_CONTRACTS,
    modelCatalog: STANDALONE_MODEL_CATALOG,
    models: STANDALONE_MODEL_CATALOG.map((m) => ({ id: m.modelId, name: `${m.brand} — ${m.modelName}` })),
    requireWorkspace: true,
    workspaceReady: false,
    useTreeView: true,
    useWebMidiFallback: true,
    encodeCover: encodeCoverToWebpDataUrl,
    locale: getLocale(),
    onOpenSettings: openSettings,
    onOpenBackup: () => openStandaloneBackupModal({ driver, view: getView(), locale: getLocale(), refresh, setStatus }),
    getBankPresets: (b) => readStandaloneBankPresets(driver, b),
    onRefresh: refresh,
    onNewBank: async (payload = {}) => {
      const view = getView();
      const cat = getCatalog();
      const tm = payload.modelId || (view?.state?.activeModel !== "all" ? view.state.activeModel : "");
      const rel = await createStandaloneUserBank({
        driver,
        refresh,
        setStatus,
        catalogEntry: cat.find((m) => m.modelId === tm) || cat[0],
        name: payload.name,
        origin: payload.origin,
      });
      if (rel) await view?.selectBank?.(rel);
      return rel;
    },
    onDeleteBank: (bank) => deleteStandaloneUserBank({ bank, driver, refresh, setStatus }),
    onEditPreset: (bank, slotIdx, patchUpdate) =>
      editStandalonePreset({
        driver,
        bank,
        slotIdx,
        patchUpdate,
        refresh,
        selectBank: (r) => getView()?.selectBank?.(r),
        setStatus,
      }),
    onDeletePreset: (bank, slotIdx) =>
      deleteStandalonePreset({
        driver,
        bank,
        slotIdx,
        refresh,
        selectBank: (r) => getView()?.selectBank?.(r),
        setStatus,
      }),
    onExportBank: (bank, presets) => exportStandaloneBankPortable({ driver, bank, presets, setStatus }),
    onTransferPresets: (args) =>
      transferStandalonePresets({
        driver,
        sourceBank: getView()?.getSelectedBank?.(),
        sourcePresets: getView()?.state?.presets,
        contracts: STANDALONE_CONTRACTS,
        refresh,
        setStatus,
        ...args,
      }),
    onDownloadBankSource: (bank, fileName) => downloadStandaloneBankSource({ driver, bank, fileName, setStatus }),
    onExportBankArtifact: (bank, presets, format) => exportStandaloneBankArtifact({ bank, presets, format, setStatus }),
    onRestoreBankOriginal: (bank) =>
      restoreStandaloneBankFromOriginal({
        driver,
        bank,
        registry,
        refresh,
        selectBank: (r) => getView()?.selectBank?.(r),
        setStatus,
      }),
    onExportPreset: (preset, slotIdx) => exportStandalonePreset({ preset, slotIdx, setStatus }),
    onSendToHardware: (bank, tgt) =>
      sendStandaloneBankToHardware({
        bank,
        presets: getView()?.state?.presets,
        target: tgt,
        driver,
        contracts: STANDALONE_CONTRACTS,
        locale: getLocale(),
        setStatus,
      }),
    onFetchFromHardware: (tgt) =>
      fetchStandaloneBankFromHardware({
        bank: getView()?.getSelectedBank?.(),
        activeModel: getView()?.state?.activeModel,
        target: tgt,
        contracts: STANDALONE_CONTRACTS,
        importFiles,
        locale: getLocale(),
        setStatus,
      }),
    onDropFiles: importFiles,
    onImport: () => promptStandaloneImport(importFiles),
    onSaveBrandMeta: async (payload) => {
      await saveBrandMeta({ driver, ...payload });
      await refresh();
    },
    onSaveModelMeta: async (payload) => {
      const r = await saveModelMeta({ driver, ...payload });
      await refresh();
      const view = getView();
      if (r?.meta?.modelId && view) {
        view.state.activeBrand = r.meta.brand;
        view.state.activeModel = r.meta.modelId;
        view.render();
      }
    },
    onSaveProperties: (payload, bank) =>
      saveStandaloneProperties({ driver, catalog: getCatalog(), bank, payload, refresh }),
    onClassifyUnclassified: (item, payload) =>
      classifyStandaloneUnclassified({ driver, catalog: getCatalog(), item, payload, refresh }),
    onOrganize: (items) => organizeStandaloneBanks({ driver, catalog: getCatalog(), items, refresh }),
  };
}
