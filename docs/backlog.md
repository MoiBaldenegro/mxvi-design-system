# Backlog de MXVI Design System

Revisión del issue #23 del 2 de diciembre de 2026 sobre `5f11b87`, según el [alcance y checklist del MVP](./vision.md). Los entregables del MVP están implementados. El README explica la instalación, el arranque y las pruebas. La revisión mantiene `productionReady: false` por el fallo de arranque y compilación en el ejecutor Windows y los avisos pendientes de dependencias de desarrollo.

## Evidencia de salida

| Área | Resultado |
| --- | --- |
| Instalación y pruebas | En Windows x64, `npm ci` pasó en un directorio aislado con Node.js 22.23.5 y npm 10.9.11. Pasaron las 27 pruebas de Node.js, `typecheck`, la traza en Chromium a 1440, 390 y 320 px y las 14 pruebas del catálogo. `docs:check` validó 42 documentos. |
| Catálogo e implementación web | En Pages, la búsqueda local encontró «Botones» y se comprobó la pestaña React y la carga de `mxvi/mxvi.css` con `.mx-button` en la vista previa. `tokens:check` y `site:check` confirmaron 67 tokens y 40 archivos sincronizados. La ruta local de tokens ausente devolvió `ENOENT` y código 1. |
| Plataformas y Terminal | Las cuatro guías y la vista previa del monitor respondieron con HTTP 200 en Pages. `status --json` devolvió métricas desde el repositorio y la prueba de distribución ejecutó la CLI desde el ZIP recién generado. #7 comprobó `watch` en una TTY de 80 × 24, incluida la restauración al salir con `q`. |
| Contexto y descargas | Pages sirvió la portada, la visión, el Markdown crudo, los seis archivos `llms*.txt`, las instrucciones de agente y los recursos web. Los cinco ZIP publicados incluían sus guías o visión, el paquete web y los avisos MIT, OFL y de terceros. La prueba local verificó la integridad de los cinco ZIP y la distribución de los avisos. |
| Despliegue | Pages sirvió el SHA `5f11b87d9197cca0107aa0554ed1a9c6d87ec144`. La prueba publicada de Chromium aprobó la persistencia de Invertido y Pantone 2027 al navegar y recargar «Botones» con sus dos iframes. El workflow de #20 comprueba Apariencia antes y después de publicar. [Sitio de GitHub Pages](https://moibaldenegro.github.io/mxvi-design-system/) |
| Compilación y arranque locales | Con Node.js 22.23.5 y base de Pages, `npm run build` completó `docs:prepare` y salió con código 1 al resolver `docs/.vitepress/config.mts`. VitePress informó `Cannot read directory "../../../..": Acceso denegado` y `Could not resolve` para la configuración. Las entradas `dev` y `preview` de VitePress reprodujeron el mismo fallo antes de servir HTTP. Queda pendiente verificar el procedimiento en Windows estándar y contrastar la compilación en Ubuntu con Node.js 22. |
| Dependencias | `npm audit --json` salió con código 1 (1 alto, 9 moderados y 0 críticos). Quedan los avisos de las cadenas de Vite/esbuild, Archiver y vue-tsc. `npm audit --omit=dev --json` salió con código 0. |

## Trabajo pendiente en orden

Los cuatro pendientes corresponden al plan registrado en #7. La revisión del #23 confirma que siguen vigentes.

### 1. Restablecer la compilación y el arranque local en Windows

**p1 · bug · constructor · #7.** Contrastar el error de configuración de VitePress en el ejecutor restringido, Windows estándar y Ubuntu con Node.js 22. El diagnóstico debe identificar si el origen está en el proyecto o en los permisos del ejecutor.

- Corregir la causa si pertenece al repositorio. Si el fallo es exclusivo del ejecutor, documentar un procedimiento comprobado para ese entorno.
- Verificar `npm run dev`, `npm run build` y `npm run preview` en los entornos compatibles. Comprobar la portada, `/vision` y el CSS bajo la base correspondiente, y detener los servidores al terminar.

### 2. Resolver los avisos de Vite y esbuild en el entorno de desarrollo

**p1 · chore · constructor · #7.** Actualizar la cadena de VitePress para retirar los avisos de Vite y esbuild. Confirmar el resultado con `npm audit --json`. Si falta una combinación compatible, documentar el bloqueo técnico y verificar una mitigación concreta para el entorno de desarrollo.

- Pasar `npm test`, `npm run typecheck` y `npm run build`. Verificar búsqueda local, pestañas del catálogo y estilos del iframe en la vista previa con la base de Pages.

### 3. Actualizar la cadena de Archiver que genera los ZIP

**p2 · chore · constructor · #7.** Actualizar Archiver y comprobar con `npm audit --json` que desaparecen los avisos de `glob` y `minimatch` de esa cadena.

- Ejecutar `npm run docs:prepare`, comprobar la integridad y las entradas obligatorias del ZIP completo y los cuatro de plataforma, y ejecutar `status --json` desde el ZIP Terminal extraído.

### 4. Actualizar vue-tsc para retirar su dependencia afectada de minimatch

**p2 · chore · constructor · #7.** Actualizar vue-tsc a una versión compatible y comprobar con `npm audit --json` que desaparece el aviso de `minimatch` de la cadena de `@vue/language-core`.

- Ejecutar `npm run typecheck` y `npm test` con Node.js 22.

## Trabajo completado

- #5 corrigió el código de salida de `tokens:check` en Windows. #6 documentó el alcance y checklist de salida.
- #8 incorporó los avisos de licencia a Pages y los cinco ZIP. #9 sustituyó del sprite empaquetado los recursos pendientes de autorización y documentó las equivalencias.
- #10 añadió el comparador de imágenes, el explorador, la fila CLI y el selector TUI de tokens.
- #12 restauró el foco visible del selector de lenguaje y añadió la prueba de Chromium.
- #13 recuperó las imágenes y los logotipos históricos en las demos de Pages. #15 hizo reutilizables sin conexión los ejemplos detectados en #14, con rutas locales e ilustraciones del paquete.
- #17 añadió paletas web y un selector reutilizable. #18 integró la preferencia en el sitio y sus vistas previas.
- #20 verificó la publicación de Apariencia e incorporó la prueba al workflow de Pages. #22 confirmó Aqua Splash como fondo de Pantone 2027 y extendió la prueba publicada a esa paleta.
- #21 fijó `cross-spawn` en 7.1.0. La auditoría del #23 confirmó que el aviso crítico ya no aparece.
