# Backlog de MXVI Design System

Revisión del issue #19 del 2 de diciembre de 2026 sobre `0540069`, según el [alcance y checklist del MVP](./vision.md). El README cubre instalación, arranque y pruebas. El proyecto ya cuenta con un punto de entrada y suites automatizadas.

## Preparación para producción

El estado sigue en `productionReady: false`. Los entregables del MVP están presentes en el repositorio. Apariencia pasó en Pages sobre el despliegue de #19. Quedan por verificar la compilación estándar local y la primera ejecución del workflow con las comprobaciones de #20. La auditoría registró un aviso crítico de desarrollo para `cross-spawn`.

| Área | Resultado |
| --- | --- |
| Instalación y pruebas | `npm ci` pasó en una carpeta aislada con Node.js 26.13.0 y npm 11.20.0. Pasaron 27 pruebas de Node con 22.23.5 y 26.13.0, `docs:check` (42 documentos), `typecheck`, la traza en Chromium (4 pruebas) y el catálogo (14 pruebas). |
| Catálogo e implementación web | #14 verificó la búsqueda local de «Botones», `.mx-button`, la hoja `mxvi/mxvi.css` en el iframe y la pestaña React. En #19, `tokens:check` y `site:check` confirmaron 67 tokens y 40 archivos. La comprobación de una hoja ausente devolvió `ENOENT` y código 1. Las pruebas locales aprobaron la persistencia y sincronización de temas. La navegación publicada de «Botones» mostró dos iframes y ningún enlace «Apariencia». |
| Plataformas y Terminal | Pages devolvió HTTP 200 para las cuatro guías y la vista previa del monitor. `status --json` devolvió métricas desde el repositorio. La suite de distribución ejecutó la CLI desde el ZIP recién generado. La prueba interactiva de `watch` en una TTY de 80 × 24 consta en #7. |
| Contexto y descargas | Pages devolvió HTTP 200 para portada, visión, Markdown crudo, seis archivos `llms*.txt`, instrucciones de agente, paquete web y cinco ZIP con firma ZIP. La revisión #16 inspeccionó los avisos en los ZIP publicados. La suite local de #19 comprobó integridad, licencias y referencias del catálogo en los ZIP generados. [GitHub Pages](https://moibaldenegro.github.io/mxvi-design-system/) |
| Compilación y arranque locales | `npm run build` con Node.js 22.23.5 y base de Pages generó los recursos y salió con código 1. VitePress emitió `Cannot read directory "../../../..": Acceso denegado` y `Could not resolve` para `docs/.vitepress/config.mts`. #14 registró ese error también en `dev` y `preview`. Sigue pendiente el contraste en Windows estándar y en una ejecución nueva de Ubuntu. |
| Dependencias | `npm audit --json` registró 1 aviso crítico, 1 alto y 9 moderados. El crítico afecta a `cross-spawn@7.0.6` en la cadena de desarrollo de Archiver. `npm audit --omit=dev --json` devolvió cero hallazgos. [GHSA-ghv9-86vm-4v8m](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) |

## Trabajo pendiente en orden

### 1. Publicar y verificar el selector de Apariencia en GitHub Pages

**#20 · Verificación del 2 de diciembre de 2026.** La consulta de #19 todavía servía HTML sin el enlace «Apariencia» ni el script global de temas. En #20 se observó primero el artefacto de #18 y luego el de #19. Ambos incluían el enlace y el script. El despliegue de #19 pasó en la ejecución [46949784315](https://github.com/MoiBaldenegro/mxvi-design-system/actions/runs/46949784315). El `Last-Modified` de la respuesta fue `19:17:46 GMT` y el Markdown de arquitectura publicado coincidió con el del commit `027c89bb044c6d5ceaa5a13456842cfd87e16c25`.

