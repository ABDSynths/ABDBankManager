/**
 * Search matchers and highlighters for the MF.17 Global Search Engine.
 */

import icons from "../ui/icons.js";
import { MODEL_CONTRACTS, getModelContract } from "../contracts/modelContracts.js";
import { getParameterSchema, hasParameterSchema, getModelThumbnail } from "./modelRegistry.js";
import { spacedHex } from "./hexDump.js";

const SCORE_EXACT_NAME = 0;
const SCORE_NAME_STARTS = 1;
const SCORE_NAME_CONTAINS = 2;
const SCORE_CATEGORY = 3;
const SCORE_AUTHOR = 4;
const SCORE_NOTES = 5;
const SCORE_BANK_NAME = 6;
const SCORE_HEX = 7;
const SCORE_PARAM_NAME = 8;
const SCORE_PARAM_VALUE = 9;
const SCORE_MODEL = 10;

export function escHtml(s) {
  const d = document.createElement("div");
  d.textContent = s || "";
  return d.innerHTML;
}

export function highlightMatch(text, query) {
  if (!query || !text) return escHtml(text || "");
  const escapedQuery = escHtml(query).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return escHtml(text).replace(new RegExp(`(${escapedQuery})`, "gi"), "<mark>$1</mark>");
}

export function searchModels(q, query, allowedModelIds) {
  const results = [];
  for (const contract of MODEL_CONTRACTS) {
    if (allowedModelIds && !allowedModelIds.has(contract.modelId)) continue;
    const name = (contract.displayName || "").toLowerCase();
    if (!name.includes(q)) continue;
    const score = name === q ? SCORE_EXACT_NAME : name.startsWith(q) ? SCORE_NAME_STARTS : SCORE_MODEL;
    results.push({
      type: "model",
      id: contract.modelId,
      name: contract.displayName,
      matchField: "modelo",
      matchSnippet: highlightMatch(contract.displayName, query),
      context: contract.manufacturer,
      score,
      nav: { level: "models", manufacturer: contract.manufacturer, modelId: contract.modelId },
      thumbnail: getModelThumbnail(contract.modelId),
      badge: `${contract.bankCapacity} patches`,
    });
  }
  return results;
}

export function searchBanks(allBanks, q, query) {
  const results = [];
  for (const bank of allBanks) {
    const bankName = (bank.name || "").toLowerCase();
    const contract = getModelContract(bank.modelId);
    const searchableFields = [
      bank.name,
      bank.description,
      bank.bankAuthor,
      bank.source,
      bank.license,
      bank.bankNotes,
      bank.firmwareCompat,
      bank.knownIssues,
      ...(bank.tags || []),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    if (!searchableFields.includes(q)) continue;

    let matchField = "bank";
    if ((bank.description || "").toLowerCase().includes(q)) matchField = "description";
    else if ((bank.bankAuthor || "").toLowerCase().includes(q)) matchField = "autor";
    else if ((bank.tags || []).some((t) => t.toLowerCase().includes(q))) matchField = "tags";
    else if ((bank.bankNotes || "").toLowerCase().includes(q)) matchField = "notas";
    else if ((bank.license || "").toLowerCase().includes(q)) matchField = "licencia";

    const score = bankName === q ? SCORE_EXACT_NAME : bankName.startsWith(q) ? SCORE_NAME_STARTS : SCORE_BANK_NAME;
    results.push({
      type: "bank",
      id: bank.id,
      name: bank.name,
      matchField,
      matchSnippet: highlightMatch(bank.name, query),
      context: `${contract?.displayName || bank.modelId}${bank.description ? " · " + bank.description.slice(0, 60) : ""}`,
      score,
      nav: {
        level: "patches",
        manufacturer: bank.manufacturer || contract?.manufacturer,
        modelId: bank.modelId,
        bankId: bank.id,
      },
      thumbnail: getModelThumbnail(bank.modelId),
      badge: bank.isFactory ? `${icons.lock} Factory` : `${icons.user} User`,
    });
  }
  return results;
}

function makePatchHit(patch, bank, contract, contextStr, { matchField, matchSnippet, score, badge }) {
  return {
    type: "patch",
    id: patch.id,
    name: patch.name,
    matchField,
    matchSnippet,
    context: contextStr,
    score,
    nav: {
      level: "patches",
      manufacturer: bank?.manufacturer || contract?.manufacturer,
      modelId: bank?.modelId,
      bankId: patch.bankId,
      patchId: patch.id,
    },
    thumbnail: bank ? getModelThumbnail(bank.modelId) : null,
    badge: badge ?? patch.category,
  };
}

export function matchPatch(patch, bank, contract, q, query) {
  const contextStr = `${bank?.name || "?"} → ${contract?.displayName || bank?.modelId || "?"}`;
  const patchName = (patch.name || "").toLowerCase();
  if (patchName.includes(q)) {
    const score =
      patchName === q ? SCORE_EXACT_NAME : patchName.startsWith(q) ? SCORE_NAME_STARTS : SCORE_NAME_CONTAINS;
    return makePatchHit(patch, bank, contract, contextStr, {
      matchField: "name",
      matchSnippet: highlightMatch(patch.name, query),
      score,
    });
  }
  if (patch.category && patch.category.toLowerCase().includes(q)) {
    return makePatchHit(patch, bank, contract, contextStr, {
      matchField: "category",
      matchSnippet: highlightMatch(patch.category, query),
      score: SCORE_CATEGORY,
    });
  }
  if (patch.author && patch.author.toLowerCase().includes(q)) {
    return makePatchHit(patch, bank, contract, contextStr, {
      matchField: "autor",
      matchSnippet: highlightMatch(patch.author, query),
      score: SCORE_AUTHOR,
    });
  }
  if (patch.notes && patch.notes.toLowerCase().includes(q)) {
    return makePatchHit(patch, bank, contract, contextStr, {
      matchField: "notas",
      matchSnippet: highlightMatch(patch.notes, query),
      score: SCORE_NOTES,
    });
  }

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
      return makePatchHit(patch, bank, contract, contextStr, {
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
        return makePatchHit(patch, bank, contract, contextStr, {
          matchField: "parameter",
          matchSnippet: `${highlightMatch(p.name, query)} = ${escHtml(String(p.displayValue ?? p.value ?? p.rawByte ?? "—"))}`,
          score: SCORE_PARAM_NAME,
          badge: p.name,
        });
      }
      if (paramVal.includes(q)) {
        return makePatchHit(patch, bank, contract, contextStr, {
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
