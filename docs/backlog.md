# Backlog de MXVI Design System

Revisión del issue #16 del 30 de noviembre de 2026 sobre `68c3f91`, según el [alcance y checklist del MVP](./vision.md). El README cubre instalación, arranque y pruebas. El proyecto ya cuenta con un punto de entrada y suites automatizadas.

## Preparación para producción

El estado sigue en `productionReady: false`. Los entregables del MVP están presentes. La compilación estándar sigue fallando al cargar la configuración de VitePress en el ejecutor Windows, y la auditoría mantiene los avisos de desarrollo ya planificados. Las cuatro acciones pendientes conservan el alcance y la prioridad de #7. La revisión no encontró incidencias p0 ni trabajo nuevo que amerite duplicar esas acciones.

| Área | Resultado |
| --- | --- |
| Instalación y pruebas | `npm ci` pasó en una carpeta aislada con Node.js 22.23.5 y npm 11.20.0. Las 24 pruebas de Node pasaron con 22.23.5 y 26.13.0. Pasaron `docs:check` (40 documentos), `typecheck`, la traza en Chromium (4 pruebas) y el catálogo (12 pruebas, incluida la regresión de reutilización sin conexión). |
| Catálogo e implementación web | #14 verificó en Chromium la búsqueda local de «Botones», `.mx-button`, la hoja `mxvi/mxvi.css` en el iframe y la pestaña React. En #16, `tokens:check` y `site:check` confirmaron 67 tokens y 40 archivos. La suite de Node volvió a comprobar `ENOENT` y código 1 para una hoja ausente. |
| Plataformas y Terminal | Pages devolvió HTTP 200 para las cuatro guías y las vistas previas del monitor y el selector. `status --json` devolvió métricas desde el repositorio. La suite de distribución ejecutó la CLI desde el ZIP recién generado. La prueba interactiva de `watch` en una TTY de 80 × 24 consta en #7. |
| Contexto y descargas | [Pages](https://moibaldenegro.github.io/mxvi-design-system/) devolvió HTTP 200 para la portada, la visión, el Markdown crudo, los seis archivos `llms*.txt`, las instrucciones de agente y los recursos del paquete web. El marcado publicado de «Botones» y «Perfil» contiene referencias al sprite del paquete. «Perfil» también contiene rutas a las ilustraciones reutilizables. Los cinco ZIP publicados contienen las entradas MIT, OFL y una ilustración reutilizable. La suite local comprueba integridad, avisos y referencias del catálogo en los ZIP generados. |
| Compilación y arranque locales | En #16, `npm run build` con Node.js 22.23.5 y base de Pages generó los recursos y salió con código 1. VitePress emitió `Cannot read directory "../../../..": Acceso denegado` y `Could not resolve` para `docs/.vitepress/config.mts`. #14 registró ese error también en `dev` y `preview`. Sigue pendiente el contraste en Windows estándar y en una ejecución nueva de Ubuntu con Node.js 22. |
| Dependencias y avisos de licencia | `npm audit --json` registró 1 hallazgo alto y 9 moderados en las cadenas de desarrollo ya planificadas. `npm audit --omit=dev --json` devolvió cero. El sitio publica el inventario de terceros. La suite de distribución coteja los avisos de los cinco ZIP generados con sus fuentes. |

## Trabajo pendiente en orden

El fallo de compilación y las tres cadenas de dependencias conservan el alcance registrado en #7.

### 1. Restablecer la compilación y el arranque local en Windows

**p1 · bug · constructor.** En el ejecutor Windows del issue #7, VitePress falla al cargar `docs/.vitepress/config.mts` con `Cannot read directory "../../../..": Acceso denegado`. La revisión #4 registró el mismo fallo de compilación.

- Reproducir con Node.js 22 y registrar los resultados en el ejecutor restringido, en Windows estándar y en Ubuntu con la ruta base de Pages. Identificar si el fallo depende de los permisos del ejecutor o de la configuración del repositorio.
- Corregir la causa en el repositorio si el fallo es del proyecto. Si es exclusivo del ejecutor, documentar un procedimiento comprobado para ese caso.
- Demostrar que `npm run dev`, `npm run build` y `npm run preview` completan sus comprobaciones en los entornos compatibles. Validar la portada, `/vision` y el CSS bajo la base correspondiente y detener los servidores al terminar.

### 2. Resolver los avisos de Vite y esbuild en el entorno de desarrollo

**p1 · chore · constructor.** `npm audit` señala Vite 5.4.21 y esbuild 0.21.5 en la cadena de VitePress 1.6.4, con un hallazgo alto. El informe carece de una actualización automática para esa cadena.

- Actualizar la cadena a versiones compatibles con las correcciones y comprobar que `npm audit --json` deja de señalar Vite y esbuild. Si la combinación compatible sigue pendiente, documentar el bloqueo técnico y verificar una mitigación concreta para el entorno de desarrollo.
- Pasar `npm test`, `npm run typecheck` y `npm run build`. Verificar búsqueda local, pestañas del catálogo y estilos del iframe en la vista previa con la ruta base de Pages.

### 3. Actualizar la cadena de Archiver que genera los ZIP

**p2 · chore · constructor.** `npm audit` detectó avisos moderados de `glob` y `minimatch` en la cadena de Archiver 7.0.1.

- Actualizar Archiver y comprobar que `npm audit --json` deja de señalar la cadena de generación de ZIP.
- Ejecutar `npm run docs:prepare`, comprobar la integridad y las entradas obligatorias del ZIP completo y los cuatro de plataforma, y ejecutar `status --json` desde el ZIP Terminal extraído.

### 4. Actualizar vue-tsc para retirar su dependencia afectada de minimatch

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
