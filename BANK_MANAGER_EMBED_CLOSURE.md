# BANK_MANAGER_EMBED_CLOSURE.md

> Cierre sobre la página embebida del Bank Manager y la diferencia entre origen compartido y materialización local en `ABDMS2000`.

---

## 1. Qué se pregunta este documento

Este documento cierra, con lo que ya está en disco, dos preguntas concretas:

1. **Cuál es la ruta de vendor real** según lo leído hasta ahora.
2. **Si la diferencia del importmap parece intencional o deriva**.

También deja separado lo que ya se puede afirmar y lo que sigue pendiente.

---

## 2. Situación base

Parece haber dos árboles implicados en la WebUI embebida del bank manager:

- **Origen compartido:** `ABDSharedAssets/abdbank/`
- **Materialización local en `ABDMS2000`:** `ABDMS2000/WebUI/abdbank/`

La comparación más importante no parece ser “son idénticos o no en todos los archivos”, sino que hay **un conjunto de archivos parecidos** y **un par de diferencias reales** entre origen y materialización.

En este repo no existe `ABDBankManager/WebUI/abdbank/index.html`, por lo que la comparación directa de index.html del bank manager se hace entre `ABDSharedAssets/abdbank/index.html` y `ABDMS2000/WebUI/abdbank/index.html`.

---

## 3. Ruta de vendor real, según lo leído hasta ahora

Lo que parece establecer la ruta de vendor no es solo el HTML, sino la combinación de:

- el HTML del bank manager,
- el provider nativo de `ABDMS2000`,
- el build/Vite de `ABDMS2000`,
- y los scripts/modal que resuelven la URL del iframe.

### 3.1 Importmap leído en ambos `index.html`

**Origen compartido:**
```html
<script type="importmap">
{
  "imports": {
    "dexie": "./dexie/dexie.mjs",
    "jszip": "./jszip.mjs",
    "file-saver": "./FileSaver.mjs"
  }
}
</script>
```

**Materialización local en `ABDMS2000`:**
```html
<script type="importmap">
{
  "imports": {
    "dexie": "./vendor/dexie/dexie.mjs",
    "jszip": "./vendor/jszip.mjs",
    "file-saver": "./vendor/FileSaver.mjs"
  }
}
</script>
```

Esto es la diferencia concreta de vendor:
- origen: `./dexie/...`, `./jszip...`, `./FileSaver...`
- materialización: `./vendor/dexie/...`, `./vendor/jszip...`, `./vendor/FileSaver...`

### 3.2 Lo que parece decidir cómo se sirve en `ABDMS2000`

Según lo leído en `ABDMS2000`, parece que hay varios puntos que orientan la ruta:

- `Source/Plugin/PluginEditor_ResourceProvider.cpp` parece manejar `bankwebui://` y parece servir desde la junction `ABDSharedAssets/abdbank`.
- `CMakeLists.txt` parece indicar que parte de lo de `abdbank` no va en el binario y que el modal carga `/abdbank/*` por disk fallback.
- `WebUI/vite.build.config.js` parece mencionar que esos assets se sirven via `bankwebui://` en nativo y que `assets/images` es junction.
- El modal local parece resolver `abdbank/index.html` relativo a la URL actual, con fallback a `bankwebui://index.html`.
- `WebUI/app.js` parece comentar que la URL del iframe resuelve a la copia same-origin `/abdbank/`.

En conjunto, lo que parece salir es que **la ruta de vendor no es solo la que dice el HTML**, sino que en `ABDMS2000` la página embebida parece servirse desde disco/junction en alguno de los flujos, y el HTML de materialización prefija `vendor/` en el importmap.

---

## 4. Si la diferencia del importmap parece intencional o deriva

Aquí la lectura más honesta es esa:

- **En el origen**, el HTML explica que las rutas van sin prefijo `vendor/` y el importmap coincide con eso.
- **En la materialización**, el HTML **tiene el mismo comentario**, pero el importmap **sí prefija `vendor/`** .

