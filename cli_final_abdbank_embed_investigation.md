Objetivo del trabajo
- Cerrar cómo se resuelve realmente la página embebida del bank manager y sus rutas de vendor en ABDMS2000.
- Confirmar si la diferencia entre ABDSharedAssets/abdbank/index.html y ABDMS2000/WebUI/abdbank/index.html es compatible, intencional o deriva.
- Identificar qué ruta usa el ResourceProvider, qué ruta usa Vite, y qué implica para el consumo embebido.
- Listar y revisar el estado de ABDMS2000/WebUI/abdbank/src/styles porque parece una diferencia estructural real.

Rutas base
- Origen compartido: D:\desarrollos\ABDSynths\ABDSharedAssets\abdbank
- Materialización local en ABDMS2000: D:\desarrollos\ABDSynths\ABDMS2000\WebUI\abdbank

Lo primero que debe confirmar el CLI
1. Confirmar que existen estas dos rutas como directorios:
   - D:\desarrollos\ABDSynths\ABDSharedAssets\abdbank
   - D:\desarrollos\ABDSynths\ABDMS2000\WebUI\abdbank
2. Para cada una, confirmar:
   - nombre exacto
   - si es carpeta normal, acceso directo, symlink, junction o cualquier otra cosa especial
   - si es enlace o acceso directo, indica el destino real si se puede obtener
3. Si alguna ruta no existe, dímelo explícitamente y no continuar asumiendo.

Comparar index.html lado a lado
Lee en paralelo:
- D:\desarrollos\ABDSynths\ABDSharedAssets\abdbank\index.html
- D:\desarrollos\ABDSynths\ABDMS2000\WebUI\abdbank\index.html

Para cada uno, extrae y reporta:
- importmap completo
- tema por defecto
- comentarios sobre vendor, basename, dist, embebido, y sobre por qué las rutas van con o sin prefijo
- cualquier referencia a:
  - bankwebui
  - abdbank
  - vendor
  - styles
  - dist
  - resource provider
  - basename
- url de CSS /styles/... que aparezcan en el head, si las hay

Luego, reporta diferencias reales entre ambos, no opiniones. Ejemplo de lo que pido:
- si el importmap es idéntico o no
- si cambia el prefijo vendor en alguna dependencia
- si cambia el tema
- si cambia el comentario sobre cómo se sirve en el mundo embebido
- si cambia cualquier ruta relevante

Comparar app.js por contenido real
Lee:
- D:\desarrollos\ABDSynths\ABDSharedAssets\abdbank\src\app.js
- D:\desarrollos\ABDSynths\ABDMS2000\WebUI\abdbank\src\app.js

Haz lo siguiente:
- calcula hash SHA256 de cada uno
- reporta ambos hashes
- indica si son idénticos o no
- si no son idénticos, indica:
  - tamaño de cada uno
  - si la diferencia parece metadata, versión, build, comentarios, o contenido real
  - al menos una diferencia concreta visible si la hay

Comparar buildVersion.js
Lee:
- D:\desarrollos\ABDSynths\ABDSharedAssets\abdbank\src\contracts\buildVersion.js
- D:\desarrollos\ABDSynths\ABDMS2000\WebUI\abdbank\src\contracts\buildVersion.js

Para cada uno, reporta:
- versión
- buildNumber
- buildTimestamp
- gitCommit
- si existen ambos archivos
- si son idénticos o no
- si no son idénticos, qué campo cambia y cuál parece más reciente

Comparar BankManagerModal.js en los dos lados
Lee:
- D:\desarrollos\ABDSynths\ABDSharedAssets\abdbank\src\components\BankManagerModal.js
- D:\desarrollos\ABDSynths\ABDMS2000\WebUI\abdbank\src\components\BankManagerModal.js

Para cada uno, reporta:
- si ambos existen
- si parecen idénticos en:
  - encabezado/comentario
  - función resolveDefaultIframeSrc
  - función createOverlayFocusContract
  - clase BankManagerModal
  - cualquier cadena importante como ids, clases, o rutas
- si hay diferencias, descríbelas brevemente

