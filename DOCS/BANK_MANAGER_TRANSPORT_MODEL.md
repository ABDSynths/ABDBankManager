# Bank Manager — Modelo de transporte: hardware y synths virtuales

**Estado:** documento de arquitectura. **2026-09-12.** Ordena lo que ya existe, **resuelve las
decisiones que estaban abiertas** (§7) y describe el transporte de software que se implementó a
partir de ellas, con `ABDMS2000` como referencia (§6.4). Los tres cabos sueltos que listaba la
versión anterior están cerrados (§5.3).

**Ámbito:** `ABDBankManager` (la app y su WebUI) y cualquier synth que la hospede.

**Para qué sirve:** el Bank Manager nació para hardware y hoy también se embebe en synths virtuales.
Las dos cosas conviven en el código, pero el modelo mental («¿esto es un equipo o un programa?») no
está escrito en ninguna parte. Este documento es ese modelo.

---

## 1. En una frase

El Bank Manager **no habla con hardware**. Habla con:

1. una **descripción** — el `ModelContract`: qué es el equipo, cómo son sus presets y qué sabe hacer;
2. un **transporte** — un objeto con cuatro verbos: leer un preset, leer un banco, escribir un preset,
   escribir un banco.

Standalone, embebido e híbrido no son tres productos: son **combinaciones de esas dos piezas**.

---

## 2. La descripción: `ModelContract`

`Source/Contracts/ModelContract.ts` es la única descripción de un equipo. Lo que declara:

| Bloque | Para qué |
|---|---|
| Identidad (`modelId`, `displayName`, `manufacturer`, `isSoftsynth`, `compatibleModels`) | Quién es y con quién comparte formato |
| Estructura (`bankCapacity`, `banksCount`, `programsPerBank`) | Cuántos presets caben y cómo se numeran |
| Direccionamiento (`getProgramAddress`, `parseProgramAddress`) | Slot ↔ dirección legible |
| Formato de preset (`patchDataSize`, `patchNameMaxLength`, `categories`, `extractPatchName`) | Cómo es un preset por dentro |
| SysEx (`sysexManufacturerId`, `sysexModelId`, `buildPatchSysEx`, `buildBulkSysEx`, `parsePatchSysEx`, `buildDumpRequest`, `parseDumpResponse`, `computeChecksum`…) | Cómo se construye y se lee el cable |
| Fichero (`parseFile`, `serializeFile`) | Import/export de `.syx` completo |
| Tiempos (`interMessageDelayMs`, `dumpTimeoutMs`, `maxSysExMessageSize`) | Cuánto esperar y cómo trocear |

### 2.1 «Dependiendo de las capacidades del hardware» ya está implementado… de forma implícita

No hay un campo `capabilities`. **Las capacidades son las funciones que el contrato implementa**, y el
Bank Manager las lee por presencia:

```js
// WebUI/src/core/pro800Midi.js — createMidiTransport()
capabilities: {
  fetch: !!(contract.buildDumpRequest && (contract.parsePatchSysEx || contract.parseDumpResponse)),
  send:  !!contract.buildPatchSysEx,
  bulk:  !!contract.buildBulkSysEx,
}
```

Y con eso decide la UI: las etiquetas `Send` / `Fetch` / `Bulk` de cada tarjeta de modelo salen de
exactamente esas tres comprobaciones (`WebUI/src/app.js:987-989` y `1008-1010`).

**Consecuencia buena:** un equipo que solo sepa recibir no ofrece «Fetch», sin escribir una línea de
UI por modelo.

**Consecuencia incómoda:** la capacidad no se puede *declarar* (p. ej. «este synth sabe leer presets
del software pero no del hardware»), porque el modelo no tiene dónde ponerlo. Ver §6.

### 2.2 `isSoftsynth` es el interruptor del extremo de software

`ModelContract.ts` lo define («software-synth que comparte el formato de patch de una familia de
hardware»), `Source/Contracts/Models/korg-ms2000.ts` lo pone a `true` para `abd-sm002`, y el
generador lo copia a `WebUI/src/contracts/gen/modelContracts.gen.js`.