- **Chromium pasó en Pages.** Desde «Botones» se abrió «Apariencia», se eligió Invertido y se regresó a «Botones». Tras recargar, el documento y sus dos iframes tenían `data-mx-theme="inverted"`. [Botones en GitHub Pages](https://moibaldenegro.github.io/mxvi-design-system/catalog/atoms/buttons)
- El workflow de #20 ejecuta el recorrido con Node.js 22 y base `/mxvi-design-system/` antes de subir el artefacto. Después de desplegar, repite la prueba y registra la URL, el SHA servido y el resultado en el resumen. La primera ejecución de estos pasos queda a cargo de la publicación de la fábrica.

### 2. Actualizar cross-spawn a una versión corregida en el lockfile

**p1 · chore · constructor · #19.** `npm explain cross-spawn` identifica `cross-spawn@7.0.6` a través de `foreground-child`, `glob` y `archiver-utils`. La versión corregida en la rama 7 es `7.1.0`. El cambio se limita a la resolución transitiva de `cross-spawn`; la actualización de Archiver de #7 sigue cubriendo los avisos de `glob` y `minimatch`. [GHSA-ghv9-86vm-4v8m](https://github.com/advisories/GHSA-ghv9-86vm-4v8m)

- Ejecutar `npm ci` con el lockfile actualizado y comprobar con `npm ls cross-spawn --all` que las versiones de la rama 7 son `7.1.0` o posteriores. En `npm audit --json`, comprobar que ya no aparece `GHSA-ghv9-86vm-4v8m`.
- Ejecutar `npm test` con Node.js 22 y comprobar que pasa la prueba de distribución de los cinco ZIP. Registrar el resultado en Windows.

### 3. Restablecer la compilación y el arranque local en Windows

**p1 · bug · constructor.** En el ejecutor Windows del issue #7, VitePress falla al cargar `docs/.vitepress/config.mts` con `Cannot read directory "../../../..": Acceso denegado`. La revisión #4 registró el mismo fallo de compilación.

- Reproducir con Node.js 22 y registrar los resultados en el ejecutor restringido, en Windows estándar y en Ubuntu con la ruta base de Pages. Identificar si el fallo depende de los permisos del ejecutor o de la configuración del repositorio.
- Corregir la causa en el repositorio si el fallo es del proyecto. Si es exclusivo del ejecutor, documentar un procedimiento comprobado para ese caso.
- Demostrar que `npm run dev`, `npm run build` y `npm run preview` completan sus comprobaciones en los entornos compatibles. Validar la portada, `/vision` y el CSS bajo la base correspondiente y detener los servidores al terminar.

### 4. Resolver los avisos de Vite y esbuild en el entorno de desarrollo

**p1 · chore · constructor.** `npm audit` señala Vite 5.4.21 y esbuild 0.21.5 en la cadena de VitePress 1.6.4, con un hallazgo alto. El informe carece de una actualización automática para esa cadena.

- Actualizar la cadena a versiones compatibles con las correcciones y comprobar que `npm audit --json` deja de señalar Vite y esbuild. Si la combinación compatible sigue pendiente, documentar el bloqueo técnico y verificar una mitigación concreta para el entorno de desarrollo.
- Pasar `npm test`, `npm run typecheck` y `npm run build`. Verificar búsqueda local, pestañas del catálogo y estilos del iframe en la vista previa con la ruta base de Pages.

### 5. Actualizar la cadena de Archiver que genera los ZIP

**p2 · chore · constructor.** `npm audit` detectó avisos moderados de `glob` y `minimatch` en la cadena de Archiver 7.0.1.

- Actualizar Archiver y comprobar que `npm audit --json` deja de señalar los avisos de `glob` y `minimatch` en la cadena de generación de ZIP.
- Ejecutar `npm run docs:prepare`, comprobar la integridad y las entradas obligatorias del ZIP completo y los cuatro de plataforma, y ejecutar `status --json` desde el ZIP Terminal extraído.

### 6. Actualizar vue-tsc para retirar su dependencia afectada de minimatch

**p2 · chore · constructor.** `npm audit` detectó un aviso moderado de `minimatch` a través de `@vue/language-core` en vue-tsc 2.2.12.

- Actualizar vue-tsc a una versión compatible con el stack del sitio y comprobar que `npm audit --json` deja de señalar esa cadena.
- Ejecutar `npm run typecheck` y `npm test` con Node.js 22.

## Trabajo completado

- #5 corrigió el código de salida de `tokens:check` en Windows. #6 documentó el alcance y checklist de salida.
- #8 incorporó los avisos de licencia a Pages y los cinco ZIP. #9 sustituyó del sprite empaquetado los recursos pendientes de autorización y documentó las equivalencias.
- #10 añadió el comparador de imágenes, el explorador, la fila CLI y el selector TUI de tokens.
- #12 restauró el foco visible del selector de lenguaje y añadió la prueba de Chromium.
- #13 recuperó las imágenes y los logotipos históricos en las demos de Pages. Los ZIP siguen distribuyendo el sprite canónico.
- #15 hizo reutilizables sin conexión los ejemplos de las doce páginas detectadas en #14. Las pestañas y el Markdown descargable usan recursos locales del paquete. Pages conserva los recursos históricos de las demos.
- #17 añadió paletas web y un selector reutilizable. #18 integró la preferencia en el sitio y las vistas previas del catálogo, con pruebas de Chromium sobre el código fuente.
