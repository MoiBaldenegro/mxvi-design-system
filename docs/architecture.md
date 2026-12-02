# Arquitectura de MXVI Design System

MXVI distribuye un catálogo visual estático, una implementación web reutilizable y recursos de referencia para personas y agentes. VitePress 1.6, Vue 3 y TypeScript convierten el Markdown canónico en un sitio con búsqueda local. Los scripts de Node.js y Archiver preparan las descargas. El monitor Terminal usa Node.js y su biblioteca estándar. GitHub Pages sirve el sitio, el CSS y los archivos descargables.

## Componentes y estructura

| Ruta | Responsabilidad |
| --- | --- |
| `docs/vision.md`, `docs/architecture.md`, `docs/backlog.md` | Alcance y checklist del MVP, descripción técnica y registro de verificación y trabajo pendiente. |
| `docs/index.md`, `docs/catalog/` | Entrada del producto, ADN visual, instalación, catálogo y plantillas. El HTML con clases `mx-*` es el ejemplo canónico. |
| `docs/brand/`, `docs/foundations/`, `docs/components/`, `docs/guidelines/` | Identidad, tokens documentados, contratos de componentes y reglas de composición. |
| `docs/platforms/`, `docs/implementation/`, `docs/ai/` | Guías Web, Escritorio, Móvil y Terminal, integración y consumo de contexto. |
| `docs/.vitepress/` | Navegación, búsqueda local, tema y compilación. `mx-preview.mjs` adapta los bloques `html preview` a la base del sitio y genera pestañas HTML, React, Vue, Svelte, Angular y Astro. `theme/MxPreview.vue` carga MXVI en cada iframe y sincroniza su tema con el documento principal. El tema aplica el foco visible al selector de lenguaje de VitePress. |
| `mxvi/` | `tokens.css`, fuentes y activos, `base.css` y hojas de átomos, moléculas y organismos. `extensions/` contiene las hojas de la traza, el comparador de imágenes y el explorador de archivos. `mxvi.js` inicializa estas interacciones mediante `MXVI.init`. Las variantes web viven en `themes.css` y `themes.js` ofrece el selector y la API `MXVITheme`. |
| `terminal/` | `mxvi.mjs` expone `status` y `watch`. `monitor.mjs` toma métricas mediante `node:os` y compone las celdas. `theme.mjs` resuelve perfiles ANSI y `preview.mjs` genera la demostración HTML desde el renderizador del monitor. `tokens.mjs` ofrece listado y selección de tokens del CSS. `token-picker.mjs` comparte el filtro y las celdas con `picker.html`. `picker-session.mjs` gestiona la interacción y la restauración de la TTY. |
| `scripts/`, `tests/` | Generación de artefactos y comprobaciones de documentación y sincronización. `node:test` verifica la CLI, la lógica de componentes y la integridad de la distribución. Playwright con Chromium prueba las demos locales y el artefacto de Pages. |
| `docs/public/`, `docs/.vitepress/dist/` | Recursos estáticos de entrada y salida de producción, respectivamente. Los SVG de marca de `docs/public/brand/` alimentan los paquetes descargables. |
| `.github/workflows/` | Publicación a GitHub Pages desde `main` y comprobación independiente de sincronización con el sitio de referencia. Ambos workflows usan Node.js 22. |

## Generación y publicación

1. `npm run docs:prepare` toma Markdown de `docs/`, copia el paquete `mxvi/` y prepara `docs/public/markdown/`, `llms*.txt`, las instrucciones para agentes, los cinco ZIP y las vistas previas de Terminal. Combina fuentes, tokens, base, componentes, extensiones y variantes en `/mxvi/mxvi.css`. Distribuye `/mxvi/themes.js` como script separado.
2. `npm run dev` y `npm run build` ejecutan esa preparación antes de arrancar VitePress. `docs/public/` se copia como recursos estáticos. Las páginas restantes se compilan a HTML con el tema MXVI.
3. El workflow de Pages instala con `npm ci` en Ubuntu, valida los documentos requeridos, ejecuta `npm test` y compila `docs/.vitepress/dist`. VitePress toma `GITHUB_REPOSITORY` para resolver la base `/mxvi-design-system/` y escribe `GITHUB_SHA` en la etiqueta meta `mxvi-build-sha`. Chromium verifica la compilación antes de subir el artefacto. Después de publicar, el workflow repite la prueba en la URL del despliegue y registra la URL, el SHA y el resultado en el resumen de la ejecución.

Los valores implementados en `mxvi/tokens.css` y las reglas concretas del catálogo guían los cambios visuales. La sincronización verifica los tokens y el manifiesto de las hojas del núcleo del sitio de referencia. Los archivos generados se actualizan desde sus fuentes, incluidos los cambios de Markdown en el directorio `docs/`.

`themes.js` resuelve la preferencia antes del primer pintado, escribe `data-mx-theme` en `<html>` y publica cambios mediante `mxvi:themechange`. Los sitios que integran el paquete usan `mxvi.theme` de forma predeterminada. En la documentación, `config.mts` configura la clave `mxvi.catalog.theme`, enlaza Apariencia en la navegación y adapta la clase `dark` a los estilos internos de VitePress. Los iframes leen la paleta antes del CSS y comparten la preferencia del documento principal. El [contrato de integración](./implementation/themes.md) documenta las cuatro paletas y la opción Sistema.