Hasta la revisión de este documento era un dato sin consumidor: el único uso era un test que lo
saltaba en un barrido de hardware. **Hoy lo lee `WebUI/src/core/transportCapabilities.js`**
(`describeTransports()`), y de ahí salen tres comportamientos:

- el destino **software** del diálogo de conexión (`app.js:embeddedDestinations()`);
- el aviso `missingSoftwareTransport` cuando un contrato se declara softsynth **sin**
  `transport.software` (un synth virtual sin destino propio: se dice en la ficha, en vez de ofrecer
  botones que fallarían);
- el filtro que impide auto-detectarlo por nombre de puerto (un softsynth no declara
  `midiDetection`).

`validateModelContract()` además lo exige: declarar `transport.software` sin `isSoftsynth: true` es
un error del contrato, no una interpretación de la UI.

---

## 3. El transporte: la costura que ya existe

El Bank Manager no abre dispositivos. Construye un transporte:

```js
// WebUI/src/core/pro800Midi.js — createMidiTransport({ modelId, input, output, onActivity })
{
  capabilities: { fetch, send, bulk },
  fetchPatch(slot),            // pide un slot y resuelve con el parseo del contrato
  fetchAll(),                  // pide el banco completo
  sendPatch(patch, slot),      // construye el SysEx del contrato y lo escribe
  sendBulk(patches),           // ídem para el banco
  close(),
}
```

**El detalle que lo decide todo:** `input` / `output` son **puertos**, no dispositivos. Cualquier cosa
con forma de puerto Web MIDI sirve. Por eso el mismo transporte funciona dentro del plugin, donde no
hay Web MIDI: `WebUI/src/bridge/hardwareMidi.js:59` (`createBridgeMidiPorts()`) mintea un par de puertos
falsos con la misma forma que los reales, respaldados por el bridge del anfitrión.

Es decir: **la abstracción ya está hecha**, pero solo en la dirección «los bytes viajan por SysEx».

---

## 4. Los tres modos de uso

| Modo | Quién produce los presets | Transporte que usaría | Estado hoy |
|---|---|---|---|
| **A. Standalone sobre hardware** | El equipo físico | `createMidiTransport` con puertos Web MIDI | **Completo** |
| **B. Embebido en un synth propio** | El propio software (su formato nativo, §7.1) | `createSoftwareTransport` con el bridge del host | **Implementado** (§6.4) |
| **C. Embebido en un híbrido** (controlador de hardware **y** synth virtual) | Los dos | Los dos, **por separado** | **Implementado**; el hardware→motor sigue pendiente (§6.3) |

### 4.1 Modo A — Standalone sobre hardware

Es la razón de ser del producto y está cerrado: contratos por fabricante, `fetchBank()` slot a slot o
en bulk, `sendPatch`/`sendBulk`, import/export `.syx`, biblioteca con `modelId` por banco. No hay nada
estructural que añadir aquí.

### 4.2 Modo B — Un synth 100 % propio

Hoy **no existe el concepto**. Lo que sí existe, y sirve de base:

- el importador acepta `.json` (`WebUI/src/core/importEngine.js`, `importJson()`): un banco con
  `{ modelId, name, manufacturer, hardwareIds, patches: [{ index, name, category, author, tags,
  notes, rawData, parameters, fingerprint }] }`;
- `rawData` es **opaco** para el núcleo: el banco no sabe si son 288 bytes de SysEx o un JSON de
  parámetros. Un preset de un synth propio cabe ahí sin tocar el almacén.

Lo que falta: **un transporte** con los cuatro verbos para ese synth, y que el contrato lo declare.

### 4.3 Modo C — El híbrido (el caso ABDMS2000)

ABDMS2000 es un clon del MS2000 que además controla un MS2000 físico. Las dos direcciones **existen**,
pero como dos canales independientes:

| Dirección | Canal | Estado |
|---|---|---|
| Bank Manager → **hardware** | `hardware.listen` / `hardware.send` → `HardwareMidiTransport` → dispositivo físico | Implementado (handoff §19) |
| Hardware → Bank Manager | `hardware.receive` (SysEx en base64) | Implementado |
| **Software** → Bank Manager | bridge: `state`, `syncAllParams`, `paramChange`, `programData` (= `preset.read` / `preset.capture`, §5.3) | Implementado |
| Bank Manager → **software** | `preset.write` / `bank.write` (memoria o audición, §7.2) | Implementado |