Esto apunta a una de estas dos cosas:

- **Intencional o adaptación local:** la materialización cambia el importmap para su forma de servir copia local, aunque el comentario original siga ahí.
- **Deriva:** si se esperaba que el HTML de `ABDMS2000` fuera idéntico al origen, entonces el prefijo sería una desviación no explicada dentro del propio HTML.

Con lo que está en disco, lo más limpio es decir esto:

> La diferencia parece una **adaptación local en la materialización**, no una diferencia explicada dentro del propio HTML de `ABDMS2000`.

Por eso la pregunta final no es solo “¿es idéntico el HTML?” sino “¿qué ruta de vendor usa realmente el provider/Vite en cada entorno?”.

---

## 5. Resumen separado

### 5.1 Qué se puede decir ya

- Parece haber **origen compartido** en `ABDSharedAssets/abdbank/` y **materialización local** en `ABDMS2000/WebUI/abdbank/`.
- Los dos `index.html` existen y **no son idénticos en bytes ni en tamaño**:
  - `ABDSharedAssets/abdbank/index.html`: `68d345ebb5fed6a3dd23968e533717349ba191df3fb3565f7a91f985f294cbd1` (51566 bytes)
  - `ABDMS2000/WebUI/abdbank/index.html`: `10155b222a14e4520d99884a28e4c97f037b57de8106db0108bb5413607dfedb` (51244 bytes)
- En esos dos `index.html` la diferencia concreta visible es el importmap de vendor:
  - origen: `./dexie/...`, `./jszip...`, `./FileSaver...`
  - materialización: `./vendor/dexie/...`, `./vendor/jszip...`, `./vendor/FileSaver...`
- Parecen idénticos o muy parecidos estos archivos entre origen y materialización:
  - `app.js`
  - `BankManagerModal.js`
  - `registry.gen.js`
- Hay **otra diferencia real** además del `index.html`:
  - `buildVersion.js`: versión/build/timestamp/commit distintos.
- El comentario del propio `index.html` parece explicar que las rutas deben ir **sin** prefijo `vendor/`, lo que sugiere que la diferencia en la materialización no está explicada solo por el HTML.
- Parece que la resolución de `bankwebui://` y `abdbank/index.html` en `ABDMS2000` depende de:
  - `Source/Plugin/PluginEditor_ResourceProvider.cpp`
  - `CMakeLists.txt`
  - `WebUI/vite.build.config.js`
  - los scripts de sync
  - y el modal que resuelve la URL del iframe.

### 5.2 Qué sigue pendiente

- Confirmar si la diferencia del importmap es intencional en `ABDMS2000` o es deriva respecto al origen.
- Confirmar qué ruta de vendor usa realmente el provider/Vite en cada entorno.
- Confirmar si `sync_bankmanager.js` puede convertir rutas deliberadamente o si debería mantener idéntico el HTML.
- Confirmar si `buildVersion.js` distinto es correcto o es una materialización desactualizada.
- Confirmar si `ABDMS2000/WebUI/abdbank/src/styles/` vacío es correcto o le falta contenido.

### 5.3 Qué hay que tener cuidado

- La diferencia más peligrosa si se unificaran archivos sin revisar es la del importmap de vendor en `index.html`, porque puede afectar a cómo el embebido resuelve `dexie`, `jszip` y `file-saver`.
- `buildVersion.js` no rompe la carga embebida, pero puede crear confusión entre versión de origen y versión de materialización.
- `app.js`, `BankManagerModal.js` y `registry.gen.js`, en este momento, no son la diferencia de riesgo inmediato.

---

## 6. Estado de los hashes y lecturas pendientes

### 6.1 Hashes confirmados en este turno

Conforme a lo revisado hasta ahora:

- `app.js`:
  - `ABDSharedAssets/abdbank/src/app.js`: **3FF1249C90C1F4426459DDF3E8A7E9CDDB0C7EAB5F6F51446DF3A0655F449598**
  - `ABDMS2000/WebUI/abdbank/src/app.js`: **3FF1249C90C1F4426459DDF3E8A7E9CDDB0C7EAB5F6F51446DF3A0655F449598**
  - Conclusión: idénticos.

- `BankManagerModal.js`:
  - `ABDSharedAssets/abdbank/src/components/BankManagerModal.js`: **FC30B4CA22CA52DCFE58DB2A133AC773503BD396087E727D389F6453B1AD5F6E**
  - `ABDMS2000/WebUI/abdbank/src/components/BankManagerModal.js`: **FC30B4CA22CA52DCFE58DB2A133AC773503BD396087E727D389F6453B1AD5F6E**
  - Conclusión: idénticos.

- `registry.gen.js`:
  - `ABDSharedAssets/abdbank/src/contracts/registry.gen.js`: **324846133A0E82F07911C3A289379947EF9DF4A81AC6AED999E3551C7BBAB7D8**
  - `ABDMS2000/WebUI/abdbank/src/contracts/registry.gen.js`: **324846133A0E82F07911C3A289379947EF9DF4A81AC6AED999E3551C7BBAB7D8**
  - Conclusión: idénticos.

- `buildVersion.js`:
  - `ABDSharedAssets/abdbank/src/contracts/buildVersion.js`: **B2F9C2C54CFD9714991C4061C1837DF8139485C740E3E55BAC65960D496FF8A3**
  - `ABDMS2000/WebUI/abdbank/src/contracts/buildVersion.js`: **51FB4BA3E15D6D14AABEA77D75AB877CF88062CD3F1A46835209BE4E16CA66A6**
  - Conclusión: no idénticos.

- `index.html`:
  - `ABDSharedAssets/abdbank/index.html`: **68D345EBB5FED6A3DD23968E533717349BA191DF3FB3565F7A91F985F294CBD1**
  - `ABDMS2000/WebUI/abdbank/index.html`: **10155B222A14E4520D99884A28E4C97F037B57DE8106DB0108BB5413607DFEDB**
  - Conclusión: no idénticos.

### 6.2 Archivos decisivos de `ABDMS2000` leídos en este turno

Para cerrar la ruta de vendor y la intencionalidad, se han leído en este turno:

- `Source/Plugin/PluginEditor_ResourceProvider.cpp`
- `WebUI/vite.build.config.js`
- `Scripts/sync_bankmanager.js`

---

#### 6.2.1 `Source/Plugin/PluginEditor_ResourceProvider.cpp`

Existe.

Contiene casos y comentarios relevantes:

- maneja `bankwebui://` y parece servir desde la junction `ABDSharedAssets/abdbank`.
- hay precaución explícita para no resolver mal `abdbank/index.html` en los casos de assets.

Extractos relevantes:

```cpp
// Handle bankwebui:// protocol - serve from ABDSharedAssets/abdbank junction
if (url.startsWith("bankwebui://"))
{
    juce::String bankPath = url.substring(12);  // remove "bankwebui://"
    ...
}
...
// IMPORTANT: only apply to assets/ paths to avoid matching abdbank/index.html
...
```

Parece decidir:

- cómo se sirve `bankwebui://` desde la junction `ABDSharedAssets/abdbank`.
- que hay una precaución para no tocar `abdbank/index.html` donde no debe.

---

#### 6.2.2 `CMakeLists.txt`

Existe.

Menciona:

- `bankwebui://` y disk fallback.
- que el modal carga `/abdbank/*` vía disk fallback en `pluginResourceProvider`.
- que parte de lo de `abdbank` no va en el binario.

Extractos relevantes:

```txt
# sirve desde disco (bankwebui:// / disk fallback), asi que ya no se embeben.
...
# bankwebui:// (junction ABDSharedAssets), no van en el binario.
...
# The modal loads /abdbank/* via the disk fallback in pluginResourceProvider.
```

