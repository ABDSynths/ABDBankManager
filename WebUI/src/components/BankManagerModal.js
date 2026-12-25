/**
 * BankManagerModal.js
 * Universal Embeddable Modal Hosting the Full Native ABD Bank Manager WebUI
 */

import { resolveDefaultIframeSrc, createBankModalDOM, applyBankModalTheme } from "./bankManagerModalDom.js";

/** Motor del CONTRATO DE FOCO de los overlays ABD (inline; ver packages/ui/tests/drift.test.js). */
function createOverlayFocusContract({ root, body = null, isClosed, onEscape = null }) {
  const FOCUSABLE_SELECTOR = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    '[tabindex]:not([tabindex="-1"])',
  ].join(", ");

  function focusableWithin(container) {
    return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter((node) => {
      if (node.closest("[hidden]")) return false;
      const style = window.getComputedStyle(node);
      return style.display !== "none" && style.visibility !== "hidden";
    });
  }

  let lastFocused = null;

  function trapTab(event) {
    if (!root.contains(document.activeElement)) return;
    const controls = focusableWithin(root);
    if (controls.length === 0) {
      event.preventDefault();
      root.focus({ preventScroll: true });
      return;
    }
    const first = controls[0];
    const last = controls[controls.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus({ preventScroll: true });
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus({ preventScroll: true });
    }
  }

  function handleKeydown(event) {
    if (isClosed()) return;
    if (event.key === 'Escape') onEscape?.();
    else if (event.key === "Tab") trapTab(event);
  }

  return {
    focusFirst() {
      const target = (body ? focusableWithin(body)[0] : undefined) ?? focusableWithin(root)[0] ?? root;
      target.focus({ preventScroll: true });
    },
    restoreFocus() {
      const target = lastFocused;
      lastFocused = null;
      if (target?.isConnected && typeof target.focus === "function") {
        target.focus({ preventScroll: true });
      }
    },
    rememberTrigger() {
      const active = document.activeElement;
      lastFocused = active && active !== document.body && !root.contains(active) ? active : null;
    },
    setInert() {
      root.setAttribute('inert', '');
      root.setAttribute("aria-hidden", "true");
    },
    releaseInert() {
      root.removeAttribute('inert');
      root.setAttribute("aria-hidden", "false");
    },
    attach() {
      document.addEventListener("keydown", handleKeydown);
    },
    detach() {
      document.removeEventListener("keydown", handleKeydown);
    },
  };
}

export class BankManagerModal {
  constructor(options = {}) {
    this.container = options.container || document.body;
    this.iframeSrc = options.iframeSrc || resolveDefaultIframeSrc();
    this.synthBridge = options.synthBridge || null;
    this.mode = options.mode || "iframe";
    this._mountFn = options.mount || null;
    this._mounted = false;
    this.isOpen = false;

    if (this.synthBridge && !window.__synthBridge) {
      window.__synthBridge = this.synthBridge;
    }

    this._createDOM();
    this._focusContract = createOverlayFocusContract({
      root: this.overlay,
      body: this.modal,
      isClosed: () => !this.isOpen,
      onEscape: () => this.close(),
    });
    this._focusContract.setInert();
    this._focusContract.attach();
  }

  _createDOM() {
    const { overlay, modal } = createBankModalDOM({
      container: this.container,
      mode: this.mode,
      iframeSrc: this.iframeSrc,
      onClose: () => this.close(),
    });
    this.overlay = overlay;
    this.modal = modal;

    if (this.mode !== "dom") {
      const iframe = this.modal.querySelector("#abdbank-iframe");
      iframe?.addEventListener("load", () => {
        const currentTheme = document.documentElement.getAttribute("data-theme") || "ms2000";
        this.setTheme(currentTheme);
      });
    }
  }

  async _ensureMounted() {
    if (this.mode === "dom" && !this._mounted) {
      this._mounted = true;
      const target = this.modal.querySelector("#abdbank-embedded-content");
      if (typeof this._mountFn === "function") {
        this._unmountInstance = await this._mountFn(target, { bridge: this.synthBridge, theme: this.currentTheme });
      } else {
        const { mountBankManager } = await import("./mountBankManager.js");
        this._unmountInstance = await mountBankManager(target, { bridge: this.synthBridge, theme: this.currentTheme });
      }
    }
  }

  setTheme(theme) {
    this.currentTheme = theme;
    applyBankModalTheme(this.modal, this.mode, theme);
  }

  open() {
    this._focusContract.rememberTrigger();
    this.isOpen = true;
    this.overlay.hidden = false;
    this.overlay.classList.add("is-active");
    this._focusContract.releaseInert();
    const currentTheme = document.documentElement.getAttribute("data-theme") || "ms2000";
    this.setTheme(currentTheme);
    if (this.mode === "dom") {
      this._ensureMounted();
    }
    this._focusContract.focusFirst();
  }

  close() {
    this._focusContract.restoreFocus();
    this._focusContract.setInert();
    this.isOpen = false;
    this.overlay.classList.remove("is-active");
    this.overlay.hidden = true;
  }

  toggle() {
    if (this.isOpen) this.close();
    else this.open();
  }

  destroy() {
    if (this._unmountInstance && typeof this._unmountInstance.unmount === "function") {
      this._unmountInstance.unmount();
      this._unmountInstance = null;
    }
    this.overlay?.remove();
  }
}
