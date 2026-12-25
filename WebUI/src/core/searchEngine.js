/**
 * MF.17 — Advanced Global Search Engine
 * Searches across patches, banks, models, hex data, and parameters.
 * Returns grouped, ranked results with highlight info.
 */

import { getAllBanks, getAllPatches } from "../store/persistence.js";
import { MODEL_CONTRACTS } from "../contracts/modelContracts.js";
import { highlightMatch, searchModels, searchBanks, matchPatch } from "./searchMatchers.js";

export { highlightMatch };

/**
 * Search across all data
 * @param {string} query - search string
 * @param {{allowedModelIds?: Iterable<string>}} [options]
 * @returns {Promise<import('./searchMatchers.js').SearchResult[]>}
 */
export async function globalSearch(query, options = {}) {
  if (!query || query.length < 1) return [];

  const q = query.toLowerCase().trim();
  const allowedModelIds = options.allowedModelIds ? new Set(options.allowedModelIds) : null;

  const results = [...searchModels(q, query, allowedModelIds)];

  const allBanks = await getAllBanks();
  results.push(...searchBanks(allBanks, q, query));

  const allPatches = await getAllPatches();
  const bankMap = new Map(allBanks.map((b) => [b.id, b]));
  const contractMap = new Map(MODEL_CONTRACTS.map((c) => [c.modelId, c]));

  for (const patch of allPatches) {
    const bank = bankMap.get(patch.bankId);
    const contract = bank ? contractMap.get(bank.modelId) : null;
    const hit = matchPatch(patch, bank, contract, q, query);
    if (hit) results.push(hit);
  }

  results.sort((a, b) => a.score - b.score || a.name.localeCompare(b.name));
  return results.slice(0, 50);
}

/**
 * Get result count per type
 * @param {Array<{type: string}>} results
 * @returns {{ models: number, banks: number, patches: number }}
 */
export function countByType(results) {
  const counts = { models: 0, banks: 0, patches: 0 };
  for (const r of results) {
    if (counts[r.type] !== undefined) counts[r.type]++;
  }
  return counts;
}
