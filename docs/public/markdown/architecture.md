# Arquitectura de MXVI Design System

MXVI distribuye un catálogo visual estático, una implementación web reutilizable y recursos de referencia para personas y agentes. El sitio se genera en VitePress con Vue 3 y TypeScript. La publicación y el monitor Terminal usan módulos de Node.js. Las páginas y los recursos publicados se sirven como archivos estáticos.

## Componentes y estructura

| Ruta | Responsabilidad |
| --- | --- |
| `docs/vision.md`, `docs/architecture.md`, `docs/backlog.md` | Alcance y checklist del MVP, descripción técnica y registro de verificación y trabajo pendiente. |
| `docs/index.md`, `docs/catalog/` | Entrada del producto, ADN visual, instalación, catálogo y plantillas. El HTML con clases `mx-*` es el ejemplo canónico. |
| `docs/brand/`, `docs/foundations/`, `docs/components/`, `docs/guidelines/` | Identidad, tokens documentados, contratos de componentes y reglas de composición. |
| `docs/platforms/`, `docs/implementation/`, `docs/ai/` | Guías Web, Escritorio, Móvil y Terminal, integración y consumo de contexto. |
| `docs/.vitepress/` | Navegación, búsqueda local, tema y compilación. `mx-preview.mjs` transforma bloques `html preview` en un iframe y en pestañas HTML, React, Vue, Svelte, Angular y Astro. Ajusta las URL de la vista previa a la base del sitio. `theme/MxPreview.vue` carga la hoja MXVI en el iframe. El tema también aplica el foco visible al selector de lenguaje de VitePress. |
| `mxvi/` | `tokens.css`, fuentes y activos, `base.css` y hojas de átomos, moléculas y organismos. `extensions/` contiene las hojas de la traza, el comparador de imágenes y el explorador de archivos. `mxvi.js` inicializa las interacciones del catálogo mediante `MXVI.init`. |
| `terminal/` | `mxvi.mjs` expone `status` y `watch`. `monitor.mjs` toma métricas mediante `node:os` y compone las celdas. `theme.mjs` resuelve perfiles ANSI y `preview.mjs` genera la demostración HTML desde el renderizador del monitor. `tokens.mjs` ofrece listado y selección de tokens del CSS. `token-picker.mjs` comparte el filtro y las celdas con `picker.html`. `picker-session.mjs` gestiona la interacción y la restauración de la TTY. |
| `scripts/`, `tests/` | Generación de artefactos y comprobaciones de documentación y sincronización. Las pruebas emplean `node:test` y Playwright con Chromium. |
| `docs/public/`, `docs/.vitepress/dist/` | Recursos estáticos de entrada y salida de producción, respectivamente. Los SVG de marca de `docs/public/brand/` alimentan los paquetes descargables. |
| `.github/workflows/` | Publicación a GitHub Pages desde `main` y comprobación independiente de sincronización con el sitio de referencia. Ambos workflows usan Node.js 22. |

## Generación y publicación

1. `npm run docs:prepare` toma Markdown de `docs/`, copia el paquete `mxvi/` y prepara `docs/public/markdown/`, `llms*.txt`, las instrucciones para agentes, los cinco ZIP y las vistas previas de Terminal. Combina fuentes, tokens, base, componentes y extensiones en `/mxvi/mxvi.css`.
2. `npm run dev` y `npm run build` ejecutan esa preparación antes de arrancar VitePress. `docs/public/` se copia como recursos estáticos. Las páginas restantes se compilan a HTML con el tema MXVI.
3. El workflow de Pages instala con `npm install` en Ubuntu, valida los documentos requeridos, ejecuta `npm test`, compila y publica `docs/.vitepress/dist`. La configuración de VitePress toma `GITHUB_REPOSITORY` en GitHub Actions para servir el sitio con la base `/mxvi-design-system/`.

Los valores implementados en `mxvi/tokens.css` y las reglas concretas del catálogo guían los cambios visuales. La sincronización verifica los tokens y el manifiesto de las hojas del núcleo del sitio de referencia. Los archivos generados se actualizan desde sus fuentes, incluidos los cambios de Markdown en el directorio `docs/`.

