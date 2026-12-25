/**
 * Deep hex & parameter schema matchers for MF.17 Global Search Engine.
 */
import { getParameterSchema, hasParameterSchema } from "./modelRegistry.js";
import { spacedHex } from "./hexDump.js";

const SCORE_HEX = 7;
const SCORE_PARAM_NAME = 8;
const SCORE_PARAM_VALUE = 9;

export function matchPatchDeep(patch, bank, contextStr, q, query, { escHtml, highlightMatch, makePatchHit }) {
  const rawData = patch.rawData instanceof Uint8Array ? patch.rawData : new Uint8Array(patch.rawData || []);
  if (rawData.length > 0) {
    const hexStr = spacedHex(rawData).toLowerCase();
    if (hexStr.includes(q) || hexStr.replace(/\s/g, "").includes(q.replace(/\s/g, "").replace(/0x/g, ""))) {
      const cleanQ = q.replace(/0x/g, "").replace(/\s/g, "");
      const pos = hexStr.replace(/\s/g, "").indexOf(cleanQ);
      const snippet =
        pos >= 0
          ? hexStr.substring(Math.max(0, pos * 3 - 6), pos * 3 + cleanQ.length * 3 + 9)
          : hexStr.substring(0, 40) + "…";
      return makePatchHit(patch, bank, contextStr, {
        matchField: "hex",
        matchSnippet: `<code>${highlightMatch(snippet.trim(), query)}</code>`,
        score: SCORE_HEX,
      });
    }
  }
  if (bank && hasParameterSchema(bank.modelId)) {
    const params = getParameterSchema(bank.modelId).getTable(rawData);
    for (const p of params) {
      const paramName = (p.name || "").toLowerCase();
      const paramDesc = (p.description || "").toLowerCase();
      const paramVal = String(p.displayValue ?? p.value ?? p.rawByte ?? "").toLowerCase();
      if (paramName.includes(q) || paramDesc.includes(q)) {
        return makePatchHit(patch, bank, contextStr, {
          matchField: "parameter",
          matchSnippet: `${highlightMatch(p.name, query)} = ${escHtml(String(p.displayValue ?? p.value ?? p.rawByte ?? "—"))}`,
          score: SCORE_PARAM_NAME,
          badge: p.name,
        });
      }
      if (paramVal.includes(q)) {
        return makePatchHit(patch, bank, contextStr, {
          matchField: "valor",
          matchSnippet: `${escHtml(p.name)} = <mark>${highlightMatch(String(p.displayValue ?? p.value ?? p.rawByte ?? ""), query)}</mark>`,
          score: SCORE_PARAM_VALUE,
          badge: p.name,
        });
      }
    }
  }
  return null;
}
