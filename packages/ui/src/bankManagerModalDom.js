/**
 * DOM construction and theme helpers for BankManagerModal.
 */

export function resolveDefaultIframeSrc() {
  try {
    return new URL("abdbank/root.html", window.location.href).href;
  } catch (e) {
    return "abdbank/root.html";
  }
}

export function createBankModalDOM({ container, mode, iframeSrc, onClose }) {
  const existing = document.getElementById("abdbank-modal-overlay");
  if (existing) existing.remove();

  const overlay = document.createElement("div");
  overlay.className = "abdbank-modal-overlay";
  overlay.id = "abdbank-modal-overlay";
  overlay.hidden = true;
  overlay.setAttribute("aria-hidden", "true");

  const modal = document.createElement("div");
  modal.className = "abdbank-modal-container";

  const bodyMarkup =
    mode === "dom"
      ? '<div class="abdbank-embedded-content" id="abdbank-embedded-content"></div>'
      : `<iframe class="abdbank-iframe" id="abdbank-iframe" src="${iframeSrc}"></iframe>`;

  modal.innerHTML = `
    <header class="abdbank-modal-header">
      <div class="abdbank-modal-heading">
        <span class="abdbank-modal-title">ABD BANK MANAGER</span>
        <span class="abdbank-modal-subtitle">Biblioteca universal de bancos y parches</span>
      </div>
      <button class="abdbank-close-floating-btn" id="abdbank-close-floating-btn" title="Cerrar (Esc)">&times;</button>
    </header>
    ${bodyMarkup}
  `;

  overlay.appendChild(modal);
  container.appendChild(overlay);

  modal.querySelector("#abdbank-close-floating-btn").addEventListener("click", onClose);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) onClose();
  });

  return { overlay, modal };
}

export function applyBankModalTheme(modal, mode, theme) {
  if (mode === "dom") {
    modal?.setAttribute("data-theme", theme);
    return;
  }
  const iframe = modal?.querySelector("#abdbank-iframe");
  if (iframe && iframe.contentDocument) {
    try {
      iframe.contentDocument.documentElement.setAttribute("data-theme", theme);
      iframe.contentDocument.body.className = "skin-" + theme;
    } catch (e) {
      // Cross-origin fallback (if any)
    }
  }
}