Y aquí está el nudo: ABDMS2000 **ya sabe** aplicar un SysEx del contrato a sus propios parámetros
(`importSysexBase64` → `SysExManager::parseSysEx(..., APVTS)`), y ya sabe exportar el patch activo
(`getRawProgramData`). O sea: *«enviar un preset al software»* para un híbrido no necesita un formato
nuevo — necesita **elegir el destino** del mismo SysEx (¿el puerto físico o el motor del plugin?).
Hoy el puente elige el destino al conectar (§7.4); lo que el motor *acepta* se decidió en §7.1
(`native`: los bytes que el propio synth guarda, no el SysEx de la familia).

---

## 5. Lo que hay hoy, con evidencia

### 5.1 Superficie completa de acciones

Bank Manager → host (`bridge.send`):

| Acción | Desde |
|---|---|
| `requestState` | `app.js:254` |
| `requestHostInfo` | `core/hostContext.js` |
| `hardware.listen`, `hardware.send` | `bridge/hardwareMidi.js` |
| `preset.read`, `preset.write`, `bank.read`, `bank.write`, `preset.capture` | `bridge/softwareTransport.js` (transporte de software, §6.2) |

Host → Bank Manager (`bridge.on`): `hostModel`, `hostInfo`, `state`, `syncAllParams`, `paramChange`,
`programData` (histórico, §5.3), `hardware.listen.ack`, `hardware.sent`, `hardware.receive`,
`hardware.error`, y las respuestas del transporte de software: `preset.data`, `preset.written`,
`bank.data`, `bank.written`, `preset.captured`, `preset.error`.

Las dos direcciones están completas: antes de esta revisión **no había ni una acción para escribir en
el synth anfitrión**; hoy son los mismos cuatro verbos que usa el hardware, más `capture`.

### 5.2 La dirección hardware está cerrada y probada

`Source/Plugin/HardwareMidiTransport.h` + `BridgeActions::handleJsEvent()` (`hardware.listen`,
`hardware.send`) + `PluginEditor::bindHardwareMidi()`. Verificado sobre el binario real: el SysEx sale
del plugin por un dispositivo MIDI (handoff §19.3).

Los dispositivos se abren **los primeros disponibles** (`devices.getFirst()`), heredado del Bank
Manager standalone. Elegirlos es una mejora pendiente y conocida (handoff §19.4).

### 5.3 Los tres cabos sueltos que había, cerrados

1. **`programData` ya tiene consumidor.** Era media dirección de lectura colgada: el bridge lo
   reemitía y `app.js` solo escuchaba `state`. Ahora lo consume
   `WebUI/src/bridge/softwareTransport.js`, que lo acepta como respuesta de `preset.read` /
   `preset.capture` (es el nombre histórico del preset del anfitrión) y, cuando no hay ninguna
   petición viva, **avisa** en vez de tragárselo. El nombre histórico no se retira: un host que ya lo
   emitiera sigue funcionando.
2. **`isSoftsynth` tiene lector** (§2.2): `transportCapabilities.js`.
3. **La casilla del ROADMAP ya no se adelanta.** `ABDBankManager/ROADMAP.md` §7.4 daba por hecho un
   contrato de puente bidireccional («synthBridge: audition, capture, commit bank») que no existía.
   Se ha sustituido por lo que **sí** está implementado (`preset.read` / `preset.write` / `bank.read`
   / `bank.write` / `preset.capture`, §6.2 y §6.4).

El motivo de fondo de (1) y (3) se ataca en §6.2: el host ya no resuelve la conversación **con
acciones suyas** (`getRawProgramData`, `setRawProgramData`, `getAllProgramsData`,
`importSysexBase64`, `exportSysexProgram` en `ABDMS2000/Source/Plugin/BridgeActions.cpp` — siguen ahí
por compatibilidad), sino con **los verbos que el contrato nombra**, para que un synth nuevo no tenga
que inventarse su protocolo.

---

## 6. El modelo, decidido e implementado

