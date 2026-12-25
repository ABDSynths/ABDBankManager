/**
 * @file standaloneShellServices.js
 * @brief Servicios transversales del shell standalone ABDBankManager: NoticeService, MidiMonitorModal, atajos y Drag&Drop.
 * Strictly < 160 lines. 0 #hex/rgb/hsl literals.
 */

import "@abdsynths/shared/styles/components/notice-service.css";
import "@abdsynths/shared/styles/components/midi-monitor.css";
import { createNoticeService } from "@abdsynths/shared/components";
import { MidiMonitorModal } from "@abdsynths/shared/components/MidiMonitor/MidiMonitorModal.js";
import { openBankShortcutsModal } from "@abdsynths/shared/components/BankManager/index.js";

const IMPORT_EXT_RE = /\.(syx|abdbank|zip|json|mid)$/i;

export function createStandaloneShellServices(options = {}) {
  let locale = options.locale === "en" ? "en" : "es";
  const notices = createNoticeService({ autoHideMs: 4200, maxVisible: 3 });
  const midiMonitor = new MidiMonitorModal({
    locale,
    autoWebMidi: true,
    title: locale === "es" ? "ABD Bank Manager — Monitor MIDI y SysEx" : "ABD Bank Manager — MIDI & SysEx Monitor",
  });

  const notifyStatus = (view, message, severity = "") => {
    const text = String(message || "").trim();
    if (!text) return;
    view?.setStatus?.(text);
    const inferred =
      severity ||
      (/error|fail|fallo|no se pudo/i.test(text)
        ? "error"
        : /import|export|backup|restaur|hw|sysex|ok/i.test(text)
          ? "success"
          : "");
    if (inferred) notices.show(text, { severity: inferred });
  };

  const logSysex = (bytes, meta = {}) => {
    if (!bytes || !bytes.length) return;
    midiMonitor.logRaw(bytes, meta);
  };

  const onKeyDown = (ev) => {
    const tag = (ev.target?.tagName || "").toLowerCase();
    const editing = tag === "input" || tag === "textarea" || tag === "select" || ev.target?.isContentEditable;
    const mod = ev.ctrlKey || ev.metaKey;

    if (mod && !ev.shiftKey && ev.key.toLowerCase() === "m") {
      ev.preventDefault();
      midiMonitor.toggle();
      return;
    }
    if (mod && ev.key === ",") {
      ev.preventDefault();
      options.onOpenSettings?.();
      return;
    }
    if (ev.key === "F5") {
      ev.preventDefault();
      options.onRefresh?.();
      return;
    }
    if (ev.key === "F1") {
      ev.preventDefault();
      options.onOpenAbout?.();
      return;
    }
    if (editing) return;
    if (mod && ev.key.toLowerCase() === "z") {
      ev.preventDefault();
      options.onUndoRedo?.(ev.shiftKey ? "redo" : "undo");
      return;
    }
    if (mod && ev.key.toLowerCase() === "y") {
      ev.preventDefault();
      options.onUndoRedo?.("redo");
      return;
    }
    if (ev.key === "?") {
      ev.preventDefault();
      openBankShortcutsModal({ locale });
    }
  };

  const onDragOver = (ev) => {
    if (ev.dataTransfer?.types?.includes("Files")) ev.preventDefault();
  };

  const onDrop = (ev) => {
    const files = Array.from(ev.dataTransfer?.files || []).filter((f) => IMPORT_EXT_RE.test(f.name));
    if (!files.length) return;
    ev.preventDefault();
    options.onDropFiles?.(files);
  };

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("dragover", onDragOver);
  window.addEventListener("drop", onDrop);

  return {
    notices,
    midiMonitor,
    notifyStatus,
    logSysex,
    openMonitor: () => midiMonitor.open(),
    toggleMonitor: () => midiMonitor.toggle(),
    setLocale: (nextLoc) => {
      locale = nextLoc === "en" ? "en" : "es";
      midiMonitor.setLocale(locale);
    },
    destroy: () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("dragover", onDragOver);
      window.removeEventListener("drop", onDrop);
    },
  };
}
