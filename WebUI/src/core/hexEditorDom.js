/**
 * DOM builders for the MF.15 Hex Editor component.
 */

import icons from "../ui/icons.js";

export function isMidiValid(val) {
  return val >= 0 && val <= 127;
}

export function toHex(b) {
  return b.toString(16).toUpperCase().padStart(2, "0");
}

export function buildHexToolbar({ dataLength, modifiedCount, readOnly, onRevert, onCopy, onPaste, onSelectAll }) {
  const toolbar = document.createElement("div");
  toolbar.className = "hex-editor-toolbar";

  const byteCount = document.createElement("span");
  byteCount.className = "hex-editor-info";
  byteCount.textContent = `${dataLength} bytes · ${modifiedCount} modified`;
  toolbar.appendChild(byteCount);

  if (!readOnly) {
    const revertBtn = document.createElement("button");
    revertBtn.className = "btn btn-sm";
    revertBtn.textContent = "↩ Revertir";
    revertBtn.disabled = modifiedCount === 0;
    revertBtn.onclick = onRevert;
    toolbar.appendChild(revertBtn);
  }

  const copyBtn = document.createElement("button");
  copyBtn.className = "btn btn-sm";
  copyBtn.innerHTML = `${icons.clipboard} Copiar hex`;
  copyBtn.onclick = onCopy;
  toolbar.appendChild(copyBtn);

  if (!readOnly) {
    const pasteBtn = document.createElement("button");
    pasteBtn.className = "btn btn-sm";
    pasteBtn.innerHTML = `${icons.clipboard} Pegar hex`;
    pasteBtn.onclick = onPaste;
    toolbar.appendChild(pasteBtn);

    const selectAllBtn = document.createElement("button");
    selectAllBtn.className = "btn btn-sm";
    selectAllBtn.textContent = "Select all";
    selectAllBtn.onclick = onSelectAll;
    toolbar.appendChild(selectAllBtn);
  }

  return toolbar;
}

export function buildHexTable({ data, bytesPerLine, modified, selectedByte, readOnly, onFocus, onBlur, onKeydown }) {
  const table = document.createElement("div");
  table.className = "hex-editor-table";

  for (let rowStart = 0; rowStart < data.length; rowStart += bytesPerLine) {
    const row = document.createElement("div");
    row.className = "hex-editor-row";

    const offset = document.createElement("span");
    offset.className = "hex-editor-offset";
    offset.textContent = rowStart.toString(16).toUpperCase().padStart(8, "0");
    row.appendChild(offset);

    const sep1 = document.createElement("span");
    sep1.className = "hex-editor-sep";
    sep1.textContent = "│";
    row.appendChild(sep1);

    const hexGroup = document.createElement("span");
    hexGroup.className = "hex-editor-bytes";

    for (let i = 0; i < bytesPerLine; i++) {
      const idx = rowStart + i;
      if (idx >= data.length) break;

      const cell = document.createElement("span");
      cell.className = "hex-editor-byte";
      cell.textContent = toHex(data[idx]);
      cell.dataset.offset = idx;
      if (modified.has(idx)) cell.classList.add("modified");
      if (idx === selectedByte) cell.classList.add("selected");
      if (!isMidiValid(data[idx])) cell.classList.add("invalid");

      if (!readOnly) {
        cell.contentEditable = "true";
        cell.spellcheck = false;
        cell.addEventListener("focus", () => onFocus(idx, cell));
        cell.addEventListener("blur", () => onBlur(idx, cell));
        cell.addEventListener("keydown", (e) => onKeydown(e, idx, cell));
      }
      hexGroup.appendChild(cell);

      if (i < bytesPerLine - 1 && idx < data.length - 1) {
        const spacer = document.createElement("span");
        spacer.className = (i + 1) % 8 === 0 ? "hex-editor-spacer-wide" : "hex-editor-spacer";
        spacer.textContent = " ";
        hexGroup.appendChild(spacer);
      }
    }
    row.appendChild(hexGroup);

    const sep2 = document.createElement("span");
    sep2.className = "hex-editor-sep";
    sep2.textContent = "│";
    row.appendChild(sep2);

    const asciiGroup = document.createElement("span");
    asciiGroup.className = "hex-editor-ascii";
    for (let i = 0; i < bytesPerLine; i++) {
      const idx = rowStart + i;
      if (idx >= data.length) break;
      const b = data[idx];
      asciiGroup.textContent += b >= 0x20 && b <= 0x7e ? String.fromCharCode(b) : ".";
    }
    row.appendChild(asciiGroup);
    table.appendChild(row);
  }

  return table;
}