Tres piezas, de menor a mayor ambición. Las cinco decisiones que faltaban están resueltas en §7, y lo
que se implementó a partir de ellas —incluida la referencia en `ABDMS2000`— se resume en §6.4.

### 6.1 El contrato declara su transporte

`ModelContract` tiene un bloque **declarativo** (no nuevas funciones):

```ts
transport?: {
  /** Presets que viven en un equipo físico, por SysEx. Lo de hoy, hecho explícito. */
  hardware?: { read, write, bulk, dumpRequest, audition };
  /** Presets que viven en el software que hospeda al Bank Manager. */
  software?: { systems: ('sysex'|'native')[], read, write, audition, capture };
}
```

Con esto, `capabilities` deja de deducirse solo por presencia de funciones y el modo B/C tiene dónde
declararse. Las capacidades de §2.1 siguen valiendo para `hardware` (y se mantienen como **fallback**
cuando el contrato no declara nada); `software` es lo nuevo, y **no se deduce**: o está declarado, o no
existe.

### 6.2 Mismos verbos, segundo transporte

`createSoftwareTransport({ contract, system, … })` devuelve **la misma forma** que
`createMidiTransport` (`capabilities`, `fetchPatch`, `fetchAll`, `sendPatch`, `sendBulk`, `close`) más
`capture()`, pero habla por el bridge del host en vez de por MIDI. El Bank Manager no cambia: elige
transporte al conectar, no un camino nuevo. Para los verbos bastan **cinco acciones compartidas** (una
vez, para todos los synths):

| Verbo | Acción | Payload |
|---|---|---|
| `fetchPatch` | `preset.read` | `{ system, slot, requestId }` → `preset.data` `{ slot, name, payload(base64) }` |
| `fetchAll` | `bank.read` | `{ system, requestId }` → `bank.data` `{ slots: [...] }` |
| `sendPatch` | `preset.write` | `{ system, slot, name, payload, audition? }` → `preset.written` |
| `sendBulk` | `bank.write` | `{ system, slots: [...] }` → `bank.written` |
| `capture()` | `preset.capture` | `{ system, slot?, requestId }` → `preset.captured` |

(`payload` en base64 estándar, como `hardware.receive`: el transporte se queda con bytes opacos y el
contrato decide qué son — §7.1.)

Escribir sigue siendo «dispara y olvida» por defecto (como con el hardware real); con
`{ confirm: true }`, `sendPatch`/`sendBulk` devuelven además la promesa del acuse: por MIDI es el
`0x23`/`0x24` del destino (§7.1) y por el bridge es la respuesta del host (`preset.written`, o
`preset.error` si no pudo guardar).

**Quién espera el acuse** lo decide `awaitsWriteConfirmation(capabilities)`
(`core/transportCapabilities.js`), y son **dos** condiciones: `softsynth` (el destino es el synth de
software) **y** `confirm` (su transporte sabe acusar). Al hardware real todavía **no** se le espera:
el MS2000 manda `0x23`/`0x24`, pero que lo haga al recibir un dump no está verificado contra un
equipo (item 2 del roadmap de ABDMS2000).

> **Corregido (2026-09-15).** El transporte de software no declaraba ninguna de las dos capacidades y
> su `sendPatch`/`sendBulk` se quedaban con la promesa para sí (devolvían el retardo entre mensajes),
> así que la rama de confirmación de `handleMidiSendPatch` —escrita justo para ese destino— era
> **código muerto** y una escritura que el host rechazaba se anunciaba igual como «enviado». Ahora el
> transporte publica `softsynth`/`confirm` (y `modelId`), honra `{ confirm }` en los dos verbos
> —incluido el verbo por slot al que cae `bank.write` cuando el host no lo conoce— y la UI dice
> «sent and confirmed» solo cuando el host lo ha dicho.
> Cubierto por `WebUI/tests/unit/softwareTransport.test.js` (transporte: acuse, rechazo, caducidad y
> lote con fallback que no se resuelve hasta confirmar los 128) y, de punta a punta, por
> `ABDMS2000/WebUI/tests/unit/abdbankSm002BridgeSendE2E.test.js` (la copia **embebida** mandando un
> patch y el banco entero al plugin con **cero** acciones `hardware.*`).

