/**
 * Logo and thumbnail URL resolvers for registered models and manufacturers.
 */

import { MODEL_CONTRACTS } from "../contracts/modelContracts.js";

const contractMap = new Map(MODEL_CONTRACTS.map((c) => [c.modelId, c]));

/**
 * Get logo URL for a model.
 * @param {string} modelId
 * @returns {string|null} URL path or null if no icon
 */
export function getModelIcon(modelId) {
  const icon = contractMap.get(modelId)?.icon;
  return icon ? `/images/logos/${icon}` : null;
}

/**
 * Get product thumbnail URL for a model.
 * @param {string} modelId
 * @returns {string} URL path (thumbnail or placeholder)
 */
export function getModelThumbnail(modelId) {
  const contract = contractMap.get(modelId);
  if (!contract) return "/images/models/thumbs/placeholder-synth.svg";

  if (contract.thumbnail) {
    return `/images/thumbs/${contract.thumbnail}`;
  }
  if (contract.modelImage) {
    const fileName = contract.modelImage.split("/").pop();
    return `/images/thumbs/${fileName}`;
  }
  return "/images/models/thumbs/placeholder-synth.svg";
}

/**
 * Get manufacturer logo URL (theme-aware).
 * @param {string} manufacturer
 * @param {boolean} [isDarkTheme]
 * @returns {string} URL path (logo or placeholder)
 */
export function getManufacturerLogo(manufacturer, isDarkTheme) {
  const slug = (manufacturer || "").toLowerCase().replace(/\s+/g, "-");
  if (typeof isDarkTheme !== "boolean") {
    isDarkTheme = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  if (isDarkTheme && slug !== "roland") {
    return `/images/logos/${slug}-logo-white.svg`;
  }
  return `/images/logos/${slug}-logo.svg`;
}

/**
 * Get bank image URL with fallback.
 * @param {object} bank
 * @returns {string} URL path
 */
export function getBankImage(bank) {
  if (bank?.imageUrl) return bank.imageUrl;
  return getModelThumbnail(bank?.modelId);
}
