/**
 * @file formatImporterRegistry.js
 * @brief Registro enchufable de decodificadores por formato/modelo (abdbank, SysEx, abdmodbank, cintas FSK).
 */

import { parseAbdbankBytes } from "./zipStoreCodec.js";
import { decodeMcxPresetJson, extractRomplerPatches, isStructuredRomplerManifest } from "./romplerBankHelper.js";

const dec = new TextDecoder();

function extractPresetNames(patches = []) {
  if (!Array.isArray(patches) || !patches.length) return [];
  const seen = new Set();
  const out = [];
  for (const p of patches) {
    const label = [p?.name, p?.category, p?.author || p?.patchData?.author].filter(Boolean).join(" ").trim();
    if (label && !seen.has(label)) {
      seen.add(label);
      out.push(label);
    }
  }
  return out;
}

export function createFormatImporterRegistry(options = {}) {
  const importers = [];
  const detectSysexModel = options.detectSysexModel || null;
  const tapeDecoders = new Map();

  const register = (importer) => {
    if (!importer?.id || typeof importer.canDecode !== "function" || typeof importer.decode !== "function") {
      throw new Error("Invalid format importer definition");
    }
    const idx = importers.findIndex((i) => i.id === importer.id);
    if (idx >= 0) importers.splice(idx, 1);
    importers.push({ priority: 100, extensions: [], ...importer });
    importers.sort((a, b) => a.priority - b.priority);
  };

  const registerTapeDecoder = (modelId, decoder) => {
    if (modelId && decoder) tapeDecoders.set(modelId, decoder);
  };

  register({
    id: "abdbank-zip",
    extensions: [".abdbank"],
    priority: 10,
    canDecode(bytes, ctx) {
      return (
        String(ctx?.ext || "").toLowerCase() === ".abdbank" ||
        (bytes?.length >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4b)
      );
    },
    decode(bytes, ctx) {
      const parsed = parseAbdbankBytes(bytes, ctx?.name || "bank.abdbank");
      if (!parsed) return null;
      const m = parsed.manifest || {},
        isRompler = isStructuredRomplerManifest(m);
      let patches = isRompler ? extractRomplerPatches(m) : Array.isArray(m.patches) ? m.patches : [];
      const bankJsonBytes = !isRompler ? parsed.entries?.get("patches/bank.json") : null;
      if (bankJsonBytes) {
        try {
          const arr = JSON.parse(dec.decode(bankJsonBytes));
          if (Array.isArray(arr)) patches = arr;
        } catch {
          /* ignore */
        }
      }
      const modelId =
        m.modelId || m.compatibleModels?.[0] || (isRompler ? "abd-mcx0x" : null) || ctx?.folderModelId || null;
      const inlineCov =
        typeof m.coverWebpDataUrl === "string" && m.coverWebpDataUrl.startsWith("data:image/")
          ? m.coverWebpDataUrl
          : null;
      return {
        formatId: isRompler ? "abd_structured_rompler" : "abdbank-zip",
        modelId,
        confidence: m.modelId || isRompler ? "high" : modelId ? "medium" : "low",
        bankName: m.bankName || m.name || ctx?.name?.replace(/\.abdbank$/i, ""),
        origin: m.origin || ctx?.folderOrigin || "user",
        libraryName: m.libraryName || "",
        author: m.author || "",
        description: m.description || "",
        tags: Array.isArray(m.tags) ? m.tags : [],
        coverDataUrl: parsed.coverDataUrl || inlineCov,
        schemaVersion: parsed.schemaVersion,
        manifest: m,
        presetNames: extractPresetNames(patches),
        ...(isRompler ? { isStructuredRompler: true, presetFormat: "native" } : {}),
      };
    },
  });

  register({
    id: "sysex-contracts",
    extensions: [".syx", ".mid"],
    priority: 20,
    canDecode(bytes, ctx) {
      const ext = String(ctx?.ext || "").toLowerCase();
      return ext === ".syx" || ext === ".mid" || (bytes?.length > 2 && bytes[0] === 0xf0);
    },
    decode(bytes, ctx) {
      const hit = detectSysexModel ? detectSysexModel(bytes, ctx) : null;
      if (hit?.modelId) {
        return {
          formatId: "sysex-contracts",
          modelId: hit.modelId,
          confidence: hit.confidence || "high",
          bankName: hit.bankName || ctx?.name?.replace(/\.(syx|mid)$/i, ""),
          origin: ctx?.folderOrigin || "user",
          tags: [],
          patches: hit.patches || [],
          presetNames: extractPresetNames(hit.patches || []),
        };
      }
      if (ctx?.folderModelId && (bytes?.[0] === 0xf0 || String(ctx?.ext).toLowerCase() === ".syx")) {
        return {
          formatId: "sysex-folder-hint",
          modelId: ctx.folderModelId,
          confidence: "medium",
          bankName: ctx?.name?.replace(/\.(syx|mid)$/i, ""),
          origin: ctx?.folderOrigin || "user",
          tags: [],
        };
      }
      return null;
    },
  });

  register({
    id: "synth-json",
    extensions: [".abdmodbank", ".abdmod", ".abdpart", ".abdmulti", ".json"],
    priority: 30,
    canDecode(_bytes, ctx) {
      const ext = String(ctx?.ext || "").toLowerCase();
      return ext === ".abdmodbank" || ext === ".abdmod" || ext === ".abdpart" || ext === ".abdmulti" || ext === ".json";
    },
    decode(bytes, ctx) {
      try {
        const obj = JSON.parse(dec.decode(bytes)),
          ext = String(ctx?.ext || "").toLowerCase();
        const mcx = decodeMcxPresetJson(obj, ext, ctx);
        if (mcx) return mcx;
        if (ext === ".abdmod" || obj?.format === "abdmod") {
          const meta = obj?.metadata || {},
            name = String(meta.name || ctx?.name?.replace(/\.abdmod$/i, "") || "Modular Patch");
          const id =
            String(meta.id || name)
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "_")
              .replace(/^_+|_+$/g, "") || "patch";
          const entry = {
            id,
            name,
            category: String(meta.category || "Modular"),
            tags: Array.isArray(meta.tags) ? meta.tags : [],
            favorite: false,
            patch: obj,
          };
          return {
            formatId: "abdmod",
            modelId: obj.modelId || "abd-modular",
            confidence: "high",
            bankName: name,
            origin: obj.origin || ctx?.folderOrigin || "user",
            author: meta.author || obj.author || "",
            description: meta.notes || obj.description || "",
            tags: entry.tags,
            presetFormat: "native",
            patches: [entry],
            presetNames: extractPresetNames([entry]),
          };
        }
        const isModBank = ext === ".abdmodbank" || obj.format === "abdmodbank";
        const modelId = obj.modelId || (isModBank ? "abd-modular" : ctx?.folderModelId) || null;
        if (!modelId) return null;
        const patches = Array.isArray(obj.patches) ? obj.patches : [];
        return {
          formatId: isModBank ? "abdmodbank" : "synth-json",
          modelId,
          confidence: obj.modelId || isModBank ? "high" : "medium",
          bankName: obj.bankName || obj.name || obj.metadata?.name || ctx?.name?.replace(/\.(abdmodbank|json)$/i, ""),
          origin: obj.origin || ctx?.folderOrigin || "user",
          author: obj.author || obj.metadata?.author || "",
          description: obj.description || obj.metadata?.description || "",
          tags: Array.isArray(obj.tags) ? obj.tags : [],
          presetFormat: "native",
          patches,
          presetNames: extractPresetNames(patches),
        };
      } catch {
        return null;
      }
    },
  });

  register({
    id: "fsk-tape-wav",
    extensions: [".wav"],
    priority: 40,
    canDecode(_bytes, ctx) {
      return String(ctx?.ext || "").toLowerCase() === ".wav";
    },
    decode(bytes, ctx) {
      const isJunoHint = ctx?.folderModelId === "roland-juno60" || String(ctx?.relPath || "").includes("/tapes/");
      const modelId = ctx?.folderModelId || (isJunoHint ? "roland-juno60" : null);
      if (!modelId) return null;
      const custom = tapeDecoders.get(modelId);
      if (custom) return custom.decode(bytes, ctx);
      if (modelId === "roland-juno60" && bytes?.length >= 12 && bytes[0] === 0x52 && bytes[1] === 0x49) {
        return {
          formatId: "fsk-tape-wav",
          modelId: "roland-juno60",
          confidence: "medium",
          bankName: ctx?.name?.replace(/\.wav$/i, ""),
          origin: "tapes",
          tags: ["tape", "fsk"],
          capabilitiesRequired: ["tape-fsk-import"],
        };
      }
      return null;
    },
  });

  const decodeFile = (bytes, ctx = {}) => {
    for (const imp of importers) {
      if (!imp.canDecode(bytes, ctx)) continue;
      const res = imp.decode(bytes, ctx);
      if (res) return res;
    }
    return null;
  };

  return { register, registerTapeDecoder, decodeFile, listImporters: () => importers.map((i) => i.id) };
}
