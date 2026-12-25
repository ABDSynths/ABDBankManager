# ABDBankManager (`v0.3.0`)

Gestor unificado de bancos y presets para la suite **ABDSynths**, construido bajo arquitectura **Zero-Iframe** (`ADR-011`) sobre el motor compartido `@abdsynths/bank-manager-workspace` y la UI común de `ABDShared/Components/BankManager/`.

> **Documentación relacionada:**
> - Guía de integración en sintetizadores: [`ABDShared/Docs/integration/BANK_MANAGER_INTEGRATION.md`](../ABDShared/Docs/integration/BANK_MANAGER_INTEGRATION.md)
> - Estado y fases de convergencia: [`ABDShared/Docs/status/PLAN_BANK_MANAGER_UNIFICADO.md`](../ABDShared/Docs/status/PLAN_BANK_MANAGER_UNIFICADO.md)
> - Relevos e hitos pendientes: [`HANDOFF.md`](./HANDOFF.md)

---

## 1. Arquitectura Actual (Zero-Iframe + C++20 Dry Host)

- **Standalone WebUI (`WebUI/index.html`):** arranca `WebUI/src/unifiedStandalone.js` (`< 200` líneas) conectando `UnifiedBankView` (`ABDShared`) con:
  - `SynthNavBar` multi-idioma (`ES` / `EN`), familias de tema `THEME_FAMILIES` (`Light` / `Dark`), `GlobalSettingsModal` y migrador asistido de workspace (`workspaceMigrationModal.js`).
  - `WebMidiService` + `WebMidiDiscovery` (`createHardwareMidiButton`) + transferencia bidireccional `hardwareMidiTransfer.js` (`Send` / `Fetch`) para detección e intercambio hardware con contratos inyectados.
  - UI clásica (`legacy.html`, `root.html`, `WebUI/src/app.js`) retirada definitivamente tras completar la paridad Zero-Iframe en Fase B6.
- **Motor Workspace (`packages/workspace/src/`):** lógica pura agnóstica de navegador y host nativo (escáner e índice cacheado v2, importadores/importers, deduplicación por contenido parseado, almacén CAS de originales y portadas, fusión de bancos, migración de workspace y descompresión ZIP incl. PKZIP Method 6 Implode).
- **UI Compartida (`ABDShared/Components/BankManager/`):** árbol adaptativo de 3 niveles, splitter colapsable/arrastrable con auto-ajuste (`sidebarSplitter.js`), galería de portadas existentes (`existingCoversGallery.js`), modales de creación/edición de Marca y Equipo (`brandModelModal.js`), especificaciones técnicas por contrato (`hardwareSpecsModal.js`), propiedades del banco (`bankPropertiesModal.js`), detalle, comparador `A vs B` (`presetCompareModal.js`), decodificador de parámetros por contrato (`contractParameterCodec.js` + `dx7VmemSchema.js` + `contractSysexUnpack.js`), inspector/editor Hex (`presetHexModal.js`, `presetDetailModal.js`), atajos `?` y pegado Hex `Ctrl+V` (`bankShortcuts.js`), herramientas de banco (`bankToolsModal.js`), transferencia MIDI hardware (`hardwareTransferModal.js`), backup/restauración CAS versionado (`workspaceBackupModal.js`) y menú de exportación (`bankExportMenu.js`).
- **Contratos Tipados y Declarativos (`ABDShared/Code/BankManager/Contracts/` + `ABDShared/Contracts/*.json`):** contratos asépticos por equipo con `bankCapacity`, `categories`, `transport`, `hardwareSpecs`, `sysexSpec` y `capabilities` (incluidos `abd_modular.json` / `abd-modular.ts` y `abd_mcx0x.json`).
- **Host Nativo C++20 (`dry/`):** `ABDBankManager_DryApp` basado en **CHOC** (`WebView`), **libremidi** y `BanksWorkspaceService` (sin JUCE), compilable y testeable con CMake/CTest en `build-dry/`.

---

## 2. Estructura del Workspace en Disco (`<BanksRoot>`)

No se depende de `IndexedDB` como fuente de verdad: si no hay carpeta de trabajo configurada, la app solicita seleccionar una antes de operar.

