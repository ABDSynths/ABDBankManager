# Guía SysEx Propietario ABDSynths — `F0 7D` — Cómo replicarlo en un synth nuevo

**Estado:** referencia cerrada 2026-09-14 (ABDMS2000 como implementación de referencia).  
**Para quién:** quien añada un preset propio a un synth de la suite (ABDCZ101, ABDEep, ABDOmega, …) sin romper el `.syx` del hardware que emula.  
**Specs hermanas:** `ABDMS2000/DOCS/ABDSynths_SysEx_Spec.md` (formato del cable + bloque nativo) y `DOCS/BANK_MANAGER_TRANSPORT_MODEL.md` §6–7 (transporte software `native`).

---

## 1. La idea en una frase

Si tu plugin guarda más —o distinto— de lo que cabe en el programa del hardware que emula, **no disfraces tu bloque con la cabecera del hardware**. Dale su propia cabecera ABDSynths y declara un contrato `abd-xxxx` con sistema `native`. El bloque viaja opaco por el bridge y como `.syx` propio; el hardware real sigue entrando/saliendo con su SysEx canónico intacto.

En ABDMS2000 son dos formatos que nunca se mezclan:

| | Hardware real | Preset del plugin |
|---|---|---|
| Cabecera | `F0 42 3n 58` (Korg) | `F0 7D 0A` (ABDSynths) |
| Programa | 254 B (2×108 timbre + globales) | 384 B v2 (o 128 B v1) |
| Trama dump `0x40` | 297 B (`40`+291+`F7`) | **444 B** (`40`+439+`F7`) |
| Contract | `korg-ms2000` (`patchDataSize:254`) | `abd-sm002` (`patchDataSize:384`) |
| Transporte | `hardware` (MIDI) | `software.native` (bridge, base64) |

La regla de oro (verificada en C++ Tests 19–23): **el preset propio nunca lleva cabecera del hardware y el volcado del equipo nunca lleva la de ABDSynths**.

---

## 2. Cuándo usar `0x7D` y qué modelo poner

- **Fabricante `0x7D`** = ID reservado MIDI 1.0 para uso **no comercial / educativo** (sin registro). Es el que usa ABDMS2000. Si publicas comercialmente, **registra un ID de 3 bytes** (`00 20 xx`) y migra: reescribir byte 1 y desplazar 2 bytes de cabecera — migración trivial.
- **Modelo `0x0A` = ABDMS2000.** Los siguientes van detrás en orden: `0x0B`, `0x0C`, … Reserva el byte en `ABDSynthsSysEx.h` / contrato y **no lo repitas a mano en otro sitio**: el C++ lo toma de `HostModelId.gen.h` (generado desde el contrato) y el JS del registro generado.

```
0x0A  ABD MS2000 (SM002) — ya asignado
0x0B  siguiente synth de la casa
0x0C  …
```

---

## 3. Trama del cable

```
F0 7D 0A [cmd] [payload 7→8] F7
```

| Bytes | Contenido |
|---|---|
| `F0` | Exclusive Status |
| `7D` | Fabricante ABDSynths (no comercial) |
| `0A` | Modelo (tu byte, p. ej. `0x0B` para el siguiente) |
| `[cmd]` | Sub-status |
| `[payload]` | Datos empaquetados 7→8 (sin relleno, §4) |
| `F7` | End of Exclusive |

### 3.1 Comandos (los mismos códigos que Korg, a propósito)

| Código | Nombre | Uso |
|---|---|---|
| `0x40` | Program Data Dump | Un preset nativo |
| `0x4C` | All Data Dump | N presets nativos concatenados |
| `0x10` | Program Dump Request | Petición de un preset (5 B, sin payload) |
| `0x0E` | All Data Dump Request | Petición de memoria completa |
| `0x23/0x24` | ACK/NACK | Acuse de escritura (5 B): `F0 7D 0A 23 F7` guardado, `... 24 F7` error. Se emite tras guardar (o no) un `0x40`/`0x4C`, nunca dentro del dump. |

Peticiones y dumps del hardware real (`F0 42 3n 58 10/0E/40/4C`) se siguen reconociendo por separado; la respuesta a una petición Korg es siempre el **programa real** (`createHardwareProgramDump`), nunca el bloque nativo.

### 3.1.1 El acuse de escritura, en detalle

Usa el mismo par de códigos que el MS2000 real (ahí se llama Write Completed / Write Error), con tu cabecera. El receptor de un `0x40`/`0x4C` contesta:

```
F0 7D 0A 23 F7   // guardado
F0 7D 0A 24 F7   // no se pudo guardar
```

