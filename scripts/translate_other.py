#!/usr/bin/env python3
"""Translate remaining Spanish strings in other WebUI source files to English."""

files_and_replacements = {
    'WebUI/src/app.js': [
        ("conectado${input ? '' : ' (solo env\xedo)}", "connected${input ? '' : ' (output only)}"),
        ("solo env\xedo", "output only"),
    ],
    'WebUI/src/core/searchEngine.js': [
        ("F\xe1brica", "Factory"),
        ("Usuario", "User"),
    ],
    'WebUI/src/core/pro800Midi.js': [
        ("Web MIDI no est\xe1 disponible en este navegador", "Web MIDI is not available in this browser"),
        ("Se requiere una salida MIDI", "A MIDI output is required"),
        ("Contrato no encontrado: ", "Contract not found: "),
        ("Ya hay una petici\xf3n en curso para ", "A request is already pending for "),
        ("\xd3peraci\xf3n cancelada", "Operation cancelled"),
        ("Timeout esperando slot ", "Timeout waiting for slot "),
        ("El contrato ", "The contract "),
        (" no permite exportaci\xf3n SysEx", " does not allow SysEx export"),
        (" no permite env\xedo bulk", " does not allow bulk send"),
        ("Timeout esperando bulk dump de ", "Timeout waiting for bulk dump from "),
    ],
    'WebUI/src/core/importEngine.js': [
        ("'Sin nombre'", "'Untitled'"),
        ("Error leyendo .abdbank: ", "Error reading .abdbank: "),
        ("Error leyendo .abdlibrary: ", "Error reading .abdlibrary: "),
        ("Patch demasiado grande en \xedndice ", "Patch too large at index "),
        ("Error leyendo JSON: ", "Error reading JSON: "),
        ("Error leyendo SysEx: ", "Error reading SysEx: "),
    ],
    'WebUI/src/core/hexEditor.js': [
        (" modificados", " modified"),
        ("Seleccionar todo", "Select all"),
    ],
    'WebUI/src/core/fingerprint.js': [
        ("SHA-256 no disponible en este entorno", "SHA-256 not available in this environment"),
    ],
    'WebUI/src/core/exportEngine.js': [
        ("Error exportando librer\xeda .abdlibrary: ", "Error exporting library .abdlibrary: "),
        ("Error exportando .abdbank: ", "Error exporting .abdbank: "),
        ("Error exportando JSON: ", "Error exporting JSON: "),
        ("No hay datos SysEx para exportar", "No SysEx data to export"),
        ("Error exportando SysEx: ", "Error exporting SysEx: "),
    ],
    'WebUI/src/core/bankImage.js': [
        ("Formato no soportado: ", "Unsupported format: "),
        (". Usa JPEG, PNG o WebP.", ". Use JPEG, PNG or WebP."),
        ("Archivo demasiado grande", "File too large"),
        ("M\xe1ximo 1MB", "Maximum 1MB"),
        ("Dimensiones no soportadas", "Unsupported dimensions"),
        ("M\xe1ximo", "Maximum"),
        ("No se pudo cargar la imagen", "Could not load image"),
        ("Error leyendo el archivo", "Error reading file"),
    ],
    'WebUI/src/components/BankManagerModal.js': [
        ("Cerrar (Esc)", "Close (Esc)"),
    ],
    'WebUI/src/store/backend.js': [
        ("solo disponible dentro de Tauri", "only available within Tauri"),
        ("id ya existe en '", "id already exists in '"),
        ("llamado antes de setDexieDb() en modo navegador", "called before setDexieDb() in browser mode"),
    ],
    'WebUI/src/ui/components/bankDataSheet.js': [
        ("Sin historial", "No history"),
        ("Ficha del banco", "Bank data sheet"),
        ("Nombre del autor", "Author name"),
        ("Sin etiquetas", "No tags"),
    ],
    'WebUI/src/core/searchPatches.js': [
        ("Sin dependencias externas, determinista, sin efectos secundarios.", "No external dependencies, deterministic, no side effects."),
    ],
}

total = 0
for filepath, reps in files_and_replacements.items():
    try:
        with open(filepath, 'r', encoding='utf-8-sig') as f:
            c = f.read()
    except FileNotFoundError:
        print(f'SKIP: {filepath} not found')
        continue

    count = 0
    for old, new in reps:
        if old in c:
            c = c.replace(old, new)
            count += 1

    with open(filepath, 'w', encoding='utf-8-sig') as f:
        f.write(c)

    print(f'{filepath}: {count}/{len(reps)} replacements')
    total += count

print(f'\nTotal: {total} replacements across {len(files_and_replacements)} files')