Leer el banco entero por MIDI es **un solo intercambio**: `fetchAll` manda
`buildDumpRequest('all')` (en Korg, el `0x0E` del §7.1) y resuelve con **todos** los patches que
lleguen — un `0x4C` con la memoria completa, o varias tramas dentro del mismo burst —, que
`parseDumpResponse` parte en N bloques de `patchDataSize`. Leer
un `0x4C` como si fuera un `0x40` (lo que hacía `parseDumpResponse` hasta 2026-09-15) importaba
solo el primer programa y tiraba los otros 127 en silencio.

**Por el bridge de software la lectura es igual de corta y no necesita hardware:** `fetchAll` manda
un solo `bank.read` y el host contesta `bank.data` con sus N slots (§6.2, tabla de arriba); si no
conoce el verbo, el propio transporte cae al `preset.read` por slot. Es decir, el destino software
trae su memoria completa **sin ningún puerto MIDI**, ni físico ni virtual: era el único requisito que
le quedaba al Banco para ser independiente del cable. `handleMidiFetch()` ya no aborta el Fetch por el
error del puente MIDI del anfitrión cuando el destino es software.

La UI cierra el círculo diciendo cuántas plazas llegaron y con qué direccionamiento
(`Fetch completado — 128/128 plazas (A.01–H.16)`) y **avisando** cuando el volcado viene incompleto
(`… 3/128 plazas (A.01–A.03): el resto no llegó`) o vacío, en vez de dar por hecho el banco entero.
Las tres decisiones de la UI —cómo pedir el banco, qué contar y si el estado del puente MIDI la
bloquea— viven en `WebUI/src/core/fetchFlow.js` como funciones puras, para poder comprobarlas sin
montar la app (`WebUI/tests/unit/fetchFlow.test.js`). Del lado del host, el camino completo lo
recorre `ABDMS2000/WebUI/tests/unit/abdbankSm002BridgeFetchE2E.test.js` sobre la copia **embebida**:
128 plazas de 384 B con un solo `bank.read` y **cero** acciones `hardware.*`.

**Ningún punto de la UI exige un puerto MIDI para el destino software** (auditoría 2026-09-15). El
único guard que lo hacía era el del Fetch y ya está corregido; el resto se comprobó y no depende del
cable:

- `hardware.listen` (que es lo que produce el «Hardware MIDI unavailable») solo se pide al **elegir
  el destino hardware** (`connectHardwareBridge` → `createBridgeMidiPorts`), nunca al conectar el
  software;
- el transporte se usa solo por sus verbos (`fetchAll`/`fetchPatch`/`sendBulk`/`sendPatch`/`capture`
  y `capabilities`), sin tocar `.input`/`.output` en ningún punto;
- las etiquetas y los avisos ya no dan por hecho el cable: el chip de destino embebido se rotula
  «Destination» en vez de «MIDI», el botón de Fetch dice «Fetch from the host synth»
  (`fetchButtonLabel`) y el aviso de «no hay destino» nombra las dos salidas reales
  (`connectionRequiredMessage`/`connectionRequiredLabel`, `WebUI/src/core/transportCapabilities.js`),
  en vez de mandar a conectar un dispositivo MIDI;
- los estados del aviso de catálogo bloqueado (`ui/hostScopeNotice.js`) sí mencionan «MIDI hardware»,
  y es correcto: solo se muestran cuando el anfitrión **no** identificó su modelo, y entonces no hay
  contrato con el que ofrecer el destino software.

### 6.3 El híbrido: elegir destino, no inventar formato

Para el modo C, `preset.write` se resuelve **sin formato nuevo**: el host aplica al motor los bytes del
sistema que el contrato declare (en `ABDMS2000`, su bloque de programa nativo, 384 B). Lo que había que
decidir era la **semántica**, no el cable, y está en §7.2:

- `preset.write` con `slot` → escribe en la memoria del synth virtual;
- `preset.write` con `audition: true` (o sin `slot`) → solo aplica el buffer de edición;
- y `preset.capture`, para «guarda en la biblioteca el patch activo del synth» (lo que hacía
  `getRawProgramData`, con nombre compartido).