- **Siempre después del dump**, nunca dentro: un emisor viejo que no lo espere lo ignora sin romperse.
- **Nunca se contesta un acuse**, o se entra en ping-pong. Un `0x23` con payload no es un acuse.
- El receptor también **reconoce** los acuses que le llegan: así quien envía sabe si su escritura cuajó.
- En C++: `ABDSynthsSysEx::buildWriteCompleted()`/`buildWriteError()`, y `SysExParseResult::reply` (lo que hay que devolver) tras `parseSysEx`.
- En TS: `parseAcknowledgement` en el contrato, y `sendPatch(..., { confirm: true })` en el transporte para esperarlo.

Si imitas el formato, hereda los dos códigos y el comportamiento: es la única forma de que el Banco pueda decir "enviado y confirmado" en vez de "enviado".

### 3.2 Tamaños (sin relleno en el último grupo)

```
packedSize(n) = ⌊n/7⌋×8 + (n mod 7 ? 1 + (n mod 7) : 0)
```

| Bloque nativo | Bytes reales | Payload 7→8 | Trama completa |
|---|---|---|---|
| v2 (actual) | 384 | **439** (`54×8+7`) | **444** (`F0 7D 0A 40` +439+`F7`) |
| v1 (solo lectura) | 128 | 147 (`18×8+3`) | 152 |
| 128×384 (All) | 49 152 | 56 174 | 56 179 |

---

## 4. Empaquetado 7→8 — el detalle que rompe los imports

Dos variantes con el mismo tamaño pero **distinto orden de bits** en el byte de control:

| Familia | Byte de control | Código C++ | Código TS (codec.ts) |
|---|---|---|---|
| **Korg** (MS2000, hardware) | bit `6-j` = MSB de byte `j` | — (no se usa para `0x7D`) | `pack8to7NoPad` / `unpack7to8` / `unpack7to8Tolerant` |
| **ABDSynths / Pro-800** (bit `i`) | bit `i` = MSB de byte `i` | `abd::hw::SysExCodec::pack8to7` / `unpack7to8` | `pack7to8NoPad` / `unpack7to8NoPad` |

El codec C++ (`ABDSharedCode/HardwareDrivers/SysExCodec.h/.cpp`) usa **bit `i` sin relleno**. El formato propietario `0x7D` **debe** usar esa variante. En TS es `pack7to8NoPad`/`unpack7to8NoPad` — el nombre «7to8» ya indica el orden `i`. El MS2000 hardware real, en cambio, usa `pack8to7NoPad` (orden `6-j`).

> Si mezclas el orden, el roundtrip C++↔JS falla silenciosamente (los 2 últimos bytes cambian de valor) y el `extractPatchName` parece funcionar pero el sonido no.

Ambos codecs son **tolerantes al grupo parcial final**: un payload de 291 B (254 reales) o 439 B (384 reales) no es múltiplo de 8 y se decodifica igual. Un decodificador que exigiera múltiplo de 8 pierde bytes.

---

## 5. El bloque nativo — qué es y cómo versionarlo

El bloque nativo es **la memoria del plugin, opaca para el Bank Manager**. No es el programa del hardware.

**Referencia:** `ABDMS2000/Source/MIDI/MS2000ProgramData.h` (384 B v2, registry-driven).

| Offset | Bytes | Contenido (ej. MS2000) |
|---|---|---|
| `0x00` | 12 | Nombre (ASCII, relleno con espacios) |
| `0x0C` | 1 | Byte de voz empaquetado |
| `0x0D` | 1 | Reservado |
| `0x0E` | N | Un byte por cada parámetro con `sysex != false` en `schemas/parameters-spec.schema.v1.json`, en su `sysexOffset` |
| … | … | Reservado hasta `0x17F` |

Patrón de versionado (ABDMS2000 v1→v2):

- **v2 = 384 B**, empieza **igual** que v1 (128 B) y es **múltiplo** de v1. Así un bloque v1 se sigue leyendo (resto a defaults) y la detección de tamaño no cambia.
- Solo se **escribe** en v2; v1 solo se **lee**.
- El tamaño **no se declara en el contrato**: solo lo conoce el plugin (el contrato `abd-xxxx` sí declara `patchDataSize:384` para que el import sepa cuánto desempaquetar, pero el transporte `native` lo trata opaco y lo envía en base64 estándar).

Para un synth nuevo (ABDCZ101, ABDEep…):

