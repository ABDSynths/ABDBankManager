## 10. Inventario concreto, carpeta por carpeta

> Nota: esto es una lectura de estructura y convocatoria, no un dictamen técnico de cada archivo. La columna “certeza” indica si es lectura directa o inferencia.

### 10.1 Sitios que parecen origen único

| Sitio | Qué parece | Por qué | Certeza |
|---|---|---|---|
| `WebUI/` (en este repo) | WebUI principal del bank manager | Contiene `src/app.js` y el árbol completo `src/core`, `src/store`, `src/contracts`, `src/bridge`, `src/ui` | Alta |
| `Source/Contracts/` | Base de contratos/types del bank manager | Parece la capa que alimenta lo generado para la WebUI | Alta |
| `packages/core/` | Origen de la librería core | Parece fuente desde la que se generan los artefactos web | Alta |
| `packages/ui/` | Origen del modal/UI empaquetable | Parece sitio donde vive el modal como paquete | Alta |

**Implicación práctica:** este repo parece tener la capacidad de ser el origen único del bank manager, tanto de la app como de los artefactos que necesita la WebUI.

---

### 10.2 Sitios que parecen copia innecesaria

| Sitio | Qué parece | Por qué | Certeza |
|---|---|---|---|
| `ABDMS2000/WebUI/abdbank/` | WebUI completa del bank manager replicada | Tiene la misma forma de `src/app.js`, `src/core`, `src/store`, `src/contracts`, `src/bridge`, `src/ui` | Media-alta |
| `ABDMS2000/WebUI/abdbank/src/contracts/`, `src/core/`, `src/store/`, `src/bridge/`, `src/ui/` | Subárboles replicados de la app | Parecen copias estructurales, no diferencias intencionadas | Media |
| `ABDMS2000/WebUI/src/components/bank/BankManagerModal.js` | Copia del modal | Parece otro sitio con el mismo modal, en vez de usarlo desde un origen único | Media-alta |
| Copias del modal en varios lados | Mismo modal, varios lugares | Si todas resuelven lo mismo y están separadas, eso multiplica los lugares de cambio | Media |

**Implicación práctica:** el candidato más claro a reducir es `ABDMS2000/WebUI/abdbank/` como espejo completo, y las copias de modal aparte.

---

### 10.3 Sitios que pueden tener razón de ser materialización obligada

| Sitio | Qué parece | Por qué | Certeza |
|---|---|---|---|
| La página que entra en el iframe | Página embebida del bank manager | Es lo que carga el iframe desde el host/embed | Alta |
| El modal que abre el iframe | Componente de apertura del bank manager | Es el punto que resuelve y abre la página embebida | Alta |
| La forma de resolver su URL | Lógica de resolve del iframe | Parece el punto que varía según entorno | Alta |

**Implicación práctica:** puede que estos tres tengan que ser materializados en el sitio de consumo, pero no tienen por qué ser varias copias independientes.

---

### 10.4 Sitios que parecen generados, no copy-paste manual

| Sitio | Qué parece | Por qué | Certeza |
|---|---|---|---|
| Artefactos de contratos web | Archivos generados para la WebUI | Parece salida de build, no sitio de edición manual | Alta |
| Registry web | Descriptor generado | Parece derivado de lo que ya existe | Alta |
| Versiones | Build/version | Parece generado por build | Alta |
| Otros artefactos producidos por build | Cualquier salida de generación | Lo normal es que nazcan del origen y no se editen a mano | Alta |

**Implicación práctica:** si algo es generado, lo razonable es que se actualice desde el origen y no se toque en cada sitio aparte.

---

### 10.5 Qué parece script/synced por métodos distintos

| Qué parece | Por qué es señal de desorden | Certeza |
|---|---|---|
| Hay scripts que copian carpetas enteras | Si además hay otros que generan y otros que sincronizan, el flujo se vuelve múltiple | Alta |
| Hay sincronizaciones de “todo el árbol” | Eso suele ser señal de mantener un segundo sitio completo en vez de un origen+materialización | Media-alta |
| Hay artefactos que parecen editables en más de un lado | Eso suele derivar en cambios paralelos | Media |

**Implicación práctica:** la reducción no tiene que ser “eliminar scripts”, sino “que cada script tenga un único cometido claro y no duplique lo que ya tiene un origen”.

---

### 10.6 Candidatos a consolidar, eliminar o verificar