Con esto el híbrido tiene los dos extremos hablando los mismos cuatro verbos, y **el motor ya
sabe tragarse un parche de hardware**: una trama `0x40` de 254 B que llegue por MIDI del
MS2000 se aplica al motor con el mapa real y sus bytes se conservan para el camino de vuelta
(`MS2000HardwareProgram`, §7.1). Lo que no se puede prometer es *fidelidad binaria con el
equipo*: un `.syx` exportado de un banco `native` sale como trama ABDSynths (`F0 7D 0A`, §7.3)
que solo entiende el ecosistema ABD — un MS2000 físico no lo lee.

---

## 7. Las cinco decisiones, resueltas

Ninguna deja código a medias: lo que se decidió está en el contrato y en el host de referencia.

### 7.1 El preset propio de un synth virtual es **su** formato nativo (`native`)

**Decisión.** Un synth hospedado declara `native` para sus presets propios: los bytes que guarda su
motor, opacos para el Bank Manager. **No** declara `sysex` salvo que emita el patch data de la familia
byte a byte. `rawData` guarda lo que el transporte reciba; el núcleo no mira dentro ni necesita un
`patchDataSize` para leerlo.

**Por qué.** `sysex` es un formato 1:1 con un equipo físico, y un plug-in casi nunca reproduce todos
sus bytes. `ABDMS2000` guarda sus presets propios en un bloque de **384 B con su propio layout**
(nombre en `0x00`, sistema `native`), mientras el patch del contrato MS2000 son **254 B con otro
layout** (nombre también en `0x00`, pero globales, dos bloques de timbre y FX en medio); además, 30
de sus 283 parámetros están marcados `sysex: false`. Declararse `sysex` en software prometería una
fidelidad binaria que no tiene y haría que un export `.syx` de sus bancos saliera del tamaño
equivocado.

**Al contrato.** `abd-sm002`: `transport.software.systems` pasa de `['sysex', 'native']` a
`['native']`.

**Consecuencia.** `rawData` de un preset nativo son los bytes del motor (384 B en `ABDMS2000`). El MS2000 físico sigue por su extremo `hardware`, y `compatibleModels` no cambia: los bancos de hardware se siguen abriendo.

**Cerrado (2026-09-12): el motor ya modela el programa real del MS2000.** El pendiente que
esta decisión declaraba —traer un parche de hardware *al motor*— está implementado en
`ABDMS2000`: `Source/MIDI/MS2000HardwareProgram.h` modela los **254 B reales** del programa
del equipo (nombre en `0x00`, globales en `0x10..0x25`, Timbre 1 en `0x26`, Timbre 2 en
`0x92`; mapa contrastado con un dump real y el panel ReMS2000), lo aplica al motor con el
mapa real (los **dos timbres** completos —osciladores, mezcla, filtro y su velocidad, VCA y la
suya, EG, LFO, virtual patch—, globales, FX/EQ/arp, escala/split/reparto de voces y los **dos
mod sequences** con sus 31 destinos reales) y **conserva byte a byte** lo que el motor no
modela (MIDI ch, tune, bend, transpose, vibrato, resets de EG, swing del arp…), que vuelve
intacto al equipo en la trama de salida. Lo no aplicable está declarado en
`MS2000HardwareProgram::unmodelled()`. Ver `ABDMS2000/DOCS/MS2000_SysEx_Spec.md` y el
`[Test 20]`/`[Test 21]` de `DSPCoreTests.cpp`.

**Y el formato propio dejó de disfrazarse de Korg.** El preset nativo del plugin viaja como
`F0 7D 0A …` (fabricante `0x7D`, reservado por la MIDI 1.0 para uso no comercial/educativo;
modelo `0x0A`), no con la cabecera `42 3n 58`: un MS2000 real recibiría un bloque nativo
con cabecera de Korg y lo leería mal. Ver `ABDMS2000/Source/MIDI/ABDSynthsSysEx.h`.