1. Define tu `XXXProgramData` con `UNPACKED_PROGRAM_SIZE` (= v2) y `UNPACKED_PROGRAM_SIZE_V1` si vienes de una v1.
2. Si tu registro de parámetros ya tiene `sysexOffset`, úsalo; si no, asigna offsets densos y reserva el resto.
3. Implementa `applyToAPVTS` / `extractFromAPVTS` (o el equivalente de tu motor) y `packToSysexPayload` / `unpackFromSysexPayload` vía `SysExCodec`.

---

## 6. Lado C++ — despacho sin mezcla

**Ficheros de referencia (ABDMS2000):**

- `Source/MIDI/ABDSynthsSysEx.h` — `buildProgramDump` / `buildBankDump` / `buildRequest` / `isABDSynthsSysEx`
- `Source/MIDI/MS2000ProgramData.h` — bloque nativo
- `Source/MIDI/MS2000HardwareProgram.h` — mapa del hardware real (preservación byte-perfect de lo no modelado)
- `Source/MIDI/SysExManager.cpp` — despacho + `createProgramDump` / `createAllDataDump` / `createHardwareProgramDump` / `buildProgramDumpResponse`
- `Source/Plugin/SoftwarePresetProtocol.h` — 5 verbos del bridge
- `Source/Plugin/HostModelId.gen.h` — `kHostModelId` generado desde el contrato (no un literal)

**Reglas de `SysExManager::parseSysEx` (en este orden):**

1. `F0 7D 0A` → trama ABDSynths: desempaquetar y validar que el payload sea múltiplo de bloque nativo (384; si no, 128 v1; si no, error). Aplicar al motor y guardar en `bank_`.
2. `F0 42 3n 58` → Korg:
   - `0x40` con payload → 254 B (o múltiplo) → programa **real** (`MS2000HardwareProgram::applyToAPVTS`, conservar `unmodelled()`).
   - `0x40` de otro tamaño → ruta heredada (bloque nativo, compatibilidad).
   - `0x4C` → All Data Dump del equipo.
3. Peticiones `0x10`/`0x0E` (de ambas familias) → `ProgramDumpRequest` / `AllDataDumpRequest`. Cada una se contesta con la cabecera de quien preguntó: `0x10` de la casa → `buildProgramDumpResponse` (`F0 7D 0A 40`); `0x0E` de la casa → `buildAllDataDumpResponse` (`F0 7D 0A 4C`); `0x10` de Korg → `createHardwareProgramDump` (254 B reales, 297 B de trama); `0x0E` de Korg → `buildHardwareBankDumpResponse` (la memoria del equipo que haya llegado por `0x4C`, con el activo refrescado desde el motor; si no le llegó ninguna, la del propio host convertida a programas reales de 254 B con `fromNativeProgram`).
4. Acuses `0x23`/`0x24` (de ambas familias, 6 B de Korg y 5 B de la casa): se reconocen como
   `WriteCompleted` / `WriteError` y no se contestan. Un `0x23` **con** payload no es un acuse.

**Salida:**

- Hacia el **equipo** (`createHardwareProgramDump`): `F0 42 3n 58 40` + 291 B + `F7`, con los bytes `unmodelled()` intactos.
- Hacia **disco/transporte** (`createProgramDump`, `createAllDataDump`, `MS2000SysExExporter`): `F0 7D 0A 40/4C` + payload.

```cpp
// ABDSynthsSysEx.h — esencia
static constexpr uint8_t MANUFACTURER_ID = 0x7D;
static constexpr uint8_t MODEL_BYTE      = 0x0A; // tu byte aquí (0x0B, 0x0C…)
static constexpr uint8_t CMD_PROGRAM_DUMP = 0x40;
static constexpr uint8_t CMD_ALL_DUMP     = 0x4C;

// trama = F0 7D 0A 40 [pack8to7(rawData)] F7
auto syx = ABDSynthsSysEx::buildProgramDump(program);
```

---

## 7. Lado contrato TS — `abd-xxxx` (copiar/pegar y adaptar)

Un contrato `abd-xxxx` **no hereda** el SysEx del hardware. Reclama `0x7D/0x0A` con matcher propio y **no declara** `sysex` en el hardware; su oposición es `native`.

**Esqueleto mínimo** (ver `Source/Contracts/Models/korg-ms2000.ts` → `korgAbdSm002Contract`):