#### Consolidar en origen único
- La WebUI del bank manager: decidir dónde vive la versión de verdad y que desde ahí se obtenga lo que necesitan los demás.
- El modal y la página embebida: que tengan un solo sitio de verdad, no varias copias separadas.

#### Eliminar o reducir
- `ABDMS2000/WebUI/abdbank/` como copia completa, si efectivamente es un espejo del origen.
- Copias del modal aparte de la versión origen.
- Copias manuales de lo que ya es generado.

#### Verificar antes de tocar
- Si `ABDMS2000/WebUI/abdbank/` es idéntico al origen, o solo parecido.
- Qué entorno(s) consumen el iframe y por qué necesitarían la página materializada.
- Qué scripts tocan qué y cuántos tocan lo mismo desde sitios distintos.

---

## 11. Resumen de prioridades

1. **Origen único primero.**
   - Elegir y dejar claro dónde vive la WebUI del bank manager.
2. **Reducir el espejo más pesado.**
   - Si `ABDMS2000/WebUI/abdbank/` es copia completa, ese es el lugar donde más desorden hay.
3. **Unificar modal y página embebida.**
   - Un solo modal, una sola página de entrada, un solo punto de resolve.
4. **Generado ≠ copiado.**
   - Los artefactos que ya salen de build no deberían vivir como si fueran sitios independientes.
5. **Copias solo donde el entorno lo exija.**
   - Lo demás deja de ser “por si acaso” y se vuelve materialización mínima y justificada.

---

## 12. Qué se necesitaría para pasar de “parece” a “está claro”

Antes de ejecutar cualquier cambio real, lo útil sería confirmar:

- cuál es la versión de verdad de la WebUI del bank manager en este repo,
- si `ABDMS2000/WebUI/abdbank/` es idéntico o no al origen,
- qué sitios consumen el iframe y por qué necesitan la página materializada,
- y qué scripts tocan qué, para no dejar varios caminos haciendo lo mismo.

Eso no es un cambio de código; es solo cerrar la parte de “qué está duplicado y por qué” antes de decidir el orden real de modificación.

---

## 13. Cierre actual con lo que ya se puede decir

Con lo revisado hasta ahora, hay un cierre parcial claro:

### Lo que ya se puede decir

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

### Lo que aún depende del provider/Vite

- No está confirmado todavía si la diferencia del importmap es intencional en `ABDMS2000` o es deriva respecto al origen.
- No está confirmado qué ruta de vendor usa realmente el provider/Vite en cada entorno.
- No está confirmado si `sync_bankmanager.js` puede convertir rutas deliberadamente o si debería mantener idéntico el HTML.
- No está confirmado si `buildVersion.js` distinto es correcto o es una materialización desactualizada.
- No está confirmado si `ABDMS2000/WebUI/abdbank/src/styles/` vacío es correcto o le falta contenido.

### Qué hay que tener cuidado

- La diferencia más peligrosa si se unificaran archivos sin revisar es la del importmap de vendor en `index.html`, porque puede afectar a cómo el embebido resuelve `dexie`, `jszip` y `file-saver`.
- `buildVersion.js` no rompe la carga embebida, pero puede crear confusión entre versión de origen y versión de materialización.
- `app.js`, `BankManagerModal.js` y `registry.gen.js`, en este momento, no son la diferencia de riesgo inmediato.

### Qué se necesitaría cerrar antes de tocar nada

1. Confirmar qué ruta de vendor usa el provider y Vite en cada entorno.
2. Confirmar si la diferencia de vendor en `index.html` es compatible con ese provider/Vite.
3. Confirmar si `sync_bankmanager.js` debe mantener idéntico el HTML o está permitido adaptarlo.
4. Confirmar si `buildVersion.js` de la materialización debe re-sincronizarse o mantenerse congelado.
5. Confirmar si `src/styles/` vacío en la materialización es correcto.

---

## 14. Qué sigue pendiente

- Ejecutar la investigación del provider/Vite para confirmar la ruta de vendor y la compatibilidad del importmap.
- Confirmar si la diferencia en `index.html` es intencional o deriva.
- Confirmar si `buildVersion.js` y `src/styles/` son correctos tal como están.
- Decidir, con esa confirmación, si hay que reducir `ABDMS2000/WebUI/abdbank/` como copia completa o si se mantiene como materialización local con diferencias justificadas.

---

## 15. Documento final de cierre

El documento final autocontenido está en [BANK_MANAGER_EMBED_CLOSURE.md](BANK_MANAGER_EMBED_CLOSURE.md). Este documento estará creado en este repo a continuación.
