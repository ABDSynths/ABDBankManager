# Resumen ejecutivo de estado — correcciones de esta sesión

**Fecha:** 2026-09-10
**Sesión:** Análisis de contratos ABDBankManager/Source/Contracts/ vs ABDSharedAssets/contracts/

## Lo que revisamos

### 1. `ABDSharedAssets/contracts/` — 32 JSONs + schema (EXISTE, está poblado)

No es una carpeta vacía. Tiene 31 perfiles de hardware + `hardware_profile.schema.json` (JSON Schema 2.0 estricto, 13 KB). Los JSONs están organizados por fabricante y cubren el especto completo de modelos que el bank manager maneja.

### 2. `ABDBankManager/Source/Contracts/Models/` — 10 TS + barrel (implementación)

Los TS son la implementación de mezcla de bytes (parseFile, serializeFile, buildPatchSysEx, buildDumpRequest, parseDumpResponse, detectHardware, verifyChecksum, getProgramAddress). El barrel agrupa los 10 modelos con utilidades de lookup.

### 3. `ABDBankManager/Source/Contracts/Adapters/` — 8 TS + barrel (orquestación)

Los adaptadores son lógica de import/export/HardwareLink que consume ModelContract.

### 4. Relación JSONs ↔ TS

No es duplicación, es complementariedad de niveles:
- **JSONs** = declaración de hardware (qué es, cómo se identifica, protocolo SysEx) → ABDSharedAssets/contracts/
- **TS** = implementación runtime de mezcla de bytes → Source/Contracts/Models/

Pero hay riesgo de divergencia: algunos JSONs referencian los TS como "SSOT" en su `description`. Hay que aclarar cuál es la fuente única de verdad en cada modelo.

## Documento de corte actualizado

`D:\desarrollos\ABDSynths\ABDBankManager\DOCS\bank-manager-module-cut.md`:
- §1 (intro): corregido — ahora dice que `ABDSharedAssets/contracts/` existe y está poblado
- §5 (contratos): reescrito — explica los dos niveles (JSONs declarativos vs TS implementativos), el análisis de duplicación vs complementariedad, la recomendación de orden (verificar cobertura, SSOT por modelo, fusión recomendada)
- §6 (resumen): corregido — refleja que la carpeta existe y está poblada

## Acciones pendientes de orden

1. **Verificar cobertura JSONs↔TS:** los 10 modelos TS vs los 31 JSONs — ¿hay JSONs sin modelo TS? ¿hay modelos TS sin JSON? Especialmente AIRA (1 TS vs 7 JSONs) y Fase 0 (jt4000, modular_140, pro-vs-mini, cz1000, cz5000, hs60, juno6, juno60, microkorg, prophecy, dx7ii).
2. **SSOT por modelo:** documentar si la SSOT es el JSON o el TS, o si hay sync.
3. **Decidir si los JSONs se validan contra el schema y si los TS se generan/validan desde los JSONs.**
4. **Mantener los dos niveles por separado:** JSONs en ABDSharedAssets/contracts/, TS en Source/Contracts/Models/ (o movidos al módulo bancario como implementación).
