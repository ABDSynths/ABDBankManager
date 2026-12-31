/**
 * @file standaloneNavbarMount.js
 * @brief Montaje de NavBar y HUD MIDI/Monitor para ABDBankManager Standalone.
 */
import { createSynthNavBar, createHardwareMidiButton } from "@abdsynths/shared/components";
import { openBankShortcutsModal } from "@abdsynths/shared/components/BankManager/index.js";
import { STANDALONE_CONTRACTS } from "./unifiedStandaloneCatalog.js";
import { openStandaloneBackupModal } from "./standaloneBackup.js";
import { buildStandaloneMenus } from "./standaloneMenusAndTheme.js";

export function mountStandaloneNavbar({
  locale,
  uiScheme,
  themeFamily,
  shellServices,
  driver,
  getView,
  refresh,
  importFiles,
  setStatus,
  applyLocale,
  syncTheme,
  openSettings,
  runUndoRedo,
}) {
  const rightSlot = document.createElement("div");
  rightSlot.className = "abdbm-navbar-hud";
  const monBtn = document.createElement("button");
  monBtn.type = "button";
  monBtn.className = "abdbm-hud-btn";
  monBtn.textContent = "MIDI MON";
  monBtn.title = "MIDI & SysEx Monitor (Ctrl+M)";
  monBtn.addEventListener("click", () => shellServices.toggleMonitor());

  const midiCtrl = createHardwareMidiButton({
    contracts: STANDALONE_CONTRACTS,
    locale,
    onStatusChange: (st) => getView()?.setHardwareStatus?.(st),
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

  const nav = createSynthNavBar({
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
      manifestUrl: "https://raw.githubusercontent.com/ABDSynths/ABDSynths-releases/main/manifests/abdbankmanager.json",
    },
    onAction: async (action, value) => {
      if (action === "locale") applyLocale(value);
      else if (action === "uiScheme") syncTheme(value, "scheme");
      else if (action === "themeFamily") syncTheme(value, "family");
      else if (action === "settings") openSettings();
      else if (action === "midiMonitor") shellServices.openMonitor();
      else if (action === "backup") openStandaloneBackupModal({ driver, view: getView(), locale, refresh, setStatus });
      else if (action === "refresh") await refresh();
      else if (action === "undo" || action === "redo") await runUndoRedo(action);
      else if (action === "shortcuts") openBankShortcutsModal({ locale });
    },
  });

  return { nav, midiCtrl };
}
