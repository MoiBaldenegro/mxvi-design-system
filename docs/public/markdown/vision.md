---
title: Alcance del MVP y checklist de salida
---

# Alcance del MVP y checklist de salida

El MVP convierte el lenguaje visual de moisesbaldenegro.com en una referencia consultable y reutilizable. La [portada](./index.md) y la [política de versiones](./implementation/versioning.md) identifican el sistema de diseño como **v1.1**. `package.json` versiona por separado el proyecto privado que genera la documentación.

## Audiencias

- **Personas que consultan el sistema.** Encuentran fundamentos, reglas y ejemplos visuales con navegación y búsqueda local.
- **Desarrolladores que lo implementan.** Reutilizan el CSS, los tokens, las fuentes y los activos en web, y aplican los patrones de la guía de su plataforma.
- **Agentes de IA y modelos de lenguaje.** Recuperan Markdown, instrucciones y contexto por plataforma desde el sitio, o usan los paquetes descargables dentro de un proyecto.

## Entregables y comprobación de salida

Ejecuta los comandos desde la raíz con Git, Node.js 20 o superior y npm 10 o superior. GitHub Actions usa Node.js 22. En PowerShell puedes usar `npm.cmd` si la política de ejecución impide invocar `npm`. Completa cada comprobación y registra el resultado, el entorno y el error exacto si falla.

| Entregable | Procedimiento | Resultado esperado |
| --- | --- | --- |
| [Sitio y catálogo](./catalog/index.md) con fundamentos, componentes, plantillas, vistas previas y código de referencia | Ejecuta `npm ci` y `npm run dev`. Abre la URL impresa por VitePress, busca «Botones», abre el resultado del catálogo y cambia de HTML a React en un ejemplo. | La instalación termina con código 0, VitePress imprime una URL local, la búsqueda encuentra el componente y la página muestra su vista previa y código. |
| [Implementación web](./catalog/install.md) con tokens, CSS, fuentes, activos y JavaScript opcional | En el catálogo, abre la vista previa de un botón. En las herramientas del navegador confirma que el iframe carga `mxvi/mxvi.css` y que el botón usa `.mx-button`. Ejecuta `npm run tokens:check` y `npm run site:check` con acceso al sitio de referencia. | El ejemplo recibe sus estilos de la hoja MXVI, los tokens coinciden y las hojas del núcleo pasan la comparación con el manifiesto de referencia. |
| [Guías por plataforma](./platforms/index.md) para Web, Escritorio, Móvil y Terminal | Desde la portada, abre cada guía. Consulta el resumen y sus reglas de interacción o, en Terminal, el contrato de componentes. | Las cuatro guías están disponibles y cada una explica cómo aplicar las reglas de MXVI en su entorno. |
| [Monitor CLI/TUI de Terminal](./platforms/terminal/monitor.md) y vista previa | Ejecuta `node terminal/mxvi.mjs status --json`. En una terminal interactiva de al menos 71 columnas por 14 filas, ejecuta `node terminal/mxvi.mjs watch`, cambia la selección con las flechas y sal con `q`. Abre también la vista previa de la guía. | La CLI devuelve JSON con CPU, memoria y tiempo activo, la TUI responde al teclado y restaura el terminal al salir, y la guía muestra la vista previa. |
| [Contexto para agentes y descarga offline](./ai/context-strategy.md) | En la compilación o el sitio, abre `/llms.txt`, `/llms-full.txt`, `/ai/agent-instructions.md`, `/markdown/vision.md` y los cuatro `llms-<plataforma>.txt` enlazados desde la portada. Descarga el ZIP completo y los cuatro ZIP de plataforma. Abre cada ZIP con un gestor de archivos o lista su contenido con `python -m zipfile -l <archivo.zip>` si tienes Python. | El índice enlaza al Markdown crudo, el consolidado contiene la visión y cada contexto de plataforma incluye su guía. El ZIP completo incluye `vision.md`. Cada ZIP de plataforma incluye su guía, `AGENTS.md`, su `llms-<plataforma>.txt` y `mxvi/mxvi.css`. El ZIP Terminal incluye `terminal/mxvi.mjs`, que ejecuta `status --json` desde la carpeta extraída con Node.js. |
| [Sitio estático para GitHub Pages](./architecture.md) | Ejecuta `npm run build` y luego `npm run preview`. Abre la portada, `/vision` y los recursos de la tabla en la URL impresa. Tras un despliegue autorizado, repite la comprobación en la URL de Pages, anteponiendo `/mxvi-design-system` a las rutas. | La compilación sale con código 0 y genera `docs/.vitepress/dist`. La vista previa y el sitio desplegado sirven las páginas y los artefactos bajo su ruta base, con HTTP 200 y el contenido esperado. |