El generador copia el aviso MIT de la raíz a `mxvi/LICENSE` en el sitio y en los cinco ZIP. Cada paquete incluye `mxvi/fonts/LICENSE.txt` junto a las fuentes Geist y `mxvi/THIRD-PARTY-NOTICES.md` junto al sprite. La [guía de instalación](./catalog/install.md#licencias-y-procedencia) también documenta las imágenes de ejemplo y la fuente Inter del sitio.

Las imágenes y el sprite de marca de `mxvi/assets/examples/` se publican con las demos de Pages. Los ZIP excluyen esa carpeta. `scripts/catalog-examples.mjs` adapta los bloques reutilizables para las pestañas de código, el Markdown descargable y los contextos de agentes. Esos bloques usan rutas relativas al documento HTML, el sprite del paquete y las ilustraciones MIT que `docs:prepare` publica en `mxvi/assets/illustrations/`.

Para comprobar un ejemplo sin conexión, extrae el ZIP Web, coloca un HTML en la raíz junto a `mxvi/`, enlaza `./mxvi/mxvi.css` y pega el marcado de la pestaña HTML. Sirve esa raíz por HTTP local para que el navegador resuelva los símbolos del sprite SVG externo. Añade `./mxvi/mxvi.js` si el componente requiere interacción.

## Desarrollo y pruebas

Desde la raíz del repositorio se requiere Git, Node.js 20 o posterior y npm 10 o posterior. Usa Node.js 22 para reproducir el entorno de Pages. PowerShell con ejecución de scripts deshabilitada permite usar `npm.cmd`.

```bash
npm ci
npm run dev
```

Abre la URL que imprime VitePress. Para probar Terminal desde la raíz, ejecuta `node terminal/mxvi.mjs status --json`. El monitor interactivo se abre con `node terminal/mxvi.mjs watch` y sale con `q`. Para consultar tokens, ejecuta `node terminal/tokens.mjs list accent --json` o usa `node terminal/tokens.mjs pick accent` en una TTY. Los mismos comandos están disponibles desde la raíz del ZIP Terminal extraído.

| Comando | Qué comprueba o genera |
| --- | --- |
| `npm test` | Pruebas de monitor y selector Terminal, sincronización de tokens, temas web, traza y muestra CI, comparador, explorador e integridad y avisos de los cinco ZIP recién generados. |
| `npm run docs:check` | Presencia y contenido de los documentos obligatorios. |
| `npm run typecheck` | Tipado del sitio con `vue-tsc`. |
| `npm run test:catalog:install-browser` | Instala Chromium headless para las suites de navegador. `PLAYWRIGHT_BROWSERS_PATH` permite indicar un directorio de instalación y ejecución. |
| `npm run docs:prepare` | Regenera los recursos públicos. Espera a que termine antes de iniciar las suites de navegador, que leen esos archivos. `dev` y `build` también regeneran esa carpeta al arrancar. |
| `npm run test:trace:browser` | Comprueba escala, contenido y navegación de la traza en Chromium a 1440, 390 y 320 px. |
| `npm run test:catalog:browser` | Comprueba foco y cambio de panel en «Botones», recursos históricos de las demos, ejemplos reutilizables, comparador, explorador y selector de tokens. También prueba el script de temas y la sincronización con los iframes mediante el código fuente local y la base de Pages. |
| `npm run test:pages:browser` | Ejecuta el recorrido de Apariencia en Chromium sobre `dist` o la URL indicada por `MXVI_PAGES_URL`. Verifica el SHA servido si se proporciona `GITHUB_SHA`. |
| `npm run tokens:check` y `npm run site:check` | Comparación de tokens y hojas del núcleo contra los archivos públicos del sitio de referencia. Ambos requieren red en su invocación por defecto. |
| `npm run build` y `npm run preview` | Generación del sitio estático y servicio local de la compilación. |

Para reproducir el workflow de Pages, usa Node.js 22 y define `GITHUB_ACTIONS=true` y `GITHUB_REPOSITORY=MoiBaldenegro/mxvi-design-system` antes de ejecutar `npm run build`. Instala Chromium con `npm run test:catalog:install-browser` y ejecuta `npm run test:pages:browser`. La prueba comprueba que Invertido y Pantone 2027 se conservan al navegar de «Apariencia» a «Botones» y recargar el documento y sus dos vistas previas. Para Pantone 2027 también comprueba el fondo Aqua Splash y el esquema claro. `MXVI_PAGES_URL` ejecuta el mismo recorrido sobre un despliegue publicado. Si se define `GITHUB_SHA`, la prueba exige que coincida con el SHA del HTML servido.

VitePress carga la misma configuración en desarrollo, compilación y vista previa. En el ejecutor Windows de la fábrica, los tres modos fallaron al resolver `docs/.vitepress/config.mts` con Node.js 22.23.5. El [backlog](./backlog.md) registra el diagnóstico y el contraste pendiente. Consulta el [checklist de salida](./vision.md) para la verificación completa.

El [README](https://github.com/MoiBaldenegro/mxvi-design-system#readme) reúne requisitos, instalación, arranque, pruebas y publicación.