```ts
import { pack7to8NoPad, unpack7to8NoPad, splitSysexMessages } from '../SysEx/codec';

const ABD_MANUFACTURER_ID = [0x7D];
const ABD_MODEL_ID        = 0x0B; // ← tu byte (0x0B para el siguiente synth)
const ABD_CMD_DUMP        = 0x40;
const ABD_CMD_ALL_DUMP    = 0x4C;
const ABD_PATCH_DATA_SIZE = 384;  // tu bloque nativo v2
const ABD_PATCH_DATA_SIZE_V1 = 128;

function isAbdSysEx(m: Uint8Array) {
  return m.length>=5 && m[0]===0xF0 && m[1]===0x7D && m[2]===ABD_MODEL_ID
      && m[m.length-1]===0xF7 && (m[3]===ABD_CMD_DUMP || m[3]===ABD_CMD_ALL_DUMP);
}
function isAbdProgramDump(m: Uint8Array) {
  return m.length>=5 && m[0]===0xF0 && m[1]===0x7D && m[2]===ABD_MODEL_ID
      && m[3]===ABD_CMD_DUMP && m[m.length-1]===0xF7;
}

export const myAbdContract: ModelContract = {
  modelId: 'abd-cz101',              // tu id
  displayName: 'ABD CZ101',
  manufacturer: 'ABDSynths',
  bankCapacity: 16, banksCount: 1, programsPerBank: 16, // valores de TU synth; abd-sm002 es 128 / 8 / 16
  getProgramAddress, parseProgramAddress,
  patchDataSize: ABD_PATCH_DATA_SIZE,
  patchNameMaxLength: 12,
  extractPatchName(data){ /* nombre en 0x00 */ },
  categories, defaultCategory,
  compatibleModels: ['casio-cz101','casio-cz1000'], // hardware con el que comparte sonido
  sysexManufacturerId: ABD_MANUFACTURER_ID,          // [0x7D]
  sysexModelId: { offset: 2, values: [ABD_MODEL_ID] },// byte 2 = modelo ABDSynths
  isSoftsynth: true,
  transport: {
    hardware: { read:true, write:true, bulk:true, dumpRequest:true }, // sigue existiendo si controla hardware
    software: { systems:['native'], read:true, write:true, audition:true, capture:true },
  },
  verifyChecksum(sysex){
    if(!isAbdSysEx(sysex)) return false;
    const packed = sysex.slice(4, sysex.length-1);
    const rem = packed.length % 8;
    const decoded = Math.floor(packed.length/8)*7 + (rem?rem-1:0);
    return decoded===ABD_PATCH_DATA_SIZE || decoded===ABD_PATCH_DATA_SIZE_V1
        || decoded%ABD_PATCH_DATA_SIZE===0;
  },
  buildPatchSysEx(rawData,_slot,_ch){
    const padded = new Uint8Array(ABD_PATCH_DATA_SIZE); padded.set(rawData.slice(0,ABD_PATCH_DATA_SIZE));
    const packed = pack7to8NoPad(padded); // ¡bit i!
    return new Uint8Array([0xF0,0x7D,ABD_MODEL_ID,ABD_CMD_DUMP,...packed,0xF7]);
  },
  parsePatchSysEx(sysex){
    if(!isAbdProgramDump(sysex)) return null;
    const unpacked = unpack7to8NoPad(sysex.slice(4, sysex.length-1)); // ¡bit i!
    if(unpacked.length===ABD_PATCH_DATA_SIZE_V1){ const p=new Uint8Array(ABD_PATCH_DATA_SIZE); p.set(unpacked); return {rawData:p,slot:0};}
    if(unpacked.length<ABD_PATCH_DATA_SIZE) return null;
    return {rawData:new Uint8Array(unpacked.slice(0,ABD_PATCH_DATA_SIZE)),slot:0};
  },
  parseDumpResponse(sysex){ /* All Data: unpack y trocear en bloques de 384/128 */ },
  parseFile(data,_fn){ /* splitSysexMessages + parseDumpResponse/parsePatchSysEx → ContractFileParse */ },
  serializeFile(patches,opts){ /* 1 patch → 1 trama F0 7D…, N patches → N tramas concatenadas */ },
};
```

Puntos que no se pueden saltar:

- **`sysexManufacturerId:[0x7D]` + `sysexModelId:{offset:2,values:[0x0A]}`** — sin esto `getContractForSysex` no reclama `F0 7D 0A` y el import dice “No valid patches found”.
- **Codec `pack7to8NoPad`/`unpack7to8NoPad` (bit `i`)** — no `pack8to7NoPad` (ese es Korg). Comentarlo en el `buildPatchSysEx`.
- **`isSoftsynth:true` + `transport.software.systems:['native']`** — sin `isSoftsynth`, `validateModelContract` falla; sin `native`, el bridge no ofrece el destino software.
- **`parseFile`/`serializeFile` del bloque nativo** — el bloque es opaco pero el `.syx` no: All Data `0x4C` debe trocearse en N bloques.

