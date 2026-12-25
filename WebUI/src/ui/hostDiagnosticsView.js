/**
 * HTML renderer for the host diagnostics modal panel.
 */

export const HOST_DIAG_CHIP_ID = "host-diag";
export const HOST_DIAG_PANEL_ID = "host-diagnostics";

export const BRIDGE_PROTOCOL_LEVELS = [
  { level: 2, capability: "announces its modelId (<code>hostModel</code>)" },
  { level: 3, capability: "answers the host info handshake (<code>requestHostInfo</code>)" },
  { level: 4, capability: "moves bytes over the hardware MIDI bridge" },
];

export const BANK_MANAGER_KNOWN_PROTOCOL = BRIDGE_PROTOCOL_LEVELS[BRIDGE_PROTOCOL_LEVELS.length - 1].level;

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/**
 * HTML del panel de diagnóstico. `model` sale de `hostDiagnosticsModel()`.
 */
export function hostDiagnosticsPanel(model, { esc = escapeHtml } = {}) {
  if (!model || model.state === "standalone") return "";

  const row = ({ label, value, missing }) => `
      <div class="host-diag-row">
        <span class="host-diag-row-label">${esc(label)}</span>
        <span class="host-diag-row-value${value ? "" : " is-missing"}">${
          value ? esc(value) : esc(missing || "unknown")
        }</span>
      </div>`;

  const capabilityRow = ({ level, capability }, supported) => `
      <div class="host-diag-cap${supported ? " is-supported" : ""}">
        <span class="host-diag-cap-mark">${supported ? "&#10003;" : "&#8212;"}</span>
        <span>${supported ? "" : "not reported: "}${capability}
          <span class="host-diag-cap-level">(&ge; ${level})</span></span>
      </div>`;

  const capabilities = [
    ...model.protocol.capabilities.map((entry) => capabilityRow(entry, true)),
    ...model.protocol.missing.map((entry) => capabilityRow(entry, false)),
  ].join("");

  const unknownNote = model.protocol.unknownToUs
    ? `<p class="host-diag-note is-warning">The host reports bridge protocol ` +
      `${esc(model.protocol.level)}, newer than the ${BANK_MANAGER_KNOWN_PROTOCOL} this Bank ` +
      "Manager build knows: it may use features that are not listed here.</p>"
    : "";

  return `<div style="padding:1rem;" id="${HOST_DIAG_PANEL_ID}" data-host-diag-state="${esc(model.state)}">
    <h3 style="margin:0 0 0.6rem;">Host diagnostics</h3>
    <p style="margin:0 0 0.8rem;color:var(--text-secondary);font-size:0.85rem;">${esc(model.headline)}</p>
    <div class="host-diag-rows">${model.rows.map(row).join("")}</div>
    <h4 style="margin:0.9rem 0 0.4rem;font-size:0.85rem;">Bridge protocol capabilities</h4>
    ${capabilities}
    ${unknownNote}
    <div class="modal-actions" style="margin-top:1rem;">
      <button class="btn" onclick="document.getElementById('modal-overlay').classList.remove('active')">Close</button>
    </div>
  </div>`;
}