```text
<BanksRoot>/
├── _inbox/                          # Bandeja de entrada (ingesta recursiva incl. .zip Implode; se limpia al ingestar)
├── _originals/                      # CAS de binarios originales: <sourceHash><ext> (SHA-256 único)
├── _covers/                         # CAS de portadas deduplicadas: <coverHash>.<ext> (logos SVG, equipos WebP, romplers y bancos)
├── _meta/                           # Índices e historial de workspace (index.cache.json v2, etc.)
└── <Marca>/
    ├── brand.json                   # Metadatos y contrato base de marca (id, displayName, aliases, logo, origin)
    └── <Modelo>/
        ├── model.json               # Metadatos + atributos base de contrato (banksCount, bankCapacity, sysexHeader, hardwareSpecs, cover)
        ├── Banks/<Origen>/          # Bancos .abdbank v2 (Factory, User, Community, ...)
        ├── Presets/<Origen>/        # Dumps de 1 solo preset enrutados automáticamente (p. ej. singles.abdbank)
        └── Tapes/<Origen>/          # Capturas / volcados de cinta (ej. ABDJUNiO601)
```

### CAS `_originals/`, `_covers/` y Promoción de Contratos
- **Originales únicos (`originalsStore.js`):** todo archivo ingerido calcula su SHA-256 y se almacena una sola vez en `_originals/<sourceHash><ext>`. Los `.abdbank` guardados en disco usan formato ligero (`packaging: "workspace"`) referenciando `sources[]`, `contentHash`, `baseContentHash`, `revision` y `patchHash` por preset.
- **Exportación portable (`hydrateAbdbankPortable`):** al exportar `.abdbank`, los binarios de `_originals/` y la portada vinculada se re-empaquetan en el ZIP (`packaging: "portable"`), permitiendo compartir e reimportar sin perder los originales ni las portadas.
- **Portadas deduplicadas y espejo automático (`catalogAssetMirror.js` + `existingCoversGallery.js`):**
  - Las portadas de bancos, romplers y activos oficiales (SVG de marcas, WebP de equipos) se guardan por hash en `_covers/` y son reutilizables entre bancos desde la galería *Portadas existentes* (priorizando mismo equipo y luego fabricante).
  - Las portadas embebidas en paquetes `abd_structured_rompler` se espejan en `_covers/` sin reescribir ni alterar los `.zip` PCM originales.
- **Precedencia `brand.json` / `model.json` vs Contrato Oficial (`brandModelTemplate.js`):**
  - El usuario puede crear o editar marcas y equipos aunque no exista un contrato oficial previo (`origin: "custom"`, plantilla base con `banksCount`, `bankCapacity`, `sysexHeader` opcional y `hardwareSpecs`).
  - Si existe un contrato oficial en `ABDShared` o se añade más tarde (`promoteBrandModelMeta`), el sistema promociona a `origin: "contract"`: los campos estructurales/hardware del contrato prevalecen y las imágenes personalizadas (`custom` vs catálogo oficial) mantienen la regla configurada en disco.

---

## 3. Formatos Soportados y Compatibilidad Cross-Synth

| Formato / Extensión | Soporte | Detalles |
|---|---|---|
| `.abdbank` (`v2`) | Lectura / Escritura | Contenedor ZIP con manifiesto JSON (`packaging: "workspace" \| "portable"`, `revision`, `contentHash`, `sources[]`, `cover`). |
| `.abdbank` (`abd_structured_rompler` v1.0.0) | Lectura no destructiva | Bancos rompler/multimuestra de `ABDMCX0X` (`romplerBankHelper.js`), manteniendo muestras PCM intactas y espejando su portada a `_covers/`. |
| `.abdmodbank` / `.abdmod` | Lectura / Escritura | Bancos completos y patches individuales de `ABDModular` (`abd_modular.json` / `abd-modular.ts`); los patches sueltos se enrutan a `Presets/<Origen>/singles.abdbank`. |
| `.abdpart` / `.abdmulti` | Lectura / Enrutado | Partes individuales y multis de `ABDMCX0X` enrutados al workspace (`singlePresetImport.js`) evitando colisiones en el catálogo (`unifiedStandaloneCatalog.js`). |
| `.syx` / `.mid` | Lectura / Escritura / Hex | Bancos completos y dumps de 1 preset (`singlePresetImport.js`), con analizador de cabecera SysEx, envío/recepción MIDI y editor Hex interactivo. |
| `.zip` | Ingesta recursiva | Descompresión estándar (`STORE`, `DEFLATE`) y heredada (`PKZIP Method 6 Implode` en `zipExplode.js`) en cascada. |
| `.wav` | Contrato / Pipeline FSK | Reserva de carpeta `Tapes/<Origen>/` y soporte previsto para decoders FSK (`ABDJUNiO601` en Fase B5). |