---

## 8. Transporte software — los 5 verbos (ya existen, solo hay que usarlos)

`WebUI/src/bridge/softwareTransport.js` + `ABDMS2000/Source/Plugin/SoftwarePresetProtocol.h`.

| Verbo | Acción | Payload | Respuesta |
|---|---|---|---|
| `fetchPatch` | `preset.read` | `{system:'native', slot, requestId}` | `preset.data` `{slot,name,payload(base64)}` |
| `fetchAll` | `bank.read` | `{system:'native', requestId}` | `bank.data` `{slots:[...]}` |
| `sendPatch` | `preset.write` | `{system:'native', slot, name, payload, audition?}` | `preset.written` |
| `sendBulk` | `bank.write` | `{system:'native', slots:[...]}` | `bank.written` |
| `capture` | `preset.capture` | `{system:'native', slot?, requestId}` | `preset.captured` |

- `payload` en **base64 estándar** (`juce::Base64::toBase64`, no `MemoryBlock::toBase64Encoding`) y con `requestId` eco; `preset.error` con `unsupported-action`/`invalid-slot`/`invalid-payload`.
- **Semántica de escritura**: `preset.write` con `slot` → escribe en memoria y aplica; con `audition:true` (o sin `slot`) → solo aplica al buffer de edición.
- El Bank Manager no distingue `native` de `sysex` en el transporte: el contrato dice qué sistema ofrece y el host aplica los bytes tal cual.
- **`fetchAll` es un solo `bank.read` y no necesita ni puerto MIDI físico ni virtual**: el botón `Fetch` de la UI lo usa cuando el destino conectado es el synth anfitrión (destino software), y si el host no conociera el verbo el propio transporte cae al `preset.read` por slot. La decisión de la UI está en `WebUI/src/core/fetchFlow.js` (`planBankFetch`, `summarizeBankFetch`, `midiBridgeBlocksFetch`), con tests en `ABDBankManager/WebUI/tests/unit/fetchFlow.test.js` y, del lado del host, en el E2E `ABDMS2000/WebUI/tests/unit/abdbankSm002BridgeFetchE2E.test.js` (128 plazas por el bridge con **cero** acciones `hardware.*`).
- **Escribir por el bridge es el caso gemelo del Fetch, y con acuse de verdad**: `sendPatch` → `preset.write` y `sendBulk` → `bank.write`, y la confirmación es **la respuesta del host** — `preset.written` si guardó, `preset.error` con su motivo si no, caducidad si nadie contesta. El transporte de software declara `softsynth` + `confirm` solo para eso: `awaitsWriteConfirmation(capabilities)` (`WebUI/src/core/transportCapabilities.js`) es quien decide que a un destino software **sí** se le espera el acuse (y al hardware real todavía **no**: que el MS2000 conteste `0x23` al recibir un dump no está verificado — item 2 del roadmap de ABDMS2000). Sin `{ confirm }` sigue siendo «dispara y olvida», como con un equipo. Si el host no conoce `bank.write`, el transporte cae al `preset.write` por slot y en ese caso **no** resuelve hasta confirmar las N plazas.
  - Antes de esto la rama de confirmación de la UI (`handleMidiSendPatch`) era **código muerto**: el transporte no declaraba ninguna de las dos capacidades y `sendPatch`/`sendBulk` se quedaban la promesa del acuse para sí (devolvían el retardo), así que un rechazo del host se anunciaba igual como «enviado». Tests: `WebUI/tests/unit/softwareTransport.test.js` y el E2E del host `ABDMS2000/WebUI/tests/unit/abdbankSm002BridgeSendE2E.test.js` (patch de 384 B y banco de 49 152 B por el bridge, acuse que se espera de verdad, rechazo, caducidad, fallback por slot y **cero** acciones `hardware.*`).

---

## 9. Import `.syx` propio — ya no hace falta registrar un formato de archivo

Con el matcher `0x7D/0x0A` y `parseFile` del contrato, `importEngine.js` → `getContractForSysex` lo clasifica sin tocar el importador. Verificación ABDMS2000:

- `F0 7D 0A 40` + 439 B → `abd-sm002`, 384 B, nombre en `0x00`, roundtrip byte-identical.
- `F0 7D 0A 4C` + N×384 → N presets (All Data).
- `F0 7D 0A 40` + 147 B (v1) → 128 B → rellenado a 384 B, se sigue abriendo.

