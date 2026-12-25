/**
 * ABD Bank Manager — MF.15 Hex Editor Component
 * Inline editable hexdump for patch rawData.
 */

import { isMidiValid, toHex, buildHexToolbar, buildHexTable } from "./hexEditorDom.js";

/**
 * Create a hex editor DOM element for a patch's rawData.
 */
export function createHexEditor(originalData, options = {}) {
  const { bytesPerLine = 16, readOnly = false, onChange } = options;
  const data = new Uint8Array(originalData);
  const original = new Uint8Array(originalData);
  const modified = new Set();
  const container = document.createElement("div");
  container.className = "hex-editor";

  let selectedByte = -1;

  function render() {
    container.innerHTML = "";
    container.appendChild(
      buildHexToolbar({
        dataLength: data.length,
        modifiedCount: modified.size,
        readOnly,
        onRevert: revert,
        onCopy: copyHex,
        onPaste: pasteHex,
        onSelectAll: selectAllBytes,
      }),
    );
    container.appendChild(
      buildHexTable({
        data,
        bytesPerLine,
        modified,
        selectedByte,
        readOnly,
        onFocus: onByteFocus,
        onBlur: onByteBlur,
        onKeydown: onByteKeydown,
      }),
    );
  }

  function onByteFocus(idx, cell) {
    selectedByte = idx;
    const range = document.createRange();
    range.selectNodeContents(cell);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  }

  function onByteBlur(idx, cell) {
    const val = parseInt(cell.textContent.trim(), 16);
    if (isNaN(val) || val < 0 || val > 255) {
      cell.textContent = toHex(data[idx]);
      cell.classList.remove("invalid");
      return;
    }
    if (val !== data[idx]) {
      data[idx] = val;
      modified.add(idx);
      cell.textContent = toHex(val);
      cell.classList.toggle("invalid", !isMidiValid(val));
      cell.classList.add("modified");
      if (onChange) onChange(new Uint8Array(data));
      updateInfo();
    }
  }

  function focusOffset(offset) {
    const cell = container.querySelector(`[data-offset="${offset}"]`);
    if (cell) cell.focus();
  }

  function onByteKeydown(e, idx, cell) {
    if (e.key === "Tab") {
      e.preventDefault();
      const nextIdx = e.shiftKey ? idx - 1 : idx + 1;
      if (nextIdx >= 0 && nextIdx < data.length) focusOffset(nextIdx);
    } else if (e.key === "Enter") {
      e.preventDefault();
      cell.blur();
    } else if (e.key === "ArrowRight" && idx + 1 < data.length) {
      e.preventDefault();
      focusOffset(idx + 1);
    } else if (e.key === "ArrowLeft" && idx - 1 >= 0) {
      e.preventDefault();
      focusOffset(idx - 1);
    } else if (e.key === "ArrowDown" && idx + bytesPerLine < data.length) {
      e.preventDefault();
      focusOffset(idx + bytesPerLine);
    } else if (e.key === "ArrowUp" && idx - bytesPerLine >= 0) {
      e.preventDefault();
      focusOffset(idx - bytesPerLine);
    }
  }

  function updateInfo() {
    const info = container.querySelector(".hex-editor-info");
    if (info) info.textContent = `${data.length} bytes · ${modified.size} modified`;
    const revertBtn = container.querySelector(".hex-editor-toolbar .btn");
    if (revertBtn && revertBtn.textContent.includes("Revertir")) {
      revertBtn.disabled = modified.size === 0;
    }
  }

  function copyHex() {
    const hexStr = Array.from(data)
      .map((b) => toHex(b))
      .join(" ");
    navigator.clipboard.writeText(hexStr).then(
      () => {},
      () => {},
    );
  }

  async function pasteHex() {
    try {
      const text = await navigator.clipboard.readText();
      const cleaned = text.replace(/[^0-9a-fA-F]/g, "");
      if (cleaned.length < 2) return;
      const bytes = [];
      for (let i = 0; i < cleaned.length - 1; i += 2) {
        bytes.push(parseInt(cleaned.substring(i, i + 2), 16));
      }
      const startIdx = selectedByte >= 0 ? selectedByte : 0;
      for (let i = 0; i < bytes.length && startIdx + i < data.length; i++) {
        const idx = startIdx + i;
        data[idx] = bytes[i] & 0x7f;
        modified.add(idx);
      }
      render();
      if (onChange) onChange(new Uint8Array(data));
    } catch {
      // Clipboard not available
    }
  }

  function selectAllBytes() {
    const range = document.createRange();
    const bytesEl = container.querySelector(".hex-editor-bytes");
    if (bytesEl) {
      range.selectNodeContents(bytesEl);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    }
  }

  function revert() {
    data.set(original);
    modified.clear();
    selectedByte = -1;
    render();
    if (onChange) onChange(new Uint8Array(data));
  }

  render();

  return {
    element: container,
    getData: () => new Uint8Array(data),
    paste: pasteHex,
    revert,
    hasChanges: () => modified.size > 0,
  };
}
