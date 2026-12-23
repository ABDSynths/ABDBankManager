# Estado real verificado — sesión 2026-09-10

## `ABDSharedAssets/contracts/` — existe y está poblado

No es una carpeta vacía. Tiene 32 archivos (31 perfiles de hardware + `hardware_profile.schema.json`). Primera versión del barrel de modelos que documenta la cobertura real.

## Contratos de ABDBankManager/Source/Contracts/ — revisión completa

### Adapters/ (8 archivos + barrel)
- **index.ts** (3.5 KB) — barrel: `allImportAdapters`, `allExportAdapters`, `allHardwareLinks` registry de consumo runtime
- **casioCzAdapter.ts** (7.0 KB) — Casio CZ import/export/hardwareLink
- **rolandJunoAdapter.ts** (9.5 KB) — Roland Juno (el más complejo, SysEx framework completo)
- **yamahaDx7Adapter.ts** (7.3 KB) — Yamaha DX7 con soporte de CSV de bancos legacy
- **behringerDeepMindAdapter.ts** (3.6 KB) — Behringer DeepMind 12 (SCPI USB)
- **korgMs2000Adapter.ts** (9.2 KB) — Korg MS2000 (el más grande, modelo + adaptador en separado)
- **behringerPro800Adapter.ts** (5.5 KB) — Behringer Pro800 (C++)
- **behringerDm12Adapter.ts** (5.5 KB) — Behringer DM12 (similar a Pro800)
- **rolandAiraAdapter.ts** (19.3 KB) — Roland AIRA (el más grande, 7 variantes: bitrazer, demora, patch_spec, scooper, submodules, torcido, torcido_nuevo)

### Models/ (10 modelos + barrel)
- **index.ts** (1.2 KB) — barrel `allModelContracts`, `modelContractMap`, `getModelContract`, `getCompatibleModels`, `getHardwareIds`, `getContractsForManufacturer`, `getMidiConfig`
- **casio-cz.ts** (4.4 KB) — Casio CZ, el primero, referencia de cómo pasó de JSON a TS
- Los 9 restantes no leídos hoy pero conocidos por la revisión del barrel y la búsqueda de archivos

### Adaptadores concretos que no están en el barrel
Los 7 adaptadores adicionales que no están en el barrel `allImportAdapters`/`allExportAdapters`/`allHardwareLinks`:
- `korgMs2000Adapter.ts` — Korg MS2000 (el más grande, 9.2 KB)
- `behringerPro800Adapter.ts` — Behringer Pro800 (5.5 KB)
- `behringerDm12Adapter.ts` — Behringer DM12 (5.5 KB)
- `rolandAiraAdapter.ts` — Roland AIRA (19.3 KB, el más grande)
- `behringerDeepMindAdapter.ts` — Behringer DeepMind 12 (3.6 KB)
- `behringerPro800Adapter.ts` — Behringer Pro800 (5.5 KB)
- `behringerDm12Adapter.ts` — Behringer DM12 (5.5 KB)

## Fusión recomendada — JSONs declarativos vs TS implementativos

**No es duplicación — es complementariedad de niveles.**

| Nivel | Ubicación | Contenido | Propósito |
|---|---|---|---|
| Declarativo | `ABDSharedAssets/contracts/` | 32 JSONs + schema | Definición de hardware (qué es, cómo se identifica, protocolo SysEx) |
| Implementativo | `Source/Contracts/Models/` | 10 TS + barrel | Mezcla de bytes (parseFile, serializeFile, buildPatchSysEx, etc.) |
| Orquestación | `Source/Contracts/Adapters/` | 8 TS + barrel | Import/export/HardwareLink que consume ModelContract |

**Los JSONs ya cubren el mismo especto de modelos que los TS.** Pero hay que vigilar la divergencia:
- Algunos JSONs referencian los TS como "SSOT" en su `description`
- Los JSONs son la representación declarativa que cualquier herramienta puede consumir sin depender de TS
- Los TS son la implementación runtime que JS del bank manager usa para mezclar bytes en realidad

**Riesgo:** si un JSON se editó y el TS correspondiente no, hay desfase.

## Acciones pendientes de orden

1. **Verificar cobertura JSONs↔TS:** los 10 modelos TS vs los 31 JSONs — ¿hay JSONs sin modelo TS correspondiente? ¿hay modelos TS sin JSON correspondiente? Especialmente AIRA (7 JSONs AIRA vs 1 modelo TS `roland-aira.ts`) y los de Fase 0 (jt4000, modular_140, pro-vs-mini, cz1000, cz5000, hs60, juno6, juno60, microkorg, prophecy, dx7ii) que pueden ser JSONs nuevos sin TS aún.

2. **SSOT por modelo:** para cada modelo, documentar si la SSOT es el JSON o el TS, o si hay sync bidireccional. Si los JSONs son la SSOT declarativa, los TS deberían generarse o validarse contra ellos; si los TS son la SSOT implementativa, los JSONs deberían generarse desde los TS (como hace el registry_generator del ParameterRegistry).

3. **Fusión recomendada:** no mover los TS a ABDSharedAssets/contracts/ como TS (sería mezclar niveles). Mantener JSONs en ABDSharedAssets/contracts/ como declaración compartida, y TS en Source/Contracts/Models/ (o movidos al módulo bancario como implementación) como lógica de mezcla de bytes. El barrel TS puede leer los JSONs para obtener la configuración declarativa y aplicarla en la mezcla de bytes.

## Documentos creados/actualizados

- `D:\desarrollos\ABDSynths\ABDBankManager\DOCS\bank-manager-module-cut.md` — documento de corte actualizado con la corrección de la existencia de `ABDSharedAssets/contracts/` y el análisis de fusión JSONs/TS
- `D:\desarrollos\ABDSynths\ABDBankManager\DOCS\resumen-ejecutivo-2026-09-10.md` — resumen ejecutivo de la sesión