Detén `dev` y `preview` con `Ctrl+C` al terminar cada comprobación. Con `preview`, contrasta también que `/mxvi/mxvi.js`, `/mxvi/tokens.css`, `/mxvi/fonts/Geist-Variable.woff2` y `/terminal/monitor.html` se sirven correctamente. Esta revisión local precede a la comprobación del despliegue real.

## Pruebas y revisión de errores conocidos

- [ ] Ejecuta `npm run docs:check`, `npm test` y `npm run typecheck`. Cada comando debe salir con código 0. La suite de Node cubre Terminal, la traza y la CLI de sincronización de tokens.
- [ ] Ejecuta `npx playwright install chromium` si falta Chromium, luego `npm run docs:prepare` y `npm run test:trace:browser`. Deben pasar las comprobaciones de interacción y escala de la traza a 1440, 390 y 320 px.
- [ ] Revisa el [registro del issue #4](./backlog.md). Para el falso positivo de `tokens:check` corregido en #5, ejecuta `npm run tokens:check -- .factory/__missing-site-tokens__.css` con esa ruta ausente. Debe imprimir un diagnóstico y salir con código distinto de 0. La suite comprueba también hojas locales compatibles e incompatibles.
- [ ] Repite la compilación estándar. El issue #4 registró en Windows `Cannot read directory "../../../..": Acceso denegado` al resolver `docs/.vitepress/config.mts`. Si reaparece, registra el entorno y el diagnóstico. Contrasta el resultado con la compilación estándar de Pages en Ubuntu con Node.js 22.
- [ ] Registra los resultados de la tabla y los errores pendientes con pasos de reproducción e impacto. Comprueba los artefactos en la URL publicada cuando el workflow de Pages haya terminado.
- [ ] Comprueba que el ZIP completo y los cuatro ZIP de plataforma incluyen el aviso MIT del repositorio y la licencia SIL OFL 1.1 de las fuentes. Verifica que el CSS reutilizable publicado tiene acceso al aviso MIT y a las indicaciones sobre material de terceros.

## Límites y decisiones pendientes

- La distribución actual se basa en archivos estáticos y descarga directa. [MCP y RAG](./ai/mcp-rag.md) son opciones futuras. El MVP funciona sin base de datos, API propia ni almacén vectorial alojado.
- El entregable web es CSS reutilizable con JavaScript opcional y ejemplos de integración. Escritorio y Móvil entregan guías para trasladar el sistema a sus tecnologías. Terminal añade una implementación de referencia en Node.js. La distribución de bibliotecas nativas y paquetes por framework queda fuera de este alcance.
- Las reglas marcadas **Propuesta** siguen pendientes de validación en productos reales. La portada y las [guías de plataforma](./platforms/index.md) conservan ese estado.
- El material original de MXVI se distribuye bajo MIT. Las fuentes Geist incluyen su licencia SIL OFL 1.1. Los recursos de terceros se rigen por los derechos y términos de sus titulares. Consulta la [sección de licencia del README](https://github.com/MoiBaldenegro/mxvi-design-system#license).
- La declaración de preparación para producción queda pendiente de revisar los resultados del checklist, las incidencias y las decisiones abiertas.
