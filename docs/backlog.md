# Backlog de MXVI Design System

Revisión del issue #14 del 30 de noviembre de 2026 sobre `f85185b`, según el [alcance y checklist del MVP](./vision.md). El README cubre instalación, arranque y pruebas. El proyecto ya cuenta con un punto de entrada y suites automatizadas.

## Preparación para producción

El estado sigue en `productionReady: false`. Los entregables principales están presentes. Quedan pendientes la compilación estándar en el ejecutor Windows, la reutilización offline de ejemplos del catálogo y las actualizaciones de dependencias ya planificadas.

| Área | Resultado |
| --- | --- |
| Instalación y pruebas | En Windows, `npm ci` pasó en una carpeta aislada con Node.js 22.23.5 y npm 11.20.0. Las 24 pruebas de Node pasaron con 22.23.5 y 26.13.0. Pasaron `docs:check` (40 documentos), `typecheck`, la suite de traza en Chromium (4 pruebas) y la del catálogo (11, incluida la regresión de foco de #12). |
| Catálogo e implementación web | En [Pages](https://moibaldenegro.github.io/mxvi-design-system/), Chromium encontró «Botones» con la búsqueda local, verificó `.mx-button` y la carga de `mxvi/mxvi.css` en el iframe, y abrió el ejemplo React. `tokens:check` y `site:check` confirmaron 67 tokens y 40 archivos. El caso de hoja ausente produjo `ENOENT` y código 1, conforme a la corrección de #5. |
| Plataformas y Terminal | Pages sirvió las cuatro guías y las vistas previas del monitor y el selector. `status --json` devolvió métricas desde el repositorio. La suite de distribución ejecutó la CLI desde el ZIP recién generado. La prueba interactiva de `watch` en una TTY de 80 × 24 consta en #7. |
| Contexto y descargas | Pages sirvió la portada, la visión, el Markdown crudo, los seis archivos `llms*.txt`, las instrucciones de agente, CSS, JS, tokens, fuente Geist y cinco ZIP. Se inspeccionaron las entradas de los cinco ZIP publicados. El ZIP Web local contiene doce páginas con ejemplos que apuntan a recursos exclusivos de Pages, ausentes del ZIP. |
| Compilación y arranque locales | Con Node.js 26.13.0 y base de Pages, `npm run build` preparó los artefactos y salió con código 1. Con Node.js 22.23.5 y la misma base, VitePress falló en `build`, `dev` y `preview` con `Cannot read directory "../../../..": Acceso denegado` y `Could not resolve` para `docs/.vitepress/config.mts`. El fallo está registrado desde #4. El despliegue accesible en Pages sirve los cuatro recursos gráficos restaurados en #13 con los mismos bytes que el clon. Queda pendiente contrastar la compilación estándar en Windows y en una ejecución nueva de Ubuntu. |
| Dependencias y avisos de licencia | La auditoría registró 1 hallazgo alto y 9 moderados en las cadenas de desarrollo ya planificadas. `npm audit --omit=dev` devolvió cero. Los cinco ZIP publicados incluyen MIT, SIL OFL 1.1 de Geist y el inventario de terceros. El sitio publica los mismos avisos y la suite de distribución coteja los avisos generados con sus fuentes. |

## Trabajo pendiente en orden

El fallo de compilación y las tres cadenas de dependencias conservan el alcance registrado en #7. En #14 se propone únicamente el fallo de reutilización offline.

### 1. Restablecer la compilación y el arranque local en Windows

**p1 · bug · constructor.** En el ejecutor Windows del issue #7, VitePress falla al cargar `docs/.vitepress/config.mts` con `Cannot read directory "../../../..": Acceso denegado`. La revisión #4 registró el mismo fallo de compilación.

- Reproducir con Node.js 22 y registrar los resultados en el ejecutor restringido, en Windows estándar y en Ubuntu con la ruta base de Pages. Identificar si el fallo depende de los permisos del ejecutor o de la configuración del repositorio.
- Corregir la causa en el repositorio si el fallo es del proyecto. Si es exclusivo del ejecutor, documentar un procedimiento comprobado para ese caso.
- Demostrar que `npm run dev`, `npm run build` y `npm run preview` completan sus comprobaciones en los entornos compatibles. Validar la portada, `/vision` y el CSS bajo la base correspondiente y detener los servidores al terminar.

### 2. Hacer reutilizables sin conexión los ejemplos del catálogo web

**p1 · bug · constructor · #14.** Detectado en #14 al comparar los bloques `html preview` de `catalog/` con las entradas del ZIP Web recién generado. Doce páginas, entre ellas Botones, Perfil y Comparador de imágenes, referencian `/mxvi/assets/examples/`, una carpeta servida en Pages y excluida de los ZIP. `docs/.vitepress/mx-preview.ts` reutiliza esas rutas en las pestañas de código.

- Verificar que todas las referencias a imágenes y símbolos en los ejemplos reutilizables de las doce páginas resuelven con el ZIP completo y el ZIP Web extraídos, sin solicitudes externas, o que cada ejemplo indica cómo aportar un recurso propio sin dejar referencias rotas.
- Verificar que las vistas previas de Pages conservan los logotipos e imágenes introducidos por #13 y que `mxvi/assets/examples/` queda fuera de los cinco ZIP.
- Añadir una prueba de distribución que compruebe las rutas y los IDs SVG contra el contenido de los ZIP. Ejecutar `npm test` y `npm run test:catalog:browser`.

### 3. Resolver los avisos de Vite y esbuild en el entorno de desarrollo

**p1 · chore · constructor.** `npm audit` señala Vite 5.4.21 y esbuild 0.21.5 en la cadena de VitePress 1.6.4, con un hallazgo alto. El informe carece de una actualización automática para esa cadena.

- Actualizar la cadena a versiones compatibles con las correcciones y comprobar que `npm audit --json` deja de señalar Vite y esbuild. Si la combinación compatible sigue pendiente, documentar el bloqueo técnico y verificar una mitigación concreta para el entorno de desarrollo.
- Pasar `npm test`, `npm run typecheck` y `npm run build`. Verificar búsqueda local, pestañas del catálogo y estilos del iframe en la vista previa con la ruta base de Pages.

### 4. Actualizar la cadena de Archiver que genera los ZIP

**p2 · chore · constructor.** `npm audit` detectó avisos moderados de `glob` y `minimatch` en la cadena de Archiver 7.0.1.

- Actualizar Archiver y comprobar que `npm audit --json` deja de señalar la cadena de generación de ZIP.
- Ejecutar `npm run docs:prepare`, comprobar la integridad y las entradas obligatorias del ZIP completo y los cuatro de plataforma, y ejecutar `status --json` desde el ZIP Terminal extraído.

### 5. Actualizar vue-tsc para retirar su dependencia afectada de minimatch

**p2 · chore · constructor.** `npm audit` detectó un aviso moderado de `minimatch` a través de `@vue/language-core` en vue-tsc 2.2.12.

- Actualizar vue-tsc a una versión compatible con el stack del sitio y comprobar que `npm audit --json` deja de señalar esa cadena.
- Ejecutar `npm run typecheck` y `npm test` con Node.js 22.

## Trabajo completado

- #5 corrigió el código de salida de `tokens:check` en Windows. #6 documentó el alcance y checklist de salida.
- #8 incorporó los avisos de licencia a Pages y los cinco ZIP. #9 sustituyó del sprite empaquetado los recursos pendientes de autorización y documentó las equivalencias.
- #10 añadió el comparador de imágenes, el explorador, la fila CLI y el selector TUI de tokens.
- #12 restauró el foco visible del selector de lenguaje y añadió la prueba de Chromium.
- #13 recuperó las imágenes y los logotipos históricos en las demos de Pages. Los ZIP siguen distribuyendo el sprite canónico.