Comparar registry.gen.js en los dos lados
Lee:
- D:\desarrollos\ABDSynths\ABDSharedAssets\abdbank\src\contracts\registry.gen.js
- D:\desarrollos\ABDSynths\ABDMS2000\WebUI\abdbank\src\contracts\registry.gen.js

Para cada uno, reporta:
- si ambos existen
- si parecen idénticos o no
- si no son idénticos, qué campos o valores parecen distintos

Listar y revisar styles en ABDMS2000
Lee:
- D:\desarrollos\ABDSynths\ABDMS2000\WebUI\abdbank\src\styles

Reporta:
- si existe
- si tiene archivos o subcarpetas
- qué hay dentro, con nombres
- si parece contenido propio de ABDMS2000 o algo que debería venir de otro lado

Buscar cómo se consume el bank manager embebido en ABDMS2000
Busca en:
- D:\desarrollos\ABDSynths\ABDMS2000

Las siguientes expresiones de búsqueda, con contexto breve en cada caso:
- bankwebui://
- abdbank/index.html
- abdbank/root.html
- bankwebui
- abdbank vendor
- abdbank embed
- bank manager modal
- iframe
- ResourceProvider
- sync_bankmanager.js
- sync_bankmanager_ui.js
- vendor/styles
- /styles/tokens.css
- vite.build.config.js
- bankwebui://index.html
- fallback

Para cada hallazgo relevante, reporta:
- ruta del archivo
- línea o contexto breve
- qué parece hacer la referencia:
  - carga del iframe
  - resolución de vendor
  - sync
  - build
  - servidor embebido
  - otra cosa

Prioridad especial en estas rutas de ABDMS2000 si existen:
- D:\desarrollos\ABDSynths\ABDMS2000\Source\Plugin\PluginEditor_ResourceProvider.cpp
- D:\desarrollos\ABDSynths\ABDMS2000\Source\Plugin\PluginEditor_ResourceProvider.h
- D:\desarrollos\ABDSynths\ABDMS2000\CMakeLists.txt
- D:\desarrollos\ABDSynths\ABDMS2000\WebUI\vite.build.config.js
- D:\desarrollos\ABDSynths\ABDMS2000\WebUI\src\contracts\hostModel.js
- D:\desarrollos\ABDSynths\ABDMS2000\WebUI\src\components\bank\BankManagerModal.js
- D:\desarrollos\ABDSynths\ABDMS2000\WebUI\app.js
- D:\desarrollos\ABDSynths\ABDMS2000\Scripts\sync_bankmanager.js
- D:\desarrollos\ABDSynths\ABDMS2000\Scripts\sync_bankmanager_ui.js
- D:\desarrollos\ABDSynths\ABDMS2000\start.bat
- D:\desarrollos\ABDSynths\ABDMS2000\build.bat

Extrae de estos archivos lo que parezca decisivo:
- qué ruta usa el ResourceProvider para servir bankwebui://
- qué ruta usa para servir o resolver abdbank/index.html
- si hay precauciones explícitas para evitar colisión con el index.html del synth
- cómo se mencionan vendor, styles, dist, junction, basename, o bankwebui en vite.build.config.js
- qué mecanismo parece decidir si la página embebida se sirve desde disco, desde origen compartido, o desde copia local

Revisar referencias en este repo actual también
Busca en:
- D:\desarrollos\ABDSynths\ABDBankManager

Las siguientes expresiones de búsqueda, con contexto breve:
- resolveDefaultIframeSrc
- abdbank/index.html
- bankwebui
- abdbank modal
- sync_contracts
- build_contracts_web
- build_core_web
- build_contractRegistry_web
- build_webui
- vite.config.js

Reporta especialmente:
- dónde se define resolveDefaultIframeSrc
- a qué URL apunta por defecto
- si hay referencias a bankwebui://
- qué scripts generan o sincronizan lo relacionado con la WebUI del bank manager

Decisión o resumen final que pido al CLI
Al final, reporta un resumen concreto con estas preguntas respondidas:

1. ¿Cuál parece ser el origen compartido real de la WebUI embebida del bank manager?
2. ¿Cuál parece ser la materialización local usada por ABDMS2000?
3. ¿Son idénticos app.js, BankManagerModal.js y registry.gen.js entre origen y materialización?
4. ¿En qué difieren realmente index.html y buildVersion.js?
5. ¿Parece que la diferencia de vendor en index.html es intencional o deriva?
6. ¿Qué archivo parece decidir cómo se sirve bankwebui:// y abdbank/index.html en ABDMS2000?
7. ¿Qué archivos habría que revisar antes de simplificar, consolidar o modificar algo?
8. ¿Hay alguna diferencia que pueda romper la carga embebida si se unificaran los archivos sin tener cuidado?

Regla importante
- No inventar nada.
- Si un archivo no existe, decírmelo explícitamente.
- Si algo no se puede leer, decírmelo también.
- Distinguir claramente entre lo que está en disco y lo que es una inferencia.
- Si un hash o una comparación no se puede hacer, reportarlo como pendiente.

---

Cierre final — lo que ya se puede decir

- Parece haber **origen compartido** en `ABDSharedAssets/abdbank/` y **materialización local** en `ABDMS2000/WebUI/abdbank/`.
- Parecen idénticos o muy parecidos estos archivos entre origen y materialización:
  - `app.js`,
  - `BankManagerModal.js`,
  - `registry.gen.js`.
- Hay **dos diferencias reales** entre origen y materialización:
  - `index.html`: diferencia en el importmap de vendor (con/sin prefijo `vendor/`).
  - `buildVersion.js`: versión/build/timestamp/commit distintos.
- El comentario del propio `index.html` parece explicar que las rutas deben ir sin prefijo `vendor/`, lo que sugiere que la diferencia en la materialización no está explicable solo con el HTML.
- Parece que la resolución de `bankwebui://` y `abdbank/index.html` en `ABDMS2000` depende de:
  - `Source/Plugin/PluginEditor_ResourceProvider.cpp`,
  - `CMakeLists.txt`,
  - `WebUI/vite.build.config.js`,
  - los scripts de sync,
  - y el modal que resuelve la URL del iframe.

Cierre final — lo que aún depende del provider/Vite

- No está confirmado todavía si la diferencia del importmap es intencional en `ABDMS2000` o es deriva respecto al origen.
- No está confirmado qué ruta de vendor usa realmente el provider/Vite en cada entorno.
- No está confirmado si `sync_bankmanager.js` puede convertir rutas deliberadamente o si debería mantener idéntico el HTML.
- No está confirmado si `buildVersion.js` distinto es correcto o es una materialización desactualizada.
- No está confirmado si `ABDMS2000/WebUI/abdbank/src/styles/` vacío es correcto o le falta contenido.

Cierre final — qué hay que tener cuidado

- La diferencia más peligrosa si se unificaran archivos sin revisar es la del importmap de vendor en `index.html`, porque puede afectar a cómo el embebido resuelve `dexie`, `jszip` y `file-saver`.
- `buildVersion.js` no rompe la carga embebida, pero puede crear confusión entre versión de origen y versión de materialización.
- `app.js`, `BankManagerModal.js` y `registry.gen.js`, en este momento, no son la diferencia de riesgo inmediato.

Cierre final — qué se necesitaría cerrar antes de tocar nada

1. Confirmar qué ruta de vendor usa el provider y Vite en cada entorno.
2. Confirmar si la diferencia de vendor en `index.html` es compatible con ese provider/Vite.
3. Confirmar si `sync_bankmanager.js` debe mantener idéntico el HTML o está permitido adaptarlo.
4. Confirmar si `buildVersion.js` de la materialización debe re-sincronizarse o mantenerse congelado.
5. Confirmar si `src/styles/` vacío en la materialización es correcto.

Cierre final — qué sigue pendiente

- Ejecutar la investigación del provider/Vite para confirmar la ruta de vendor y la compatibilidad del importmap.
- Confirmar si la diferencia en `index.html` es intencional o deriva.
- Confirmar si `buildVersion.js` y `src/styles/` son correctos tal como están.
- Decidir, con esa confirmación, si hay que reducir `ABDMS2000/WebUI/abdbank/` como copia completa o si se mantiene como materialización local con diferencias justificadas.

---

Documento final autocontenido

El documento final con lo que ya se puede decir y lo que sigue pendiente está en [BANK_MANAGER_EMBED_CLOSURE.md](BANK_MANAGER_EMBED_CLOSURE.md).