No añadas un segundo formato de archivo ni un segundo importador: un contrato que sabe parsear su `.syx` ya es el formato.

---

## 10. Tests que dejan el formato cerrado

Si al replicarlo no pasan estos cuatro, el formato no está cerrado:

**C++ (`ABDMS2000/Source/Tests/DSPCoreTests.cpp` Tests 19–25, 301 checks):**

- `F0 7D 0A 40` → 384 B (y 128 B v1) + `extractPatchName` en `0x00` + `packedSize` exacto.
- `F0 42 3n 58 40` real de 297 B e2e (nombre bien, no se pierden los 2 últimos bytes, `unmodelled()` byte-perfect).
- `createHardwareProgramDump` (hacia equipo) vs `createProgramDump`/`createAllDataDump` (hacia disco) nunca mezclados.
- Peticiones `0x10`/`0x0E` de ambas familias + worst-case con todos los MSBs a 1.
- Acuse `0x23`/`0x24` en las dos familias: guardado → ACK, error → NACK, y un acuse recibido no se contesta (Test 24 cubre el acuse **de Korg** al recibirlo, que antes se caía como comando inválido).
- `0x0E` de Korg con la memoria real cargada (Test 24): 128 programas → payload de 37 157 B y trama de 37 163 B (7→8 sobre el flujo completo, no por programa), el volcado se relee entero, las 127 plazas no activas viajan **byte a byte** y solo la activa sigue al motor (cutoff 77 en su byte).
- `0x0E` de Korg **sin** memoria de equipo (Test 24): el host hace de equipo con la suya y contesta los 128 presets nativos convertidos a programas reales de 254 B (`fromNativeProgram`), con fidelidad del mapeo (sesgos, byte de voz) y lo no modelado declaradamente en el INIT Program.
- Convención del canal `3n` (Tests 22 y 24): el plugin direcciona canal 1 como `0x30` y canal 16 como `0x3F` (`0x30 | (canal - 1)`), y el Test 22 ya cubría el eco del byte del emisor para esa misma petición (`F0 42 30 58 10 F7` → respuesta en `0x30`), que es justo la que manda ahora el Banco. Item 4 del roadmap.
- Canal `3n` **de punta a punta** (Test 25): las 16 tramas de `0x10` y las 16 de `0x0E` no se escriben en el test — las **emite el contrato del Banco**, compiladas a `Source/MIDI/KorgChannel.gen.h` por `Scripts/generate_korg_channel.js` (paso 1 de `build.bat`, igual que `HostModelId.gen.h`). El plugin tiene que reconocer cada una en su canal y contestar en el **mismo** byte. Repetir la fórmula en el test es justo como se cuela un desplazamiento de uno (pasó), así que el test la toma del otro repo.

> ⚠️ Lo único que estos tests **no** pueden demostrar es que un MS2000 físico acepte el volcado: el empaquetado del All Data Dump es una hipótesis (coherente con el receptor del repo) pendiente de grabar contra el equipo. Ver el roadmap de ABDMS2000.

> ✅ **El binario de tests ya no necesita flag de pila.** `runAllTests()` es ahora solo la horquilla: cada caso vive en su propia función (21 funciones + `check` + los dobles compartidos), así que cada marco se libera al volver y `ABDMS2000_Tests` corre con el 1 MB por defecto de Windows — se quitó el `/STACK:16777216` de `CMakeLists.txt`. Antes era una sola función que reservaba de golpe los locales de **todos** los casos, incluidos los dobles de host (`SynthEngine` + `MIDITelemetryManager` + `SysExManager` en la pila), y con el marco por defecto el proceso moría con `STATUS_STACK_OVERFLOW` (`0xC00000FD`) **dentro de otro test anterior** — un fallo desconcertante, porque no señala al test culpable.
>
> Margen medido (Release, MSVC): la suite entera pasa con una pila de **512 KB**, y con 256 KB muere ya en el **Test 21**, que es el que más pila necesita. Ese es el orden del peor caso actual (el `SynthEngine` de un caso, no la suma de todos).
>
> Al partirla salieron a la luz los locales que **compartían** varios casos y que antes colgaban de la función única: los dobles del puente (`BridgeTestProcessor` / `FakeBridgeHost` / `BridgeTestHarness`, tests 17/18/19) y el fixture del APVTS (`DummyProcessor` / `DummySynthFixture` / `dummyFixture()`, tests 13/22/23/24/25/21), más `testSampleRate`. Están a nivel de namespace y cada test construye (o toma prestado, el caso del APVTS) el suyo. Si algún día se vuelve a juntar todo en una función, el flag hará falta otra vez.