**Cerrado (2026-09-12, iteración 13): el formato nativo de `ABDMS2000` pasa a v2 (384 B).**
Los 30 parámetros marcados `sysex: false` (vocoder entero, mod sequencer, `unisonSpread`,
`masterVolume`…) 
se perdían al guardar un preset en la biblioteca; y el Timbre 2 no tenía ni parámetros. Hoy el
motor declara el espejo completo del Timbre 2 (`t2…`, 115 parámetros), su sensibilidad a la
velocidad, la escala/split/reparto de voces y el mod sequence real por fila, y el bloque nativo
crece a **384 B** para que todo eso viaje en un preset nativo. La v2 **empieza igual** que la v1
y es múltiplo de 128, así que un bloque v1 se sigue leyendo. Para el Bank Manager nada cambia:
el bloque es opaco y viaja en base64.

**Cerrado (2026-09-14):** el contrato `korg-ms2000` ya dice **254 B** y nombre en `0x00` (no 288/`0x1C`), con codec tolerante al grupo parcial (291 B reales, no múltiplo de 8) — `pack8to7NoPad`/`unpack7to8Tolerant` (bit `6-j`). El contrato `abd-sm002` reclama `F0 7D 0A` con `sysexManufacturerId:[0x7D]` + `sysexModelId:{offset:2,values:[0x0A]}` y codec `pack7to8NoPad`/`unpack7to8NoPad` (bit `i`, paridad con `abd::hw::SysExCodec`). `F0 7D 0A 40` → 384 B v2 (v1 128 B rellenada) y `F0 7D 0A 4C` → N presets, ambos via `getContractForSysex` sin tocar el importador. Guía replicable: `DOCS/ABDSYNTHS_SYSEX_GUIDE.md`.

### 7.2 `preset.write` **almacena** con `slot`; **solo aplica** con `audition: true`

**Decisión.** «Enviar un preset al software» con `slot` escribe ese slot de la memoria del synth y lo
aplica al motor. Con `audition: true` (o sin `slot`) aplica el buffer de edición y **no** toca la
memoria. La audición es una elección explícita, nunca un efecto colateral de enviar.

**Al contrato.** `TransportChannel.audition` (ya declarado) pasa a tener esa semántica; `abd-sm002`
declara `write: true, audition: true`. El host de referencia la implementa: `preset.write` con
`audition` no toca `SysExManager::setProgram()`.

**Consecuencia.** Un `Send bank` no sobreescribe memoria por accidente; la audición existe como camino
propio y es lo que permite que el híbrido «suene ya» sin comprometer el slot.

### 7.3 Una biblioteca, **un formato por banco**

**Decisión.** No se parten las bibliotecas. El banco declara `presetFormat` (`'sysex'` | `'native'` |
`null` = banco anterior a este campo, siempre SysEx) y **no mezcla** presets de los dos sistemas. El
`modelId` sigue uniendo compatibles (`compatibleModels`); lo que distingue un banco de hardware de uno
del synth virtual es su formato, y se ve en la ficha.

**Al núcleo.** `packages/core/src/models/Bank.js` (+ `core.gen.js`) añaden `presetFormat`, y `app.js`
lo fija al crear el banco desde un fetch (`activeTransportSystem` para software, `'sysex'` para MIDI).

**Consecuencia.** Los dos bancos del mismo contrato conviven sin fusionarse. **Resuelto (2026-09-14):**
exportar un banco `native` a `.syx` ya tiene significado — `abd-sm002` lo serializa como tramas
`F0 7D 0A 40` que se vuelven a importar como `abd-sm002` (no son offsets de equipo: un MS2000
físico no lo lee). Ver `DOCS/ABDSYNTHS_SYSEX_GUIDE.md` §9.

### 7.4 El híbrido con los dos conectados: **se pregunta**

**Decisión.** No hay destino por defecto ni memoria entre sesiones. Si el contrato del host declara
`transport.software` y hay hardware disponible, al conectar se abre el diálogo «Connect to» (synth
anfitrión / MIDI hardware) y decide el usuario; el indicador de estado dice a qué quedó conectado. Con
un solo destino no se pregunta.

**Implementado en.** `app.js`: `embeddedDestinations()` + `showTransportDialog()` (y
`handleMidiConnect()` para el caso de un solo destino).

