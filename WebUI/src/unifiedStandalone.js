/**
 * @file unifiedStandalone.js
 * @brief Entrypoint standalone multi-modelo de ABDBankManager (Zero IndexedDB, Tree View, THEME_FAMILIES, MIDI, Notices).
 * Strictly < 195 lines. 0 #hex/rgb/hsl literals.
 */

import "@abdsynths/shared/styles/index.css";
import "@abdsynths/shared/styles/components/modal-dialog.css";
import "@abdsynths/shared/components/AudioMidiSettings/audio-midi-settings.css";
import "@abdsynths/shared/components/BankManager/unifiedBank.css";
import "./unifiedStandalone.css";
import { createSynthNavBar, createHardwareMidiButton } from "@abdsynths/shared/components";
import { createGlobalSettingsModal } from "@abdsynths/shared/components/AudioMidiSettings/GlobalSettingsModal.js";
import {
  UnifiedBankView,
  getUnifiedBankLabels,
  openBankShortcutsModal,
} from "@abdsynths/shared/components/BankManager/index.js";
import { createWorkspaceStorageDriver } from "@abdsynths/shared/utils/BanksStorage/index.js";
import {
  createFormatImporterRegistry,
  encodeCoverToWebpDataUrl,
  processInbox,
  saveBrandMeta,
  saveModelMeta,
  scanWorkspace,
  smartImportFiles,
} from "@abdsynths/bank-manager-workspace";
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
  buildWorkspaceBanksIndex,
  classifyStandaloneUnclassified,
  createCatalogAwareSysexDetector,
  organizeStandaloneBanks,
  pickWorkspaceDirWithMigration,
  promptStandaloneImport,
  saveStandaloneProperties,
  syncWorkspaceCatalog,
} from "./standaloneWorkspaceHelper.js";
import { THEME_FAMILIES } from "@abdsynths/shared/components/Theme/themeCatalog.js";
import { createStandaloneShellServices } from "./standaloneShellServices.js";

const readStored = (k, fb) => {
  try {
    return localStorage.getItem(k) || fb;
  } catch {
    return fb;
  }
};
const writeStored = (k, v) => {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* ignore */
  }
};
const applyTheme = (family, scheme) => {
  const mode = scheme === "light" ? "light" : "dark";
  const entry = THEME_FAMILIES.find((f) => f.family === family) || THEME_FAMILIES.find((f) => f.family === "audiolab");
  const themeId = mode === "light" ? entry.lightId : entry.darkId;
  document.documentElement.setAttribute("data-theme", themeId);
  document.documentElement.style.colorScheme = mode;
  document.body?.setAttribute("data-theme", themeId);
  writeStored("abdbm.themeFamily", entry.family);
  writeStored("abdbm.scheme", mode);
  return { family: entry.family, mode, themeId };
};
const buildStandaloneMenus = () => [
  {
    name: "File",
    nameEs: "Archivo",
    items: [
      { id: 11, label: "Refresh Workspace", labelEs: "Actualizar Workspace", action: "refresh", shortcut: "F5" },
      { id: 16, label: "Backup & Restore...", labelEs: "Backup y Restauración...", action: "backup" },
    ],
  },
  {
    name: "Edit",
    nameEs: "Edición",
    items: [
      { id: 13, label: "Undo", labelEs: "Deshacer", action: "undo", shortcut: "Ctrl+Z" },
      { id: 14, label: "Redo", labelEs: "Rehacer", action: "redo", shortcut: "Ctrl+Y" },
      { separator: true },
      { id: 15, label: "Global Settings...", labelEs: "Ajustes Globales...", action: "settings", shortcut: "Ctrl+," },
    ],
  },
  {
    name: "Tools",
    nameEs: "Herramientas",
    items: [
      {
        id: 40,
        label: "MIDI & SysEx Monitor...",
        labelEs: "Monitor MIDI y SysEx...",
        action: "midiMonitor",
        shortcut: "Ctrl+M",
      },
      {
        id: 41,
        label: "Scan Inbox / Refresh",
        labelEs: "Escanear Inbox / Actualizar",
        action: "refresh",
        shortcut: "F5",
      },
      { separator: true },
      { id: 42, label: "Backup & Restore...", labelEs: "Backup y Restauración...", action: "backup" },
    ],
  },
  {
    name: "View",
    nameEs: "Ver",
    items: [
      {
        label: "Theme",
        labelEs: "Tema",
        submenu: THEME_FAMILIES.map((f, i) => ({
          id: 200 + i,
          label: f.label,
          action: "themeFamily",
          value: f.family,
        })),
      },
      {
        label: "Appearance",
        labelEs: "Apariencia",
        submenu: [
          { id: 20, label: "Dark", labelEs: "Oscuro", action: "uiScheme", value: "dark" },
          { id: 21, label: "Light", labelEs: "Claro", action: "uiScheme", value: "light" },
        ],
      },
      {
        label: "Language",
        labelEs: "Idioma",
        submenu: [
          { id: 30, label: "Español (ES)", labelEs: "Español (ES)", action: "locale", value: "es" },
          { id: 31, label: "English (EN)", labelEs: "English (EN)", action: "locale", value: "en" },
        ],
      },
    ],
  },
  {
    name: "Help",
    nameEs: "Ayuda",
    items: [
      { id: 89, label: "Keyboard Shortcuts...", labelEs: "Atajos de teclado...", action: "shortcuts", shortcut: "?" },
      {
        id: 90,
        label: "About ABD Bank Manager...",
        labelEs: "Acerca de ABD Bank Manager...",
        action: "about",
        shortcut: "F1",
      },
    ],
  },
];

