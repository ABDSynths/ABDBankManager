/**
 * @file unifiedStandalone.js
 * @brief Entrypoint standalone multi-modelo de ABDBankManager.
 */

import "@abdsynths/shared/styles/index.css";
import "@abdsynths/shared/styles/components/modal-dialog.css";
import "@abdsynths/shared/components/AudioMidiSettings/audio-midi-settings.css";
import "@abdsynths/shared/components/BankManager/unifiedBank.css";
import "./unifiedStandalone.css";
import { createGlobalSettingsModal } from "@abdsynths/shared/components/AudioMidiSettings/GlobalSettingsModal.js";
import { UnifiedBankView, getUnifiedBankLabels } from "@abdsynths/shared/components/BankManager/index.js";
import { createWorkspaceStorageDriver } from "@abdsynths/shared/utils/BanksStorage/index.js";
import {
  createFormatImporterRegistry,
  processInbox,
  scanWorkspace,
  smartImportFiles,
} from "@abdsynths/bank-manager-workspace";
import { STANDALONE_CONTRACTS, STANDALONE_MODEL_CATALOG } from "./unifiedStandaloneCatalog.js";
import {
  buildWorkspaceBanksIndex,
  createCatalogAwareSysexDetector,
  pickWorkspaceDirWithMigration,
  syncWorkspaceCatalog,
} from "./standaloneWorkspaceHelper.js";
import { createStandaloneShellServices } from "./standaloneShellServices.js";
import { applyStandaloneTheme, readStored, writeStored } from "./standaloneMenusAndTheme.js";
import { buildStandaloneViewOptions } from "./standaloneBankViewConfig.js";
import { mountStandaloneNavbar } from "./standaloneNavbarMount.js";

function mountStandalone() {
  let locale = readStored("abdsynths.locale", "es") === "en" ? "en" : "es";
  let { family: themeFamily, mode: uiScheme } = applyStandaloneTheme(
    readStored("abdbm.themeFamily", "audiolab"),
    readStored("abdbm.scheme", "dark"),
  );
  const driver = createWorkspaceStorageDriver();
  let view = null;
  let nav = null;
  let midiCtrl = null;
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
    const applied = applyStandaloneTheme(nextFam, nextMode);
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

  ({ nav, midiCtrl } = mountStandaloneNavbar({
    locale,
    uiScheme,
    themeFamily,
    shellServices,
    driver,
    getView: () => view,
    refresh,
    importFiles,
    setStatus,
    applyLocale,
    syncTheme: (val, kind) => (kind === "scheme" ? syncTheme(themeFamily, val) : syncTheme(val, uiScheme)),
    openSettings: () => settingsModal.open(),
    runUndoRedo,
  }));

  view = new UnifiedBankView(
    document.getElementById("abdbm-unified-host"),
    buildStandaloneViewOptions({
      driver,
      registry,
      getView: () => view,
      getCatalog: () => activeCatalog,
      getLocale: () => locale,
      refresh,
      importFiles,
      setStatus,
      openSettings: () => settingsModal.open(),
    }),
  );
  refresh();
}

mountStandalone();
