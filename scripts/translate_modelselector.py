#!/usr/bin/env python3
"""Translate Spanish UI strings in modelSelector.js to English."""

filepath = 'WebUI/src/ui/components/modelSelector.js'

with open(filepath, 'r', encoding='utf-8-sig') as f:
    c = f.read()

replacements = [
    ('Buscar modelo', 'Search model'),
    ('Filtrar por nombre...', 'Filter by name...'),
    ("modelo${manufacturers[mfr].length > 1 ? 's' : ''}", "model${manufacturers[mfr].length > 1 ? 's' : ''}"),
    ('patches/banco', 'patches/bank'),
    ('Auto-configuraci\u00f3n para', 'Auto-configuration for'),
    ('label>Fabricante</label>', 'label>Manufacturer</label>'),
    ('label>Capacidad banco</label>', 'label>Bank capacity</label>'),
    ('por banco', 'per bank'),
    ('label>Tama\u00f1o patch</label>', 'label>Patch size</label>'),
    ('label>MIDI canal por defecto</label>', 'label>Default MIDI channel</label>'),
    ('label>Delay entre mensajes</label>', 'label>Inter-message delay</label>'),
    ('label>Timeout dump</label>', 'label>Dump timeout</label>'),
    ('label>Categor\u00edas</label>', 'label>Categories</label>'),
    ('label>Modelos compatibles</label>', 'label>Compatible models</label>'),
]

count = 0
for old, new in replacements:
    if old in c:
        c = c.replace(old, new)
        count += 1

with open(filepath, 'w', encoding='utf-8-sig') as f:
    f.write(c)

print(f'Applied {count} replacements to modelSelector.js')