function mountStandalone() {
  let locale = readStored("abdsynths.locale", "es") === "en" ? "en" : "es";
  let { family: themeFamily, mode: uiScheme } = applyTheme(
    readStored("abdbm.themeFamily", "audiolab"),
    readStored("abdbm.scheme", "dark"),
  );
  const driver = createWorkspaceStorageDriver();
  let view = null,
    nav = null,
    midiCtrl = null;
  let activeCatalog = STANDALONE_MODEL_CATALOG;
  const registry = createFormatImporterRegistry({
    detectSysexModel: createCatalogAwareSysexDetector(STANDALONE_CONTRACTS, () => activeCatalog),
  });

  const setStatus = (msg, sev = "") => shellServices.notifyStatus(view, msg, sev);
  const runUndoRedo = async (dir) => {
    const r = await view?.history?.[dir]?.();
    if (r?.success) {
      await view.loadSelectedBankPresets();
      view.render();
      setStatus(`${dir === "undo" ? view.L.undoBtn : view.L.redoBtn}: ${r.label}`, "info");
    }
  };
  const shellServices = createStandaloneShellServices({
    locale,
    onOpenSettings: () => settingsModal.open(),
    onRefresh: () => refresh(),
    onOpenAbout: () => nav?.openAbout?.(),
    onUndoRedo: runUndoRedo,
    onDropFiles: (files) => importFiles(files),
  });

  const refresh = async () => {
    try {
      const cfg = await driver.getConfig();
      const hasDiskRoot = driver.kind !== "indexeddb" && Boolean(cfg?.exists && cfg?.banksRootDir);
      if (!hasDiskRoot) {
        view?.setWorkspaceReady?.(false);
        return;
      }
      view?.setWorkspaceReady?.(true);
      activeCatalog = (
        await syncWorkspaceCatalog({ driver, baseCatalog: STANDALONE_MODEL_CATALOG, rootKey: cfg.banksRootDir })
      ).catalog;
      view?.setModelCatalog?.(activeCatalog);
      const inboxRes = await processInbox({
        driver,
        registry,
        modelCatalog: activeCatalog,
        existingBanksIndex: buildWorkspaceBanksIndex(view?.state?.banks),
      });
      view?.setWorkspaceData?.(await scanWorkspace({ driver, registry, scopeModels: [], modelCatalog: activeCatalog }));
      if (inboxRes.imported.length || inboxRes.merged?.length || inboxRes.deduplicated.length) {
        const msg = [`Inbox: ${inboxRes.imported.length} imported`];
        if (inboxRes.merged?.length) msg.push(`${inboxRes.merged.length} merged`);
        if (inboxRes.deduplicated.length) msg.push(`${inboxRes.deduplicated.length} duplicate skipped`);
        setStatus(msg.join(", "), "success");
      }
    } catch (err) {
      setStatus(`Workspace error: ${err?.message || "scan failed"}`, "error");
    }
  };

  const importFiles = async (files) => {
    const cfg = await driver.getConfig();
    if (driver.kind === "indexeddb" || !cfg?.exists) return;
    const res = await smartImportFiles({
      files,
      driver,
      registry,
      modelCatalog: activeCatalog,
      scopeModels: [],
      existingBanksIndex: buildWorkspaceBanksIndex(view?.state?.banks),
    });
    await refresh();
    const firstRel = res.imported[0]?.relPath || res.merged?.[0]?.relPath;
    if (res.imported.length + (res.merged?.length || 0) === 1 && firstRel) await view?.selectBank?.(firstRel);
    if (res.summary) setStatus(res.summary, "success");
  };

  const syncTheme = (nextFam, nextMode) => {
    const applied = applyTheme(nextFam, nextMode);
    themeFamily = applied.family;
    uiScheme = applied.mode;
    nav?.setActiveValues?.({ locale, uiScheme, themeFamily });
    view?.render?.();
  };

  const applyLocale = (nextLoc) => {
    locale = nextLoc === "en" ? "en" : "es";
    writeStored("abdsynths.locale", locale);
    nav?.setLocale?.(locale);
    nav?.setActiveValues?.({ locale, uiScheme, themeFamily });
    const subEl = nav?.element?.querySelector(".navbar-brand-sub");
    if (subEl) subEl.textContent = locale === "es" ? "Workspace Multi-Sinte" : "Multi-Synth Workspace";
    if (view) {
      view.options.locale = locale;
      view.L = getUnifiedBankLabels(locale);
      view.render();
    }
    midiCtrl?.setLocale?.(locale);
    shellServices.setLocale(locale);
  };

  const settingsModal = createGlobalSettingsModal({
    sections: { workingDir: false, banksRoot: true, appearance: true, dspEngine: false, midi: false },
    getLocale: () => locale,
    getScheme: () => uiScheme,
    getThemeFamily: () => themeFamily,
    onLocaleChange: applyLocale,
    onSchemeChange: (sc) => syncTheme(themeFamily, sc),
    onThemeFamilyChange: (fam) => syncTheme(fam, uiScheme),
    getBanksRootDir: async () => {
      const c = await driver.getConfig();
      return c?.exists && driver.kind !== "indexeddb" ? c.banksRootDir : "";
    },
    pickBanksRootDir: () =>
      pickWorkspaceDirWithMigration({
        driver,
        getBanks: () => view?.state?.banks,
        getLocale: () => locale,
        onDone: refresh,
        setStatus,
      }),
    onBanksRootChange: () => {},
  });

  const rightSlot = document.createElement("div");
  rightSlot.className = "abdbm-navbar-hud";
  const monBtn = document.createElement("button");
  monBtn.type = "button";
  monBtn.className = "abdbm-hud-btn";
  monBtn.textContent = "MIDI MON";
  monBtn.title = "MIDI & SysEx Monitor (Ctrl+M)";
  monBtn.addEventListener("click", () => shellServices.toggleMonitor());
  midiCtrl = createHardwareMidiButton({
    contracts: STANDALONE_CONTRACTS,
    locale,
    onStatusChange: (st) => view?.setHardwareStatus?.(st),
    onReceiveSysex: async (bytes, hdr) => {
      shellServices.logSysex(bytes, { dir: "in", source: hdr?.matchedModelId || "Hardware" });
      await importFiles([
        {
          name: `${(hdr?.matchedModelId || "capture").replace(/[^a-z0-9_-]+/gi, "-")}_${Date.now()}.syx`,
          arrayBuffer: async () => bytes.slice().buffer,
        },
      ]);
    },
  });
  rightSlot.append(monBtn, midiCtrl.element);

  nav = createSynthNavBar({
    container: "#abdbm-navbar-host",
    locale,
    menus: buildStandaloneMenus(),
    activeValues: { locale, uiScheme, themeFamily },
    rightSlot,
    enableGlobalShortcuts: false,
    brand: { title: "ABD Bank Manager", subtitle: locale === "es" ? "Workspace Multi-Sinte" : "Multi-Synth Workspace" },
    brandPosition: "right",
    aboutDialog: {
      appName: "ABD Bank Manager",
      subtitle: "Unified Multi-Synth Bank & SysEx Workstation",
      subtitleEs: "Estación Unificada Multi-Sinte de Bancos y SysEx",
      version: "0.2.0",
      author: "ABDSynths",
      copyright: "© 2026 ABDSynths",
      manifestUrl: "https://raw.githubusercontent.com/ajabadia/ABDSynths-releases/main/manifests/abdbankmanager.json",
    },
    onAction: async (action, value) => {
      if (action === "locale") applyLocale(value);
      else if (action === "uiScheme") syncTheme(themeFamily, value);
      else if (action === "themeFamily") syncTheme(value, uiScheme);
      else if (action === "settings") settingsModal.open();
      else if (action === "midiMonitor") shellServices.openMonitor();
      else if (action === "backup") openStandaloneBackupModal({ driver, view, locale, refresh, setStatus });
      else if (action === "refresh") await refresh();
      else if (action === "undo" || action === "redo") await runUndoRedo(action);
      else if (action === "shortcuts") openBankShortcutsModal({ locale });
    },
  });

  view = new UnifiedBankView(document.getElementById("abdbm-unified-host"), {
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
    locale,
    onOpenSettings: () => settingsModal.open(),
    onOpenBackup: () => openStandaloneBackupModal({ driver, view, locale, refresh, setStatus }),
    getBankPresets: (b) => readStandaloneBankPresets(driver, b),
    onRefresh: refresh,
    onNewBank: async (payload = {}) => {
      const tm = payload.modelId || (view?.state?.activeModel !== "all" ? view.state.activeModel : "");
      const rel = await createStandaloneUserBank({
        driver,
        refresh,
        setStatus,
        catalogEntry: activeCatalog.find((m) => m.modelId === tm) || activeCatalog[0],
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
        selectBank: (rel) => view?.selectBank?.(rel),
        setStatus,
      }),
    onDeletePreset: (bank, slotIdx) =>
      deleteStandalonePreset({
        driver,
        bank,
        slotIdx,
        refresh,
        selectBank: (rel) => view?.selectBank?.(rel),
        setStatus,
      }),
    onExportBank: (bank, presets) => exportStandaloneBankPortable({ driver, bank, presets, setStatus }),
    onTransferPresets: (args) =>
      transferStandalonePresets({
        driver,
        sourceBank: view?.getSelectedBank?.(),
        sourcePresets: view?.state?.presets,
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
        selectBank: (rel) => view?.selectBank?.(rel),
        setStatus,
      }),
    onExportPreset: (preset, slotIdx) => exportStandalonePreset({ preset, slotIdx, setStatus }),
    onSendToHardware: (bank, tgt) =>
      sendStandaloneBankToHardware({
        bank,
        presets: view?.state?.presets,
        target: tgt,
        driver,
        contracts: STANDALONE_CONTRACTS,
        locale,
        setStatus,
      }),
    onFetchFromHardware: (tgt) =>
      fetchStandaloneBankFromHardware({
        bank: view?.getSelectedBank?.(),
        activeModel: view?.state?.activeModel,
        target: tgt,
        contracts: STANDALONE_CONTRACTS,
        importFiles,
        locale,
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
      if (r?.meta?.modelId) {
        view.state.activeBrand = r.meta.brand;
        view.state.activeModel = r.meta.modelId;
        view.render();
      }
    },
    onSaveProperties: (payload, bank) =>
      saveStandaloneProperties({ driver, catalog: activeCatalog, bank, payload, refresh }),
    onClassifyUnclassified: (item, payload) =>
      classifyStandaloneUnclassified({ driver, catalog: activeCatalog, item, payload, refresh }),
    onOrganize: (items) => organizeStandaloneBanks({ driver, catalog: activeCatalog, items, refresh }),
  });

  refresh();
}

mountStandalone();
