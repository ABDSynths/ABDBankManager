#!/usr/bin/env python3
"""Second pass: translate remaining Spanish UI strings in app.js to English."""
import sys

filepath = 'WebUI/src/app.js'

with open(filepath, 'r', encoding='utf-8-sig') as f:
    c = f.read()

replacements = [
    # Remaining line 274
    ('Sin resultados', 'No results'),
    # Remaining line 361
    ("bank?.name || 'Banco'", "bank?.name || 'Bank'"),
    # Remaining line 855
    ("${icons.trash} Eliminar</button>", "${icons.trash} Delete</button>"),
    # Remaining patch labels
    ('patch-info-label\">Nombre</span>', 'patch-info-label\">Name</span>'),
    ('Conectar</button>', 'Connect</button>'),
    ('placeholder=\"Mi Banco\"', 'placeholder=\"My Bank\"'),
    ('Crear</button>', 'Create</button>'),
    ("'Nuevo Banco'", "'New Bank'"),
    ("Crear banco", "Create bank"),
    ("Banco \"${name}\" creado", "Bank \"${name}\" created"),
    ('Rename Banco</h3>', 'Rename Bank</h3>'),
    ("Eliminar \\\"${escHtml(bank.name)}\\\" y todos sus patches?", "Delete \\\"${escHtml(bank.name)}\\\" and all its patches?"),
    ("Eliminar</button>", "Delete</button>"),
    ("Eliminar banco", "Delete bank"),
    ("section('Notas'", "section('Notes'"),
    ("Guardar</span>", "Save</span>"),
    ("Cerrar modal / Deseleccionar</span>", "Close modal / Deselect</span>"),
    # Remaining inline modals
    ("Eliminar patch", "Delete patch"),
    # Hardware specs section title
    ("section('Enlaces'", "section('Links'"),
    ("section('F\u00edsico'", "section('Physical'"),
    ("section('Notas'", "section('Notes'"),
    ("section('Conexiones'", "section('Connections'"),
    ("section('Caracter\u00edsticas'", "section('Features'"),
    ("section('Teclado y display'", "section('Keyboard and display'"),
    ("section('Informaci\u00f3n b\u00e1sica'", "section('Basic information'"),
    # Remaining showFactoryAdmin
    ("Metadatos de distribuci\u00f3n guardados", "Distribution metadata saved"),
    # line 1543
    ("y todos sus patches?", "and all its patches?"),
    # Import labels
    ("${file.name}: ${total} patches importados", "${file.name}: ${total} patches imported"),
    # Librera exportada
    ("Librer\u00eda exportada:", "Library exported:"),
    # remaining "bancos" in export toast
    ("bancos)", "banks)"),
    # Exportados ${rows.length} nombres
    ("nombres", "names"),
    # Pantalla rename "Renombrar"
    ("Renombrar Banco</h3>", "Rename Bank</h3>"),
    # Crear banco "Crear banco"
    ("Crear banco", "Create bank"),
    # "Captura" in modal names
    ("(Captura)", "(Capture)"),
    # remaining "Conectar"
    ("Conectar</button>", "Connect</button>"),
    # Modelo in manual selector
    ("Modelo</span>", "Model</span>"),
    # Modelos compatibles
    ("Modelos compatibles", "Compatible models"),
    # MIDI canal por defecto
    ("MIDI canal por defecto", "Default MIDI channel"),
    # Delay entre mensajes
    ("Delay entre mensajes", "Inter-message delay"),
    # Notas in hardware spec section
    ("section('Notas'", "section('Notes'"),
    # "Detectado:" success
    ("Detectado:", "Detected:"),
    # "No reconocido. Selecciona uno:"
    ("No reconocido. Selecciona uno:", "Not recognized. Select one:"),
    # remaining "Cancelar"
    ("Cancelar</button>", "Cancel</button>"),
    # Save/Cancel/OK in admin
    ("admin-cancel\">Cancelar</button>", "admin-cancel\">Cancel</button>"),
    ("admin-save\">Guardar</button>", "admin-save\">Save</button>"),
    # Banco renombrado toast - already translated, but check label
    ("Renombrar banco", "Rename bank"),
    # Bancos de fabrica toast
    ("Factory banks cannot be renamed", "Factory banks cannot be renamed"),
    ("Factory banks cannot be deleted", "Factory banks cannot be deleted"),
    # Protected factory bank modal
    ("Protected Factory Bank</h3>", "Protected Factory Bank</h3>"),
    # spec fields
    ("field('Fabricante'", "field('Manufacturer'"),
    ("field('Modelo'", "field('Model'"),
    ("field('A\u00f1o'", "field('Year'"),
    ("field('Tipo'", "field('Type'"),
    ("field('S\u00edntesis'", "field('Synthesis'"),
    ("field('Polifon\u00eda'", "field('Polyphony'"),
    ("field('Osciladores'", "field('Oscillators'"),
    ("field('Programas'", "field('Programs'"),
    ("field('Teclado'", "field('Keyboard'"),
    ("field('Display'", "field('Display'"),
    ("field('MIDI'", "field('MIDI'"),
    ("field('Audio'", "field('Audio'"),
    ("field('Efectos'", "field('Effects'"),
    ("field('Arpegiador'", "field('Arpeggiator'"),
    ("field('Secuenciador'", "field('Sequencer'"),
    ("field('Mod Matrix'", "field('Mod Matrix'"),
    ("field('Dimensiones'", "field('Dimensions'"),
    ("field('Peso'", "field('Weight'"),
    ("field('Alimentaci\u00f3n'", "field('Power supply'"),
    ("field('Firmware'", "field('Firmware'"),
    ("Conexiones</span>", "Connections</span>"),
    # voces
    (" voces", " voices"),
    # patches/banco
    ("patches/banco", "patches/bank"),
    # "por banco"
    ("por banco", "per bank"),
    # Tama\u00f1o patch
    ("Tama\u00f1o patch", "Patch size"),
    # Capacidad banco
    ("Capacidad banco", "Bank capacity"),
    # Modelo
    ("Buscar modelo", "Search model"),
    ("Filtrar por nombre...", "Filter by name..."),
    # Auto-config
    ("Auto-configuraci\u00f3n para", "Auto-configuration for"),
    # Capacidad banco in modelSelector
    ("label>Capacidad banco</label>", "label>Bank capacity</label>"),
    ("label>Tama\u00f1o patch</label>", "label>Patch size</label>"),
    ("label>MIDI canal por defecto</label>", "label>Default MIDI channel</label>"),
    ("label>Delay entre mensajes</label>", "label>Inter-message delay</label>"),
    ("label>Timeout dump</label>", "label>Dump timeout</label>"),
    ("label>Categor\u00edas</label>", "label>Categories</label>"),
    ("label>Modelos compatibles</label>", "label>Compatible models</label>"),
    ("label>Fabricante</label>", "label>Manufacturer</label>"),
]

count = 0
for old, new in replacements:
    if old in c:
        c = c.replace(old, new)
        count += 1

with open(filepath, 'w', encoding='utf-8-sig') as f:
    f.write(c)

print(f'Applied {count} replacements (pass 2)')
