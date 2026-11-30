# Backlog de MXVI Design System

Revisión del issue #4 del 29 de noviembre de 2026. El README y el índice público describen el alcance comprobable durante esta revisión. `docs/vision.md` aún no existe y la información del issue declara el backlog abierto vacío.

| Área | Estado observado |
| --- | --- |
| Sitio y catálogo | VitePress tiene navegación, búsqueda local y ejemplos interactivos. El README explica cómo instalar, correr y probar. |
| Implementación y plataformas | El repositorio contiene CSS, JavaScript, fuentes y activos reutilizables. Hay guías de Web, Escritorio, Móvil y Terminal, y un monitor Terminal ejecutable. |
| Recursos para agentes | Hay endpoints Markdown, archivos `llms*.txt`, instrucciones y ZIP por plataforma. MCP y RAG figuran como opciones futuras en la documentación. |
| Pruebas | Pasaron `npm test` (7 pruebas), `docs:check`, `typecheck`, `site:check` y la suite de traza en Chromium. La comparación directa de las funciones del módulo encontró los 67 tokens del sitio sin diferencias. |
| Compilación | En el ejecutor Windows de la revisión, el paso `vitepress build docs` abortó con `Cannot read directory "../../../..": Acceso denegado` y no pudo resolver `docs/.vitepress/config.mts`. La verificación de compilación estándar quedó pendiente en este entorno. |
| Distribución | El README señala que falta definir la licencia del repositorio y sus activos. Las fuentes Geist incluyen SIL OFL 1.1. Elegir la licencia general requiere una decisión del titular. |

**Estado de producción:** pendiente. El alcance formal del MVP queda por documentar y existe un falso positivo reproducible de verificación en Windows. La revisión no identificó issues p0. El esqueleto ejecutable y sus pruebas ya existen.

## Trabajo propuesto en orden

### 1. Corregir el falso positivo de `tokens:check` en Windows

**Prioridad p1 · bug · constructor.** En Windows, la comparación entre `import.meta.url` y la ruta de `process.argv[1]` impide que arranque la validación. `npm.cmd run tokens:check -- .factory/__missing-site-tokens__.css` terminó con código 0 y sin diagnóstico. Referencia: issue #4.

- Al invocar la CLI con una hoja local compatible, imprime el resultado de la comparación y sale con código 0.
- Una hoja ausente o con tokens incompatibles produce código distinto de 0 y un diagnóstico. Cubre esos casos con una prueba de subproceso sin red.
- La prueba se ejecuta en Windows y Linux. Importar las funciones del módulo sigue sin ejecutar la CLI.

### 2. Documentar el alcance verificable del MVP y su checklist de salida

**Prioridad p1 · docs · constructor.** Los compromisos están repartidos entre el README, la portada y las guías. Referencia: issue #4.

- Crear `docs/vision.md` con las audiencias, los entregables y los límites deducibles de las fuentes existentes. Identificar como abiertas las decisiones que las fuentes dejen pendientes.
- Para cada entregable, incluir al menos una comprobación reproducible. Cubrir instalación, ejecución, pruebas, compilación, artefactos publicados y revisión de errores conocidos.
- Enlazar la visión desde el README y reconciliar su descripción de versión con la documentación vigente. Mantener MCP y RAG como opciones futuras según la guía existente.
