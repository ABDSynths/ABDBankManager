/**
 * @file romplerBankHelper.js
 * @brief Compatibilidad de lectura e importación para bancos `abd_structured_rompler` (.abdbank) y presets `.abdpart`/`.abdmulti` de ABDMCX0X.
 */

export function isStructuredRomplerManifest(m) {
  return Boolean(
    m &&
    (m.formatId === "abd_structured_rompler" ||
      Array.isArray(m.drumKits) ||
      Array.isArray(m.tones) ||
      Array.isArray(m.wavePool)),
  );
}

export function extractRomplerPatches(m = {}) {
  const out = [];
  const waveTotal = Array.isArray(m?.wavePool) ? m.wavePool.length : 0;
  const pushItems = (list, kind, defaultCat, fallbackPrefix) => {
    if (!Array.isArray(list)) return;
    list.forEach((entry, i) => {
      const name = String(entry?.name || `${fallbackPrefix} ${i + 1}`).trim();
      const category = String(entry?.category || defaultCat).trim();
      const subBank = String(entry?.subBank || "").trim();
      const slotsCount = Array.isArray(entry?.slots) ? entry.slots.length : waveTotal;
      out.push({
        index: out.length,
        id: String(entry?.id || `${kind}_${i + 1}`),
        name,
        category,
        subBank,
        kind,
        waveCount: slotsCount,
        author: String(m?.author || "").trim(),
        notes: [kind === "drum_kit" ? "Drum Kit" : "Tone", subBank, `${slotsCount} waves`].filter(Boolean).join(" · "),
        patchData: entry,
      });
    });
  };
  pushItems(m?.drumKits, "drum_kit", "DrumKit", "Drum Kit");
  pushItems(m?.tones, "tone", "Synth", "Tone");
  return out;
}

export function decodeMcxPresetJson(obj, ext, ctx = {}) {
  if (!obj || typeof obj !== "object") return null;
  const isPart = ext === ".abdpart" || obj.formatId === "abd_part_preset";
  const isMulti = ext === ".abdmulti" || obj.formatId === "abd_multi_preset";
  if (!isPart && !isMulti) return null;
  const name = String(
    obj.name || ctx?.name?.replace(/\.(abdpart|abdmulti)$/i, "") || (isMulti ? "MCX0X Multi" : "MCX0X Part"),
  ).trim();
  const id =
    String(obj.id || name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "") || "mcx_preset";
  const category = String(obj.categoryLabel || (isMulti ? "Multi" : "Part")).trim();
  const tags = Array.isArray(obj.tags) ? obj.tags.map(String) : [];
  const entry = {
    id,
    name,
    category,
    tags,
    author: String(obj.author || "").trim(),
    isFavorite: Boolean(obj.isFavorite),
    patchData: obj,
  };
  return {
    formatId: isMulti ? "abd_multi_preset" : "abd_part_preset",
    modelId: "abd-mcx0x",
    confidence: "high",
    bankName: name,
    origin: ctx?.folderOrigin || "user",
    author: entry.author,
    description: String(obj.sublibrary || ""),
    tags,
    presetFormat: "native",
    patches: [entry],
    presetNames: [`${name} ${category}`.trim()],
  };
}
