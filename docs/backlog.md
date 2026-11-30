# Backlog de MXVI Design System

Revisión del issue #11 del 29 de noviembre de 2026 sobre `25cbef6`, con el [alcance y checklist del MVP](./vision.md) como referencia. El README cubre instalación, arranque y pruebas. El repositorio ya dispone de un proyecto ejecutable y suites automatizadas.

## Preparación para producción

La revisión deja `productionReady: false`. Los entregables del MVP están presentes. Siguen pendientes la compilación local estándar en el ejecutor Windows, el foco visible del selector de lenguaje del catálogo y los avisos de la cadena de desarrollo.

| Área | Resultado |
| --- | --- |
| Instalación y pruebas | En Windows, `npm ci` pasó con Node.js 26.13.0 y npm 11.20.0. `npm test` pasó las 24 pruebas con Node.js 22.23.5 y 26.13.0. Pasaron `docs:check` (40 documentos), `typecheck` y las suites Chromium de traza (4 pruebas) y catálogo (9 pruebas). |
| Catálogo e implementación web | En [Pages](https://moibaldenegro.github.io/mxvi-design-system/), Chromium buscó «Botones», abrió el resultado y verificó `.mx-button` y la carga de `mxvi/mxvi.css` en el iframe. React se activa mediante clic y flecha derecha. El foco de teclado carece de indicador visible. `tokens:check` y `site:check` confirmaron 67 tokens y 40 archivos. La prueba con una hoja ausente devolvió `ENOENT` y código 1. |
| Plataformas y Terminal | Pages sirvió las cuatro guías y ambas vistas previas de Terminal. `node terminal/mxvi.mjs status --json` devolvió métricas desde el repositorio. El issue #7 verificó `status --json` desde el ZIP publicado y que `watch` responde a flecha abajo y restaura la TTY al salir con `q` en 80 × 24. Esta revisión cubrió el selector con flujos simulados y su demo en Chromium. |
| Contexto y distribución | Pages respondió HTTP 200 para `/vision`, `/markdown/vision.md`, los seis archivos `llms*.txt`, las instrucciones de agente, las demos añadidas en #10, los recursos web y los cinco ZIP bajo `/mxvi-design-system/`. La suite comprobó integridad y entradas de los ZIP recién generados. |
| Compilación y arranque locales | El fallo registrado en #4, #7 y #10 se repitió con Node.js 22.23.5 y la base de Pages en el ejecutor Windows. `npm run build` completó la preparación y salió con código 1. Los comandos `dev` y `preview` de VitePress también salieron con código 1 tras la preparación. El error fue `Cannot read directory "../../../..": Acceso denegado`, seguido de `Could not resolve` para `docs/.vitepress/config.mts`. Sigue pendiente el contraste en Windows estándar y en una compilación nueva en Ubuntu. |
| Auditoría de dependencias | El informe del gestor de paquetes registró 1 hallazgo alto y 9 moderados en la cadena de desarrollo, con las mismas cadenas ya planificadas. La auditoría de dependencias de producción devolvió cero. El sitio se distribuye como archivos estáticos. |
| Licencia y distribución | Los avisos MIT y SIL OFL 1.1 de Geist y el inventario de terceros publicados en Pages y en cada ZIP coinciden con los archivos fuente. La [guía de instalación](./catalog/install.md#licencias-y-procedencia) indica dónde consultarlos y documenta las ilustraciones de reemplazo de #9. |

## Trabajo propuesto en orden

La compilación y las tres cadenas de dependencias conservan el alcance planificado en #7. El único issue nuevo de esta revisión es el foco de teclado del catálogo.

### 1. Restablecer la compilación y el arranque local en Windows

**p1 · bug · constructor.** En el ejecutor Windows del issue #7, VitePress falla al cargar `docs/.vitepress/config.mts` con `Cannot read directory "../../../..": Acceso denegado`. La revisión #4 registró el mismo fallo de compilación.

- Reproducir con Node.js 22 y registrar los resultados en el ejecutor restringido, en Windows estándar y en Ubuntu con la ruta base de Pages. Identificar si el fallo depende de los permisos del ejecutor o de la configuración del repositorio.
- Corregir la causa en el repositorio si el fallo es del proyecto. Si es exclusivo del ejecutor, documentar un procedimiento comprobado para ese caso.
- Demostrar que `npm run dev`, `npm run build` y `npm run preview` completan sus comprobaciones en los entornos compatibles. Validar la portada, `/vision` y el CSS bajo la base correspondiente y detener los servidores al terminar.

### 2. Resolver los avisos de Vite y esbuild en el entorno de desarrollo

**p1 · chore · constructor.** `npm audit` señala Vite 5.4.21 y esbuild 0.21.5 en la cadena de VitePress 1.6.4, con un hallazgo alto. El informe carece de una actualización automática para esa cadena.

- Actualizar la cadena a versiones compatibles con las correcciones y comprobar que `npm audit --json` deja de señalar Vite y esbuild. Si la combinación compatible sigue pendiente, documentar el bloqueo técnico y verificar una mitigación concreta para el entorno de desarrollo.
- Pasar `npm test`, `npm run typecheck` y `npm run build`. Verificar búsqueda local, pestañas del catálogo y estilos del iframe en la vista previa con la ruta base de Pages.

### 3. Mostrar el foco de teclado en el selector de lenguaje del catálogo

**p2 · bug · constructor · detectado en #11.** En el [ejemplo de botones publicado](https://moibaldenegro.github.io/mxvi-design-system/catalog/atoms/buttons), el selector de lenguaje cambia a React con flecha derecha. El radio enfocado tiene opacidad cero y la etiqueta no adquiere un indicador de foco. Sin ratón cuesta localizar dónde quedó el foco al recorrer la página.

- En Chromium, al entrar al grupo de lenguajes de «Botones» con Tab, la etiqueta enfocada muestra el contorno de 2 px de [`--color-accent`](./foundations/accessibility.md#focus). El indicador permanece visible mientras las flechas mueven el foco y se distingue visualmente del estado seleccionado.
- Flecha derecha activa React y muestra `export function Example`. Tab sale del grupo y el clic sobre HTML vuelve a mostrar el ejemplo HTML.
- Incorporar una comprobación de regresión de navegador que compruebe foco visible y cambio de panel, y ejecutar `npm run docs:check` y la comprobación añadida en Chromium.

### 4. Actualizar la cadena de Archiver que genera los ZIP

**p2 · chore · constructor.** `npm audit` detectó avisos moderados de `glob` y `minimatch` en la cadena de Archiver 7.0.1.

- Actualizar Archiver y comprobar que `npm audit --json` deja de señalar la cadena de generación de ZIP.
- Ejecutar `npm run docs:prepare`, comprobar la integridad y las entradas obligatorias del ZIP completo y los cuatro de plataforma, y ejecutar `status --json` desde el ZIP Terminal extraído.

### 5. Actualizar vue-tsc para retirar su dependencia afectada de minimatch

**p2 · chore · constructor.** `npm audit` detectó un aviso moderado de `minimatch` a través de `@vue/language-core` en vue-tsc 2.2.12.

- Actualizar vue-tsc a una versión compatible con el stack del sitio y comprobar que `npm audit --json` deja de señalar esa cadena.
- Ejecutar `npm run typecheck` y `npm test` con Node.js 22.

## Trabajo completado

- #5 corrigió el código de salida de `tokens:check` en Windows. #6 documentó el MVP y su checklist.
- #8 incorporó los avisos MIT y de terceros a Pages y a los cinco ZIP. #9 sustituyó los recursos pendientes de autorización y documentó los avisos correspondientes.
- #10 añadió el comparador de imágenes, el explorador, la fila CLI y el selector TUI de tokens.
