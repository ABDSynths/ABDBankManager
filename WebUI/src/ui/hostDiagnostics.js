/**
 * ABD Bank Manager — Diagnóstico del anfitrión.
 * Presentación pura (sin DOM, sin storage) para poder testearla sin jsdom.
 */

import {
  HOST_DIAG_CHIP_ID,
  HOST_DIAG_PANEL_ID,
  BRIDGE_PROTOCOL_LEVELS,
  BANK_MANAGER_KNOWN_PROTOCOL,
  hostDiagnosticsPanel,
} from "./hostDiagnosticsView.js";

export {
  HOST_DIAG_CHIP_ID,
  HOST_DIAG_PANEL_ID,
  BRIDGE_PROTOCOL_LEVELS,
  BANK_MANAGER_KNOWN_PROTOCOL,
  hostDiagnosticsPanel,
};

/**
 * Interpreta el nivel de puente anunciado.
 * @param {unknown} protocol
 */
export function describeHostProtocol(protocol) {
  const value = protocol === null || protocol === undefined ? NaN : Number(protocol);
  const reported = Number.isFinite(value);
  const level = reported ? value : null;

  const capabilities = reported ? BRIDGE_PROTOCOL_LEVELS.filter((entry) => entry.level <= level) : [];
  const missing = reported ? BRIDGE_PROTOCOL_LEVELS.filter((entry) => entry.level > level) : BRIDGE_PROTOCOL_LEVELS;

  return {
    level,
    reported,
    capabilities,
    missing,
    unknownToUs: reported && level > BANK_MANAGER_KNOWN_PROTOCOL,
  };
}

const chipValue = (hostInfo, protocol) => {
  const parts = [];
  if (hostInfo?.buildStamp) parts.push(`build ${hostInfo.buildStamp}`);
  if (protocol.reported) parts.push(`protocol ${protocol.level}`);
  return parts.join(" · ");
};

/**
 * Modelo del panel: `state`, `chipLabel` y `rows`.
 */
export function hostDiagnosticsModel({ hostInfo = null, embedded = false, answered = false, bridgeType = null } = {}) {
  const protocol = describeHostProtocol(hostInfo?.protocol);
  const bridge = bridgeType || "unknown";

  if (!embedded) {
    return {
      state: "standalone",
      chipLabel: null,
      headline:
        "This Bank Manager runs standalone: there is no hosting synthesizer, " +
        "so there is no host build stamp to report.",
      rows: [
        { label: "Bridge", value: bridge },
        { label: "Host", value: "none (standalone)" },
      ],
      protocol,
      hostInfo: null,
    };
  }

  const hostRow = hostInfo?.displayName
    ? `${hostInfo.displayName}${hostInfo.modelId ? ` (${hostInfo.modelId})` : ""}`
    : null;

  const baseRows = [
    { label: "Bridge", value: bridge },
    { label: "Host", value: hostRow },
    { label: "Manufacturer", value: hostInfo?.manufacturer || null },
    { label: "Build stamp", value: hostInfo?.buildStamp || null, missing: "not reported" },
    { label: "Build revision", value: hostInfo?.buildRevision || hostInfo?.buildId || null, missing: "not reported" },
    {
      label: "Bridge protocol",
      value: protocol.reported ? String(protocol.level) : null,
      missing: "not reported",
    },
  ];

  const finish = (state, headline, chipLabel) => ({
    state,
    chipLabel,
    headline,
    rows: baseRows,
    protocol,
    hostInfo,
  });

  if (hostInfo && (protocol.reported || hostInfo.buildStamp)) {
    return finish(
      "ok",
      `Diagnostics of the synthesizer hosting this Bank Manager (${bridge} bridge): ` +
        "any mismatch with this Bank Manager build can be read off below.",
      chipValue(hostInfo, protocol),
    );
  }

  if (hostInfo) {
    return finish(
      "unsigned",
      "The host identified itself but did not report a build stamp or a bridge protocol " +
        "level: its build predates the host info handshake (protocol 3).",
      "host identified · no build stamp",
    );
  }

  if (answered) {
    return finish(
      "unidentified",
      "The host answered the bridge (state or parameter sync arrived) but never reported " +
        "which synthesizer it drives nor its build: its build predates the hostModel " +
        "announcement (protocol 2).",
      "host answered · no build stamp",
    );
  }

  return finish(
    "silent",
    "The host has not answered the bridge handshake at all: builds older than this Bank " +
      "Manager cannot, because the native to JS channel was broken before protocol 2.",
    "no host answer",
  );
}