Parece decidir:

- que parte de lo de `abdbank` no va en el binario.
- que el modal carga `/abdbank/*` por disk fallback del provider.

---

#### 6.2.3 `WebUI/vite.build.config.js`

Existe localmente en el repo.

Menciona:

- `bankwebui://` y `assets/images` como junction.
- que esos assets se sirven via `bankwebui://` en nativo, no necesariamente desde el bundle de Vite del mismo modo.

Extractos relevantes:

```txt
 *    (igual que hacia el glob de CMake: se sirven via bankwebui:// en nativo).
...
    // assets/images es una junction (bankwebui:// la sirve en nativo) y se
```

Parece decidir:

- que en el flujo de Vite/build los assets se resuelven/viven de forma compatible con `bankwebui://` en nativo y con junction `assets/images`.

---

#### 6.2.4 `Scripts/sync_bankmanager.js`

Existe localmente en el repo.

Parece ser el script que sincroniza hacia `WebUI/abdbank/`.

Parece decidir:

- qué se copia y de dónde para dejar la copia local en `ABDMS2000`.

---

#### 6.2.5 `Scripts/sync_bankmanager_ui.js`

Existe localmente en el repo.

Parece ser el script que sincroniza UI desde `../ABDBankManager/packages/ui/src/` a `WebUI/src/components/bank/`.

Parece relacionado con el modal del bank manager embebido, no solo con el contenido bancario.

---

### 6.3 Resumen de lecturas clave

Lo que parece salir de estos archivos decisivos es que:

- El provider nativo en `ABDMS2000` parece servir `bankwebui://` desde la junction `ABDSharedAssets/abdbank` y tiene precauciones para `abdbank/index.html`.
- El build/CMake parece tratar `abdbank` como contenido servido desde disco, con fallback del provider.
- `vite.build.config.js` parece tratar los assets de `abdbank` como algo compatible con `bankwebui://` en nativo y con junction `assets/images`.
- Los scripts de sync parecen decidir qué se copia y de dónde.

Por tanto, la ruta de vendor parece **no ser solo el HTML**, sino una cadena de decisiones de servidor/build/sync.

---

## 7. Qué se necesitaría para cerrar con certeza

1. Confirmar qué ruta de vendor usa el provider y Vite en cada entorno.
2. Confirmar si la diferencia de vendor en `index.html` es compatible con ese provider/Vite.
3. Confirmar si `sync_bankmanager.js` debe mantener idéntico el HTML o está permitido adaptarlo.
4. Confirmar si `buildVersion.js` de la materialización debe re-sincronizarse o mantenerse congelado.
5. Confirmar si `src/styles/` vacío en la materialización es correcto.

---

## 8. Qué significa esto para simplificar o consolidar

Hasta aquí, la conclusión práctica es que no se puede cerrar “todo idéntico” ni “todo deriva” sin antes ver la ruta de vendor real. Lo que sí se puede decir es que:

- el problema principal parece ser **un par de archivos con diferencias puntuales**, no un espejo total sin motivo,
- la diferencia de `index.html` es la más importante,
- y la diferencia de `buildVersion.js` es la segunda.

Si la ruta de vendor se confirma, entonces se puede decidir si:

- la materialización mantiene su propio `index.html` por adaptación,
- o si se puede alinear al origen sin romper la carga embebida.

---

## 9. Estado del documento

Este documento es **cierre parcial**, no cierre final ejecutado. Está listo para decisión posterior y para completarse cuando haya:

- hashes explícitos de `app.js` en los dos lados,
- hash explícito de `BankManagerModal.js` si se quiere,
- hash explícito de `registry.gen.js` si se quiere,
- hash explícito de `index.html` y `buildVersion.js` en los dos lados,
- y lectura/locución de los archivos decisivos de `ABDMS2000`.
