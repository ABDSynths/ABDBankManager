/**
 * @file coverImageCodec.js
 * @brief Convierte File/Blob/DataURL a cover.webp (<= 512x512) sin dependencias externas.
 */

export const MAX_COVER_DIM = 512;

export function fitDimensions(width, height, maxDim = MAX_COVER_DIM) {
  const w = Math.max(1, Number(width) || maxDim);
  const h = Math.max(1, Number(height) || maxDim);
  if (w <= maxDim && h <= maxDim) return { width: w, height: h };
  const scale = Math.min(maxDim / w, maxDim / h);
  return { width: Math.max(1, Math.round(w * scale)), height: Math.max(1, Math.round(h * scale)) };
}

export async function encodeCoverToWebpDataUrl(input, options = {}) {
  const maxDim = options.maxDim || MAX_COVER_DIM;
  const quality = options.quality ?? 0.86;
  if (typeof input === "string" && /^data:image\/webp;base64,/i.test(input) && !options.forceReencode) {
    return input;
  }

  const createCanvas =
    options.createCanvas ||
    ((w, h) => {
      if (typeof OffscreenCanvas !== "undefined") return new OffscreenCanvas(w, h);
      if (typeof document !== "undefined") {
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        return c;
      }
      return null;
    });

  const bitmap = options.decodeBitmap
    ? await options.decodeBitmap(input)
    : typeof createImageBitmap === "function" && typeof Blob !== "undefined" && input instanceof Blob
      ? await createImageBitmap(input)
      : null;

  if (!bitmap) {
    if (typeof input === "string" && /^data:image\/(webp|png|jpe?g);base64,/i.test(input)) return input;
    throw new Error("Canvas/ImageBitmap unavailable to encode cover.webp");
  }

  const { width, height } = fitDimensions(bitmap.width, bitmap.height, maxDim);
  const canvas = createCanvas(width, height);
  if (!canvas) throw new Error("No canvas implementation available");
  const ctx = canvas.getContext("2d");
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close?.();

  if (typeof canvas.convertToBlob === "function") {
    const blob = await canvas.convertToBlob({ type: "image/webp", quality });
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let bin = "";
    for (let i = 0; i < bytes.length; i += 0x4000)
      bin += String.fromCharCode(...bytes.subarray(i, Math.min(i + 0x4000, bytes.length)));
    return `data:image/webp;base64,${btoa(bin)}`;
  }
  return canvas.toDataURL("image/webp", quality);
}
