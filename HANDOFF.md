# HANDOFF — ABDBankManager (`2026-12-11`)

## 1. Estado Actual (Cierre de Fase B6 + Pasos 1–5 + Backup CAS)
- **WebUI Standalone Unificada (Zero-Iframe):** [index.html](WebUI/index.html) ejecuta [unifiedStandalone.js](WebUI/src/unifiedStandalone.js) (`< 200` líneas) sobre `@abdsynths/shared` y `@abdsynths/bank-manager-workspace`. Incluye `SynthNavBar`, `THEME_FAMILIES` (claro/oscuro), `I18n` ES/EN, `GlobalSettingsModal` + migrador selectivo de carpetas (`workspaceMigrationModal.js`), árbol adaptativo de 3 niveles (`Marca > Equipo > Banco` con poda en embebido y nombres limpios en hojas), divisor lateral colapsable/arrastrable (`sidebarSplitter.js`), búsqueda transversal por `presetNames[]` (`index.cache.json` v2) + `[data-el="preset-search"]` con resaltado `<mark class="abd-ubm-hl">`, specs hardware por contrato (`hardwareSpecsModal`), decodificación de parámetros (`contractParameterCodec.js`, `dx7VmemSchema.js`, `contractSysexUnpack.js`), comparador `A vs B` (`presetCompareModal.js`), inspector/editor Hex + pegado `Ctrl+V` + atajos `?` (`bankShortcuts.js`), transferencia MIDI hardware (`hardwareTransferModal.js`, `standaloneHardwareMidi.js`), herramientas de banco, Backup & Restore CAS (`workspaceBackup.js`, `workspaceBackupModal.js`, `standaloneBackup.js`) y detección MIDI vía `WebMidiDiscovery`.
- **UI Clásica Retirada:** `WebUI/legacy.html`, `WebUI/root.html` y `WebUI/src/app.js` eliminados tras verificar paridad completa; retiradas las entradas legacy en `WebUI/vite.config.js`, `unifiedStandalone.js`, `unifiedStandalone.css` y `start.bat`.
- **Almacenamiento CAS (`_originals/` y `_covers/`) + `.abdbank` v2 + Metadatos:** El workspace guarda originales únicos por SHA-256 en `_originals/<sourceHash><ext>` y portadas deduplicadas en `_covers/<coverHash>.<ext>` (espejo automático de SVG de marcas, WebP de equipos y portadas rompler sin alterar los ZIPs PCM, reutilizables desde *Portadas existentes*), mantiene `.abdbank` ligeros (`packaging: "workspace"`, `contentHash`, `baseContentHash`, `revision`, `sources[]`), extrae `source/*` al importar paquetes portables, re-embebe originales y portada al pulsar *Exportar `.abdbank`* (`hydrateAbdbankPortable`), soporta `.zip` PKZIP Method 6 (Implode), enruta dumps de 1 preset a `Presets/<Origen>/singles.abdbank` y fusiona bancos deduplicando por `patchHash` dentro de `contract.bankCapacity`. `brand.json` / `model.json` permiten crear marcas y equipos con atributos base y promoción automática (`promoteBrandModelMeta`) al existir contrato oficial.
- **Compatibilidad Cross-Synth (`ABDModular` + `ABDMCX0X`):** Soporte para `.abdmodbank` / `.abdmod` (`abd_modular.json` / `abd-modular.ts`) y lectura no destructiva de `abd_structured_rompler` (`schemaVersion: "1.0.0"`, `romplerBankHelper.js`) + enrutado `.abdpart` / `.abdmulti` sin duplicados en catálogo.
- **Host C++20 sin JUCE:** `ABDBankManager_DryApp` (`CHOC` + `libremidi` + `BanksWorkspaceService`) y `ABDBankManagerCoreTests` se compilan y prueban con CMake/CTest desde `build-dry/`.

## 2. Comandos de Verificación
```powershell
# Frontend + Workspace + UI Drift tests (ABDBankManager)
npm run build:webui
npx vitest run packages/workspace/tests/workspace.test.js packages/workspace/tests/workspaceBackup.test.js packages/workspace/tests/standaloneBackupFlow.test.js packages/workspace/tests/workspaceEdgeCases.test.js packages/ui/tests/drift.test.js

# Tests compartidos en ABDShared (motor, drivers, codecs, MIDI transfer, UI Zero-Iframe y contratos)
cd ..\ABDShared
npx vitest run tests/bankManagerCore.test.js tests/banksStorage.test.js tests/unifiedBankManager.test.js tests/hardwareMidiTransfer.test.js tests/contractParameterCodecExtra.test.js Contracts/Contracts.test.js

# C++20 DryApp + CoreTests
cmake -B build-dry -S .
cmake --build build-dry --config Release --target ABDBankManager_DryApp ABDBankManagerCoreTests
ctest --test-dir build-dry -C Release --output-on-failure
```

## 3. Siguientes Hitos de Suite (`PLAN_BANK_MANAGER_UNIFICADO.md`)
1. **Activar UI embebida en sintes con Capa 1 lista:** enlazar en menú/botón principal `McxBankModalMigrate.ts` (`ABDMCX0X`), `junoUnifiedBankModal.js` (`ABDJUNiO601`) y `mikroViusUnifiedBankModal.js` (`ABDMikroVius`) — los 3 ya incluyen driver síncrono y `openWorkspaceBackupModal` acotado por `scopeModels`.
2. **Puente FSK en `ABDJUNiO601` (`Fase B5`):** exponer hacia el importer unificado el motor C++ `JunoTapeDecoder` (ya actualizado con cuadratura $O(1)$, PLL por flanco, 8-bit Juno-60 y `TapeSignalRestorer` con `sampleRate`/frecuencias reales).