**JS (`ABDBankManager/WebUI/tests/unit/`):**

- `contractRoundtrip.test.js` — `buildPatchSysEx` → `parsePatchSysEx` byte-identical con `pack7to8NoPad`/`unpack7to8NoPad` (incluidos los 2 bytes del grupo parcial) y `getContractForSysex(F0 7D 0A 40)` → `abd-sm002` (no `korg-ms2000`).
- `abdSm002FileRoundtrip.test.js` — `serializeFile` → N tramas de 444 B concatenadas; `parseFile` sobre ese archivo y sobre `F0 7D 0A 4C` → N patches; un bloque v1 (152 B) se lee y se rellena a 384 B.
- `writeAcknowledgement.test.js` — `parseAcknowledgement` distingue el acuse de un dump en las dos familias, y el transporte MIDI resuelve/rechaza con `sendPatch(..., { confirm: true })` (más el timeout si nadie contesta).
- `softwareTransport.test.js` — el otro extremo: el transporte de software publica `softsynth`/`confirm`/`modelId` y honra `{ confirm }` en `sendPatch`/`sendBulk` (acuse, rechazo del host, caducidad), incluido el lote que cae al verbo por slot y **no** se resuelve hasta confirmar los N. Sin las dos capacidades la rama de confirmación de `handleMidiSendPatch` era código muerto (`awaitsWriteConfirmation`).
- `korgAllDataDumpImport.test.js` — el `0x4C` **de Korg** (la respuesta a un `0x0E`) se lee entero: N programas de 254 B del flujo concatenado, no solo el primero. Era un fallo silencioso de `parseDumpResponse`, que mandaba cada mensaje a `parsePatchSysEx` y este cortaba los primeros 254 B. Cubre también el `fetchAll` de punta a punta: sale el `0x0E` (`F0 42 3n 58 0E F7`), la respuesta de 128 programas entra entera, y un banco que llega en varias tramas dentro del mismo burst **no** se trunca a uno.
- `fetchFlow.test.js` — el flujo de Fetch de la UI (`app.js`) sin montar la app: cómo se pide el banco (un `bank.read` por el bridge o el `0x0E`/`0x4C` por MIDI, o slot a slot), el contador de plazas con su direccionamiento y el aviso cuando el volcado llega **incompleto** o vacío, y que un anfitrión **sin puerto MIDI** puede traer su banco por el bridge. Incluye el `fetchAll` de punta a punta contra el contrato real (`abd-sm002`): un solo `bank.read`, cero `preset.read`.
- `korgChannelConvention.test.js` — la convención del canal `3n` **corregida** (canal 1 → `0x30`, la misma que el plugin y que los volcados reales de Korg del repo, con el helper compartido con el Prophecy), la evidencia de esos volcados y el pin que habría que revertir si el MS2000 contesta al `0x31` (item 4 del roadmap de ABDMS2000).
- `packages/contracts/tests/korgMs2000Adapter.test.js` — el canal 16 por **todas** las rutas de serialización del adapter (export de un patch, microKORG, retag legacy del Prophecy, `buildPatchDump`, `buildBankDump` y `buildDumpRequest` de slot y de banco), que los 16 canales dan 16 bytes distintos y que un canal fuera de rango se acota en vez de envolverse. Encontró un fallo real: `buildBankDump` invocaba `buildPatchSysEx` **desestructurado**, así que el `this.modelId` del contrato se leía de `undefined` y enviar un banco entero lanzaba (`Cannot read properties of undefined (reading 'modelId')`).
- `packages/contracts/tests/hardwareLinkDumpBuilders.test.js` — guardia **de clase** contra ese mismo fallo, para los 22 modelos y no solo para Korg: recorre los 7 `HardwareLink` y los 7 `ExportAdapter` del bundle y llama a `buildPatchDump` / `buildBankDump` / `buildDumpRequest` / `buildEditBufferDump` / `serialize` con datos del tamaño y el formato que declara cada contrato (`patchDataSize`; los AIRA, cuyo `rawData` es un estado estructurado, se construyen con `encodeAiraState`), comprobando que no lancen y que devuelvan tramas `F0 … F7`. Además fija que **si la trama lleva el canal**, el 16 no se colapse en el 1 (comparando la trama entera, porque la posición del byte de canal depende de la marca y los Behringer no lo llevan). Comprobado al revés: reintroducir el `const { buildPatchSysEx } = contract` hace fallar el test del link de Korg con el mismo `Cannot read properties of undefined (reading 'modelId')`.
- Auditoría del resto de adapters (2026-09-15): barrido de métodos desestructurados, de métodos extraídos a un alias y de llamadas sin receptor en `Source/Contracts/`, `WebUI/src/`, `packages/` y `Scripts/` — **ningún otro sitio**: todos llaman al contrato por su receptor (`contract.buildPatchSysEx(...)`, `this.buildBulkSysEx!(...)`). Único hallazgo colateral, documentado y **sin cambiar**: `BaseHardwareLink.createSysexHeader()` (que no usa ningún adapter) arma la cabecera con `channel & 0x0F` — la convención cero-basada de Casio/Roland, que en un Korg colapsaría el canal 16 en el 1; el byte `3n` de esos modelos lo construye el contrato (`korgChannelByte`), y ahora el helper lo avisa en su comentario.
- `sysexRoundtrip.test.js` — las primitivas del codec (7→8 Korg, nibble Casio, checksums), por si tocas el codec compartido.

