#!/usr/bin/env python3
"""Translate Spanish UI strings in app.js to English."""
import sys

filepath = 'WebUI/src/app.js'

with open(filepath, 'r', encoding='utf-8-sig') as f:
    c = f.read()

# Ordered replacements: longest/most-specific first to avoid partial matches
replacements = [
    # Backup reminder
    ('Tienes <strong>${stats.patchCount} patches</strong> sin backup reciente', 'You have <strong>${stats.patchCount} patches</strong> without a recent backup'),
    ('Exportar librer\xeda', 'Export Library'),
    ('Ocultar 24h', 'Dismiss 24h'),

    # Toast messages
    ("Importado: ${total} patches", "Imported: ${total} patches"),
    ('Banco preparado para bundle:', 'Bank prepared for bundle:'),
    ('No se pudo preparar el banco para bundle', 'Could not prepare bank for bundle'),
    ('Conectado directamente a la memoria y motor DSP del sintetizador', 'Connected directly to synthesizer memory and DSP engine'),
    ('Navegando a resultado', 'Navigating to result'),
    ('Comparaci\xf3n exportada como CSV', 'Comparison exported as CSV'),
    ('Patch eliminado', 'Patch deleted'),
    ('Nada que deshacer', 'Nothing to undo'),
    ('Nada que rehacer', 'Nothing to redo'),
    ('Conectado directamente al motor del plugin. No requiere puertos MIDI externos.', 'Connected directly to the plugin engine. No external MIDI ports required.'),
    ('No hay hardware MIDI conectado para realizar el Fetch', 'No MIDI hardware connected for fetch'),
    ('Contrato no encontrado', 'Contract not found'),
    ('Capturando banco desde la memoria del sintetizador...', 'Capturing bank from synthesizer memory...'),
    ('Conecta primero un hardware MIDI', 'Connect a MIDI device first'),
    ('Selecciona un banco', 'Select a bank'),
    ('Selecciona un patch', 'Select a patch'),
    ('Banco renombrado', 'Bank renamed'),
    ('Solo los bancos de usuario pueden cambiar de imagen', 'Only user banks can change image'),
    ('Imagen del banco actualizada', 'Bank image updated'),
    ('Modo administrador no disponible', 'Admin mode not available'),
    ('Metadatos de distribuci\xf3n guardados', 'Distribution metadata saved'),
    ('Sin especificaciones para este modelo', 'No specs available for this model'),
    ('Estad\xedsticas exportadas', 'Statistics exported'),
    ('Formato no soportado. Usa .syx, .sysex o .abdlibrary', 'Unsupported format. Use .syx, .sysex or .abdlibrary'),
    ("Banco \\\"${bank.name}\\\" sincronizado", "Bank \\\"${bank.name}\\\" synchronized"),
    ("Patch \\\"${patch.name}\\\" enviado", "Patch \\\"${patch.name}\\\" sent"),
    ("Banco enviado a ${targetName}", "Bank sent to ${targetName}"),
    ('Banco vac\xedo', 'Empty bank'),
    ("${displayName} connected${input ? '' : ' (solo env\xedo)'}", "${displayName} connected${input ? '' : ' (output only)'}"),
    ('No se encontr\xf3 una salida MIDI', 'No MIDI output found'),

    # Navigation
    ("${modelCount} modelo${modelCount > 1 ? 's' : ''}", "${modelCount} model${modelCount > 1 ? 's' : ''}"),
    ('Fabricantes', 'Manufacturers'),
    ('Vista en cascada', 'Cascade View'),
    ('Todos los modelos', 'All models'),
    ('Estado JUCE: ${state.banks.length} bancos', 'JUCE state: ${state.banks.length} banks'),

    # Search
    ('Sin resultados para', 'No results for'),
    ("${total} resultado${total !== 1 ? 's' : ''}", "${total} result${total !== 1 ? 's' : ''}"),

    # Tabs
    ("label: `Todos (${total})`", "label: `All (${total})`"),
    ("label: `Modelos (${counts.models})`", "label: `Models (${counts.models})`"),
    ("label: `Bancos (${counts.banks})`", "label: `Banks (${counts.banks})`"),

    # Comparison
    ('Intercambiar', 'Swap'),
    ('Copiar B \u2192 A', 'Copy B \u2192 A'),
    ('Par\xe1metros copiados de', 'Parameters copied from'),
    ('Par\xe1metro</th>', 'Parameter</th>'),
    ('Comparaci\xf3n:', 'Comparison:'),
    ('Limpiar selecci\xf3n', 'Clear selection'),
    ("Comparar ${compareIds.size} patches", "Compare ${compareIds.size} patches"),

    # Buttons
    ('Enviar banco', 'Send bank'),
    ('Importar .syx', 'Import .syx'),
    ('Exportar .syx', 'Export .syx'),
    ('Renombrar', 'Rename'),
    ('Imagen personalizada', 'Custom image'),
    ('Ficha t\xe9cnica del hardware', 'Hardware spec sheet'),
    ('Importar CSV', 'Import CSV'),
    ('Cambiar imagen', 'Change image'),
    ('Capturar del Sintetizador', 'Capture from Synthesizer'),
    ('Fetch del hardware', 'Fetch from hardware'),
    ('+ Nuevo Banco', '+ New Bank'),
    ('Seleccionar para comparar', 'Select to compare'),

    # Card/meta
    ("${contract.bankCapacity} patches \xb7 ${contract.banksCount} banco${contract.banksCount > 1 ? 's' : ''}", "${contract.bankCapacity} patches \xb7 ${contract.banksCount} bank${contract.banksCount > 1 ? 's' : ''}"),
    ('Bancos cargados:', 'Banks loaded:'),
    ('Este banco no contiene patches todav\xeda.', 'This bank contains no patches yet.'),
    ('Compatible con:', 'Compatible with:'),
    ('Contrato no encontrado</p>', 'Contract not found</p>'),
    ('Banco no encontrado</p>', 'Bank not found</p>'),

    # Factory/User
    ("${icons.lock} F\xe1brica", "${icons.lock} Factory"),
    ("${icons.user} Usuario", "${icons.user} User"),

    # Bank header
    ('${icons.camera} Cambiar imagen', '${icons.camera} Change image'),

    # Backup reminder
    ('Hace ${Math.floor(daysSince)} d\xedas', '${Math.floor(daysSince)} days ago'),
    ('Nunca', 'Never'),

    # MIDI connection modal
    ('Varios dispositivos detectados', 'Multiple devices detected'),
    ('Selecciona cu\xe1l conectar', 'Select which one to connect'),
    ('Conexi\xf3n MIDI', 'MIDI Connection'),
    ('Selecciona los puertos', 'Select the ports'),
    ('Salida MIDI', 'MIDI Output'),
    ('Entrada MIDI', 'MIDI Input'),
    ('\u2014 No conectar entrada \u2014', '\u2014 No input connection \u2014'),
    ('Detectar modelo', 'Detect model'),
    ('Sin nombre', 'Untitled'),

    # Factory admin
    ('Distribuci\xf3n de contenido', 'Content Distribution'),
    ('Estas opciones solo est\xe1n disponibles con', 'These options are only available with'),
    ('junto al Standalone.', 'alongside the Standalone.'),
    ('Marcar como banco de f\xe1brica (inmutable)', 'Mark as factory bank (immutable)'),
    ('Incluir en el bundle compilado', 'Include in compiled bundle'),
    ('Procedencia', 'Source'),
    ('Licencia / permiso de redistribuci\xf3n', 'License / redistribution permission'),
    ('Enviar al staging', 'Send to staging'),

    # Stats
    ('Estad\xedsticas', 'Statistics'),
    ('Favoritos', 'Favorites'),
    ('Datos totales', 'Total data'),
    ('Nombre medio', 'Avg. name length'),
    ('Categor\xedas', 'Categories'),
    ('Sin categor\xedas definidas', 'No categories defined'),
    ('Problemas de nombre', 'Name issues'),
    ('Sin categor\xeda', 'No category'),
    ('sin categor\xeda', 'without category'),
    ('sin nombre', 'unnamed'),
    ('gen\xe9ricos', 'generic'),
    ('Exportar JSON', 'Export JSON'),
    ('Par\xe1metros m\xe1s variables', 'Most variable parameters'),
    ('Par\xe1metros interpretados', 'Interpreted parameters'),
    ('Rango</th>', 'Range</th>'),
    ('Promedio</th>', 'Average</th>'),
    ('Valores \xfanicos</th>', 'Unique values</th>'),

    # Patch detail labels
    ("Categor\xeda</span>", "Category</span>"),
    ("Autor</span>", "Author</span>"),
    ("Notas</span>", "Notes</span>"),
    ('Favorito</button>', 'Favorite</button>'),
    ('Borrar</button>', 'Delete</button>'),
    ('Descripci\xf3n</th>', 'Description</th>'),
    ('Valor</th>', 'Value</th>'),
    ('Par\xe1metros</button>', 'Parameters</button>'),

    # Hardware specs
    ('Ficha T\xe9cnica', 'Spec Sheet'),
    ('Informaci\xf3n b\xe1sica', 'Basic information'),
    ('Teclado y display', 'Keyboard and display'),
    ('Caracter\xedsticas', 'Features'),
    ('F\xedsico', 'Physical'),
    ('Enlaces', 'Links'),
    ('Fabricante', 'Manufacturer'),
    ('Modelo', 'Model'),
    ('A\xf1o', 'Year'),
    ('S\xedntesis', 'Synthesis'),
    ('Polifon\xeda', 'Polyphony'),
    ('Osciladores', 'Oscillators'),
    ('Efectos', 'Effects'),
    ('Arpegiador', 'Arpeggiator'),
    ('Secuenciador', 'Sequencer'),
    ('Alimentaci\xf3n', 'Power supply'),
    ('Teclado', 'Keyboard'),

    # Keyboard shortcuts
    ('Atajos de teclado', 'Keyboard shortcuts'),
    ('Importar archivo', 'Import file'),
    ('Exportar banco', 'Export bank'),
    ('Conectar MIDI', 'Connect MIDI'),
    ('Buscar', 'Search'),
    ('Deshacer', 'Undo'),
    ('Rehacer', 'Redo'),
    ('Navegar patches', 'Navigate patches'),
    ('Seleccionar patch', 'Select patch'),
    ('Eliminar patch', 'Delete patch'),
    ('Mostrar esta ayuda', 'Show this help'),

    # Import/export
    ('Exportado:', 'Exported:'),
    ('Librer\xeda exportada', 'Library exported'),
    ('No hay bancos para exportar', 'No banks to export'),
    ('Exportados ${rows.length} nombres', 'Exported ${rows.length} names'),
    ('nombres actualizados', 'names updated'),
    ("Pegado: ${total} patches desde portapapeles", "Pasted: ${total} patches from clipboard"),
    ('Pegado:', 'Pasted:'),
    ('portapapeles', 'clipboard'),
    ('Importando', 'Importing'),
    ('patches importados', 'patches imported'),
    ('Listo', 'Ready'),
    ('Soltar archivo aqu\xed', 'Drop file here'),
    (': ${total} patches importados', ': ${total} patches imported'),

    # Bank operations
    ("Nuevo Banco (${escHtml(contract.displayName)})", "New Bank (${escHtml(contract.displayName)})"),
    ('Nuevo Banco</h3>', 'New Bank</h3>'),
    ('Nuevo Banco</button>', 'New Bank</button>'),
    ('Renombrar Banco', 'Rename Bank'),
    ('Eliminar Banco</h3>', 'Delete Bank</h3>'),
    ("Eliminar \\\"${escHtml(bank.name)}\\\" y todos sus patches?", "Delete \\\"${escHtml(bank.name)}\\\" and all its patches?"),
    ('Banco eliminado', 'Bank deleted'),
    ('Bancos de f\xe1brica no se renombran', 'Factory banks cannot be renamed'),
    ('No se pueden eliminar bancos de f\xe1brica', 'Factory banks cannot be deleted'),
    ('Banco de F\xe1brica Protegido', 'Protected Factory Bank'),
    ('Deseas crear un nuevo banco de usuario para guardar los patches capturados?', 'Would you like to create a new user bank to store the captured patches?'),
    ('Crear Banco de Usuario', 'Create User Bank'),
    ('Confirmar Captura de Memoria', 'Confirm Memory Capture'),
    ('Deseas sobreescrebirlo o crear un nuevo banco?', 'Would you like to overwrite or create a new bank?'),
    ('Crear Nuevo Banco', 'Create New Bank'),
    ('Sobreescrebir', 'Overwrite'),
    ('Eliminar Patch</h3>', 'Delete Patch</h3>'),
    ('Eliminar este patch?', 'Delete this patch?'),
    ("Crear banco \\\"", "Create bank \\\""),
    ("Renombrar banco \\\"", "Rename bank \\\""),
    ("Eliminar banco \\\"", "Delete bank \\\""),
    ("Eliminar patch \\\"", "Delete patch \\\""),

    # Factory admin dialog
    ('Estas opciones solo est\xe1n disponibles', 'These options are only available'),

    # Accept/Cancel/Save/Close
    ('Aceptar</button>', 'OK</button>'),
    ('Cancelar</button>', 'Cancel</button>'),
    ('Guardar</button>', 'Save</button>'),
    ('Cerrar</button>', 'Close</button>'),

    # Status bar
    ("Conectar MIDI", "Connect MIDI"),

    # Modals
    ("Modelo</span>", "Model</span>"),
]

count = 0
for old, new in replacements:
    if old in c:
        c = c.replace(old, new)
        count += 1

with open(filepath, 'w', encoding='utf-8-sig') as f:
    f.write(c)

print(f'Applied {count} replacements')