**Consecuencia.** «¿`Fetch` de dónde lee por defecto?» deja de ser una pregunta abierta. La elección es
explícita y visible (`midi-label`), y no contamina el modelo visible de la sesión
(`setContextModelId(modelId, 'session')`).

### 7.5 `isSoftsynth` se queda, como interruptor

**Decisión.** No se retira: `isSoftsynth: true` **obliga** a declarar `transport.software` (lo valida
`validateModelContract()`) y es lo que hace que la UI ofrezca el destino software y avise cuando falta
(`missingSoftwareTransport`).

**Al contrato.** El comentario de `isSoftsynth` en `ModelContract.ts` nombra a su lector, y
`transportCapabilities.js` lo consulta de verdad (§2.2).

**Consecuencia.** El campo deja de ser decorativo: un contrato a medias se ve en la ficha del modelo,
no en un botón que falla al pulsarlo.

---

## 8. Operativa: de dónde sale la UI del Bank Manager según dónde corra

Esto no es diseño, pero es lo que hace que uno se pierda al probar cambios:

| Dónde corre | De dónde sale su UI | ¿Recompilar? |
|---|---|---|
| Embebido en **ABDMS2000** | **Disco**: `ABDMS2000/WebUI/abdbank` y, si no existe, el repo hermano `../ABDBankManager/WebUI` (`ABDMS2000/Source/Plugin/PluginEditor_ResourceProvider.cpp:236-238`). En `ABDMS2000/CMakeLists.txt:109-110` está escrito: *«ABDBankManager WebUI is served from disk»* — no se embebe | **No**: `node Scripts/sync_bankmanager.js` y cerrar/abrir |
| **App standalone** (JUCE) | **Embebido en el binario**: `ABDBankManager/CMakeLists.txt:66` mete `WebUI/src/**`, `WebUI/*.html`, etc. en `WebUIAssets` | **Sí** (y el `GLOB CONFIGURE_DEPENDS` detecta ficheros nuevos) |
| Navegador (dev server) | `WebUI/` servido por Vite | No |

Nota: el esquema `bankwebui://` y la junction `ABDSharedAssets/abdbank → ABDBankManager/WebUI` existen
en el resource provider, pero en WebView2 no es enrutable, así que el modal de ABDMS2000 usa
`abdbank/index.html` relativo (misma origen) y acaba en el camino de disco de la tabla.

---

## 9. Referencias

- `Source/Contracts/ModelContract.ts` — la descripción (`transport`, `PresetSystem`, `isSoftsynth`).
- `WebUI/src/core/pro800Midi.js` — `createMidiTransport()`: la interfaz de transporte y sus capacidades.
- `WebUI/src/core/transportCapabilities.js` — qué extremos tiene un modelo y con qué verbos
  (`describeTransports()`, `softwareCapabilities()`, `SOFTWARE_ACTIONS` / `SOFTWARE_REPLIES`).
- `WebUI/src/bridge/softwareTransport.js` — `createSoftwareTransport()`: el segundo transporte.
- `WebUI/src/bridge/hardwareMidi.js` — puertos puente (mismo contrato que Web MIDI, sin Web MIDI).
- `WebUI/src/bridge/bridgeManager.js` — canales del bridge y dirección de cada mensaje.
- `ABDMS2000/Source/Plugin/SoftwarePresetProtocol.h` + `BridgeActions.cpp` — implementación de
  referencia del host (los cinco verbos sobre su memoria y su APVTS).
- `ABDMS2000/Source/Plugin/BridgeActions.cpp` — acciones del host (incluidas las específicas de ABDMS2000).
- `WebUI/tests/unit/softwareTransport.test.js`, `WebUI/tests/unit/transportCapabilities.test.js` — el
  cable del transporte (`requestId`, base64, `preset.error`, adopción gradual) y las capacidades.
- `ABDBankManager/DOCS/SYNTH_INTEGRATION_GUIDE.md` §PASO 5.1 — qué debe emitir un host nuevo.
- `ABDBankManager/DOCS/architecture.md` — diseño general del sistema (capas, `.abdbank`, migración).
- `HANDOFF_MODEL_REGISTRY_FILTER.md` §19 (puente MIDI de hardware + sello del host) y §20 (panel de
  diagnóstico) — lo último implementado y verificado.