Para un synth nuevo, añade un fixture `.syx` de **444 B** (o el tamaño que te dé `packedSize`) generado por tu `buildProgramDump` C++ y haz el roundtrip TS con él.

---

## 11. Cuando ABDSynths se comercialice — migración a ID real

- Registrar manufacturer ID de 3 bytes (`00 20 xx`).
- Migrar **cabecera** (`7D 0A` → `00 20 xx 0A`) y `HostModelId.gen.h` + `sysexManufacturerId:[0x00,0x20,0xXX]` + `sysexModelId:{offset:3,…}`.
- Reescribir `.syx` existentes (desplazar 2 bytes de cabecera) — script trivial.

---

## 12. Checklist para un synth nuevo (copiar y marcar)

- [ ] Reservar modelo `0x0B`/`0x0C`/… y documentarlo arriba.
- [ ] Definir `XXXProgramData` (v2, múltiplo de v1 si existe, opaco, `applyToAPVTS`/`extractFromAPVTS`).
- [ ] Crear `ABDSynthsSysEx`-like o reutilizar `ABDSharedCode/HardwareDrivers/SysExCodec` (bit `i`, no pad).
- [ ] Cablear `SysExManager::parseSysEx` (1º `7D 0A`, luego `42 …`) y `createHardwareProgramDump` vs `createProgramDump`.
- [ ] Añadir contrato `abd-xxxx` con matcher `0x7D`/`offset:2`, codec `pack7to8NoPad`, transporte `native`, `parseFile`/`serializeFile`.
- [ ] Generar `HostModelId.gen.h` desde el contrato (`Scripts/generate_host_model_id.js`, paso 1 de `build.bat`) — no escribir el `modelId` a mano.
- [ ] Generar también el byte de canal (`Scripts/generate_korg_channel.js` → `Source/MIDI/KorgChannel.gen.h`) y consumirlo desde un test e2e: si cada extremo se escribe la fórmula por su cuenta, se cuela un desplazamiento de uno y ninguno de los dos tests lo nota (Test 25).
- [ ] Implementar los 5 verbos del bridge (`preset.read/write`, `bank.read/write`, `preset.capture`) con base64 estándar.
- [ ] Servidor de presets: peticiones `0x10`/`0x0E` de **las dos familias** contestando con la cabecera de quien pregunta, y acuse `0x23`/`0x24` de las escrituras (reconociendo el acuse recibido sin contestarlo).
- [ ] Hacer de equipo: `fromNativeProgram` (preset nativo → programa real) para poder contestar un `0x0E` de Korg **sin** haber recibido antes la memoria del equipo; lo que el motor no modele sale del INIT Program del aparato.
- [ ] Añadir fixture `.syx` propietario y tests C++/JS (roundtrip byte-identical + `getContractForSysex`).
- [ ] En el Banco: `parseDumpResponse` que parta el volcado **completo** en N patches (no solo el primero) y test de `fetchAll` de punta a punta con un burst de varias tramas.
- [ ] Regenerar barrels (`npm run generate` en ABDBankManager → `modelContracts.gen.js` + `contractRegistry.gen.js`; `node Scripts/sync_bankmanager.js` en el host).
- [ ] Probar en hardware real: importar `.syx` propietario no debe sonar en el equipo, y un dump del equipo no debe abrirse como `abd-xxxx`.

---

*Plantilla viva: si cambias el codec, el tamaño del bloque o el byte de modelo, actualiza aquí y en `ABDSynths_SysEx_Spec.md` §2–3 — son la misma verdad en dos sitios.*
