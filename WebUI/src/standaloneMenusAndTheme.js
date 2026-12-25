/**
 * @file standaloneMenusAndTheme.js
 * @brief Helpers de tema, almacenamiento local y menús de ABDBankManager Standalone.
 */
import { THEME_FAMILIES } from "@abdsynths/shared/components/Theme/themeCatalog.js";

export const readStored = (k, fb) => {
  try {
    return localStorage.getItem(k) || fb;
  } catch {
    return fb;
  }
};

export const writeStored = (k, v) => {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* ignore */
  }
};

export const applyStandaloneTheme = (family, scheme) => {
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

export const buildStandaloneMenus = () => [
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