El generador copia el aviso MIT de la raíz a `mxvi/LICENSE` en el sitio y en los cinco ZIP. Cada paquete incluye `mxvi/fonts/LICENSE.txt` junto a las fuentes Geist y `mxvi/THIRD-PARTY-NOTICES.md` junto al sprite. La [guía de instalación](./catalog/install.md#licencias-y-procedencia) también documenta las imágenes de ejemplo y la fuente Inter del sitio.

Las imágenes y el sprite de marca de `mxvi/assets/examples/` se publican con las demos de Pages. Los ZIP excluyen esa carpeta. `scripts/catalog-examples.mjs` adapta los bloques reutilizables para las pestañas de código, el Markdown descargable y los contextos de agentes. Esos bloques usan rutas relativas al documento HTML, el sprite del paquete y las ilustraciones MIT que `docs:prepare` publica en `mxvi/assets/illustrations/`.

Para comprobar un ejemplo sin conexión, extrae el ZIP Web, coloca un HTML en la raíz junto a `mxvi/`, enlaza `./mxvi/mxvi.css` y pega el marcado de la pestaña HTML. Sirve esa raíz por HTTP local para que el navegador resuelva los símbolos del sprite SVG externo. Añade `./mxvi/mxvi.js` si el componente requiere interacción.

## Desarrollo y pruebas

Desde la raíz del repositorio se requiere Git, Node.js 20 o posterior y npm 10 o posterior. PowerShell con ejecución de scripts deshabilitada permite usar `npm.cmd`.

```bash
npm ci
npm run dev
```

Abre la URL que imprime VitePress. Para probar Terminal desde la raíz, ejecuta `node terminal/mxvi.mjs status --json`. El monitor interactivo se abre con `node terminal/mxvi.mjs watch` y sale con `q`. Para consultar tokens, ejecuta `node terminal/tokens.mjs list accent --json` o usa `node terminal/tokens.mjs pick accent` en una TTY. Los mismos comandos están disponibles desde la raíz del ZIP Terminal extraído.

| Comando | Qué comprueba o genera |
| --- | --- |
| `npm test` | Pruebas de monitor y selector Terminal, sincronización de tokens, traza y muestra CI, comparador, explorador e integridad y avisos de los cinco ZIP recién generados. |
| `npm run docs:check` | Presencia y contenido de los documentos obligatorios. |
| `npm run typecheck` | Tipado del sitio con `vue-tsc`. |
| `npm run test:catalog:install-browser` | Instala Chromium headless para las suites de navegador. `PLAYWRIGHT_BROWSERS_PATH` permite indicar un directorio de instalación y ejecución. |
| `npm run docs:prepare` | Regenera los recursos públicos. Espera a que termine antes de iniciar las suites de navegador, que leen esos archivos. `dev` y `build` también regeneran esa carpeta al arrancar. |
| `npm run test:trace:browser` | Comprueba escala, contenido y navegación de la traza en Chromium a 1440, 390 y 320 px. |
| `npm run test:catalog:browser` | Comprueba el foco de teclado y el cambio de panel en «Botones», los recursos históricos de las demos y los ejemplos reutilizables desde una carpeta local. También prueba el comparador, el explorador y el selector con la base de Pages. |
| `npm run tokens:check` y `npm run site:check` | Comparación de tokens y hojas del núcleo contra los archivos públicos del sitio de referencia. Ambos requieren red en su invocación por defecto. |
| `npm run build` y `npm run preview` | Generación del sitio estático y servicio local de la compilación. |

Para reproducir la ruta base del workflow de Pages, define `GITHUB_ACTIONS=true` y `GITHUB_REPOSITORY=MoiBaldenegro/mxvi-design-system` antes de compilar y mantenlas al iniciar `preview`. Usa la ruta `/mxvi-design-system/` para comprobar la portada y sus recursos. El [checklist de salida](./vision.md) detalla las verificaciones y el [backlog](./backlog.md) registra el diagnóstico de VitePress en el ejecutor Windows.

El [README](https://github.com/MoiBaldenegro/mxvi-design-system#readme) reúne requisitos, instalación, arranque, pruebas y publicación.