---

## 4. Capacidades de la Interfaz

- **Árbol adaptativo de 3 niveles (`Marca > Equipo > Banco`):** colapsable por nivel, mostrando solo el nombre del banco en las hojas y botón de favorito en ficha. En modo embebido dentro de un sintetizador se podan automáticamente los niveles redundantes (`Marca` / `Equipo`) según los contratos inyectados.
- **Splitter lateral (`sidebarSplitter.js`):** botón de colapso a la izquierda y divisor arrastrable con doble clic para auto-ajuste al elemento más ancho del árbol.
- **Búsqueda transversal y en presets:**
  - `workspaceScanner.js` (`index.cache.json` v2) indexa `presetNames[]` de todos los bancos del workspace para localizar patches sin cargar cada banco en memoria.
  - Barra de búsqueda del árbol (sin pérdida de foco al teclear) + campo específico `[data-el="preset-search"]` + estado explícito sin resultados y resaltado visual (`<mark class="abd-ubm-hl">` y `.is-search-hit`) tanto en ramas del árbol como en la lista de patches al abrir el banco.
- **Gestión de bancos y patches:** creación contextual de bancos vacíos, fusión entre bancos con deduplicación por `patchHash` y control estricto de `contract.bankCapacity` (`bankMerger.js`), propiedades completas con descarga de adjuntos `source/*`, especificaciones hardware (`Specs`), decodificación de parámetros por contrato (`Pro-800`, `DX7`, `CZ-101/1000/5000/1`, `D-50`, `Juno-106/HS-60`, `DeepMind`, `Virus`, `MS2000`), comparador `A vs B`, operaciones masivas, editor Hex, pegado rápido `Ctrl+V`, atajos `?`, envío/captura MIDI hardware, backup/restauración `.abdbackup.zip` (`workspaceBackup.js`) y exportación multi-formato.

---

## 5. Compilación y Verificación

```powershell
# 1. Dependencias del repositorio
npm install

# 2. Bundle WebUI y tests del motor @abdsynths/bank-manager-workspace
npm run build:webui
npx vitest run packages/workspace/tests/workspace.test.js

# 3. Suite compartida en ABDShared (core, drivers, UI Zero-Iframe y contratos)
cd ..\ABDShared
npx vitest run tests/bankManagerCore.test.js tests/banksStorage.test.js tests/unifiedBankManager.test.js Contracts/Contracts.test.js

# 4. Host C++20 sin JUCE (ABDBankManager_DryApp + ABDBankManagerCoreTests)
cd ..\ABDBankManager
cmake -B build-dry -S .
cmake --build build-dry --config Release --target ABDBankManager_DryApp ABDBankManagerCoreTests
ctest --test-dir build-dry -C Release --output-on-failure
```

---

## 6. Estado y Siguientes Hitos

- **Completado en `ABDBankManager` (`v0.3.0`):** Fase B6 cerrada (retirados `legacy.html`, `root.html`, `WebUI/src/app.js`), codecs por contrato (`DX7`, `CZ`, `D-50`, `Juno-106`), atajos `?`/`Ctrl+V`, comparador `A vs B`, transferencia MIDI hardware (`Send`/`Fetch`) y Backup/Restauración CAS versionado (`workspaceBackup.js`).
- **Pendiente de activación en UI de sintes (`ABDMCX0X`, `ABDJUNiO601`, `ABDMikroVius`):** las capas opt-in Zero-Iframe + `onOpenBackup` ya están implementadas y testeadas en los 3 repositorios; falta enlazar el botón/menú principal de cada sinte en vivo y conectar el puente C++/WASM FSK de `ABDJUNiO601` al registro de importadores.
