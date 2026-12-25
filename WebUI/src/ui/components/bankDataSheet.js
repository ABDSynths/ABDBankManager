/**
 * MF.7 — Bank Data Sheet Panel
 * Expandible panel showing editable bank metadata and tag management.
 */

import { escHtml, TAG_SUGGESTIONS, renderBankDataSheet } from "./bankDataSheetView.js";

export { renderBankDataSheet };

export function initDataSheetHandlers(container, bank, updateFn) {
  const toggle = container.querySelector("#datasheet-toggle");
  const body = container.querySelector("#datasheet-body");
  if (toggle && body) {
    toggle.onclick = () => {
      body.classList.toggle("collapsed");
      toggle.querySelector(".datasheet-arrow").textContent = body.classList.contains("collapsed") ? "▶" : "▼";
    };
  }

  const textFields = [
    "ds-description",
    "ds-bankAuthor",
    "ds-source",
    "ds-license",
    "ds-firmwareCompat",
    "ds-knownIssues",
    "ds-bankNotes",
  ];
  for (const fieldId of textFields) {
    const el = container.querySelector(`#${fieldId}`);
    if (el) {
      el.onchange = () => {
        const dbKey =
          fieldId === "ds-bankAuthor"
            ? "bankAuthor"
            : fieldId === "ds-bankNotes"
              ? "bankNotes"
              : fieldId.replace("ds-", "");
        updateFn({ [dbKey]: el.value });
      };
    }
  }

  const addTagBtn = container.querySelector("#ds-add-tag");
  const tagInput = container.querySelector("#ds-new-tag");
  if (addTagBtn && tagInput) {
    const doAddTag = () => {
      const tag = tagInput.value.trim().toLowerCase();
      if (!tag) return;
      const currentTags = bank.tags || [];
      if (currentTags.includes(tag)) {
        tagInput.value = "";
        return;
      }
      const newTags = [...currentTags, tag];
      bank.tags = newTags;
      updateFn({ tags: newTags });
      tagInput.value = "";
      refreshTagSuggestions(container, bank);
      refreshTagList(container, bank);
    };
    addTagBtn.onclick = doAddTag;
    tagInput.onkeydown = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        doAddTag();
      }
    };
  }

  container.querySelectorAll(".bank-tag-suggestion").forEach((btn) => {
    btn.onclick = () => {
      const tag = btn.dataset.tag;
      const currentTags = bank.tags || [];
      if (currentTags.includes(tag)) return;
      const newTags = [...currentTags, tag];
      bank.tags = newTags;
      updateFn({ tags: newTags });
      refreshTagSuggestions(container, bank);
      refreshTagList(container, bank);
    };
  });

  container.querySelectorAll(".bank-tag-remove").forEach((btn) => {
    btn.onclick = () => {
      const tag = btn.dataset.tag;
      const newTags = (bank.tags || []).filter((t) => t !== tag);
      bank.tags = newTags;
      updateFn({ tags: newTags });
      refreshTagSuggestions(container, bank);
      refreshTagList(container, bank);
    };
  });
}

function refreshTagList(container, bank) {
  const tagContainer = container.querySelector("#bank-tags");
  if (!tagContainer) return;
  const tags = bank.tags || [];
  tagContainer.innerHTML =
    tags.length > 0
      ? tags
          .map(
            (t) =>
              `<span class="bank-tag">${escHtml(t)} <button class="bank-tag-remove" data-tag="${escHtml(t)}">×</button></span>`,
          )
          .join("")
      : '<span class="bank-tags-empty">No tags</span>';
  tagContainer.querySelectorAll(".bank-tag-remove").forEach((btn) => {
    btn.onclick = () => {
      const newTags = (bank.tags || []).filter((t) => t !== btn.dataset.tag);
      bank.tags = newTags;
      container.dispatchEvent(new CustomEvent("tags-changed", { detail: { tags: newTags } }));
      refreshTagList(container, bank);
      refreshTagSuggestions(container, bank);
    };
  });
}

function refreshTagSuggestions(container, bank) {
  const sugContainer = container.querySelector("#bank-tag-suggestions");
  if (!sugContainer) return;
  const currentTags = bank.tags || [];
  const remaining = TAG_SUGGESTIONS.filter((t) => !currentTags.includes(t)).slice(0, 12);
  sugContainer.innerHTML = remaining
    .map((t) => `<button class="bank-tag-suggestion" data-tag="${t}">${t}</button>`)
    .join("");
  sugContainer.querySelectorAll(".bank-tag-suggestion").forEach((btn) => {
    btn.onclick = () => {
      const tag = btn.dataset.tag;
      if (currentTags.includes(tag)) return;
      const newTags = [...currentTags, tag];
      bank.tags = newTags;
      container.dispatchEvent(new CustomEvent("tags-changed", { detail: { tags: newTags } }));
      refreshTagSuggestions(container, bank);
      refreshTagList(container, bank);
    };
  });
}
