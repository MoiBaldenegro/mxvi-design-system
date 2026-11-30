# Backlog de MXVI Design System

Revisión del issue #7 del 29 de noviembre de 2026. La primera revisión se hizo sobre `a0f8af3` y se retomó sobre `c39a01c` tras la autorización del titular para usar una licencia permisiva. Los issues #5 y #6 corrigieron la CLI de tokens en Windows y documentaron el [alcance del MVP](./vision.md).

## Preparación para producción

La revisión deja `productionReady: false`. Los entregables del MVP están presentes y el README explica cómo instalar, ejecutar y probar. Quedan pendientes la validación de la compilación local, la resolución de los avisos de dependencias y la incorporación del aviso de licencia en la distribución.

| Área | Resultado |
| --- | --- |
| Instalación y pruebas | La primera revisión pasó `npm ci` en Windows con Node.js 26.13.0 y npm 11.20.0. Al retomar el issue pasaron `npm test` (11 pruebas), `docs:check` (40 documentos), `typecheck` y la traza en Chromium a 1440, 390 y 320 px. |
| Catálogo e implementación web | En [Pages](https://moibaldenegro.github.io/mxvi-design-system/) Chromium encontró «Botones» mediante la búsqueda, abrió el ejemplo, verificó `.mx-button` y su hoja `mxvi/mxvi.css` en el iframe y activó la pestaña React. `tokens:check` y `site:check` confirmaron 67 tokens y 40 archivos. Una ruta local ausente recibió `ENOENT` y código 1. |
| Plataformas y Terminal | Las cuatro guías y la vista previa del monitor se comprobaron en Chromium. `status --json` funcionó desde el repositorio y el ZIP Terminal publicado. En una TTY de 80 × 24 con soporte VT, la secuencia de flecha abajo seleccionó Memoria y `q` restauró la pantalla alternativa y el modo de entrada. |
| Contexto y distribución | Pages respondió HTTP 200 para `/vision`, el Markdown crudo, los seis archivos `llms*.txt`, las instrucciones de agente, los recursos web y los cinco ZIP bajo `/mxvi-design-system/`. Se comprobaron la integridad y las entradas requeridas en los ZIP locales y publicados. |
| Compilación y arranque locales | `npm run build` generó los recursos estáticos y salió con código 1 con Node.js 26.13.0 y 22.23.5 en el ejecutor Windows. El diagnóstico fue `Cannot read directory "../../../..": Acceso denegado`, seguido de `Could not resolve` para `docs/.vitepress/config.mts`. En la revisión anterior `dev` y `preview` fallaron con el mismo diagnóstico bajo Node.js 26. Queda pendiente contrastar con Windows estándar y con una compilación nueva en Ubuntu con Node.js 22. WSL y Docker devolvieron acceso denegado en la primera revisión. |
| Auditoría de dependencias | `npm audit --json` registró 1 hallazgo alto y 9 moderados en la cadena de desarrollo. `npm audit --omit=dev --json` devolvió cero. El sitio se distribuye como archivos estáticos. |
| Licencia y distribución | El titular autorizó una licencia permisiva y el repositorio incorpora MIT para el material original de MXVI. Los cinco ZIP incluyen la licencia SIL OFL 1.1 de Geist y carecen del aviso MIT. El sprite distribuido contiene símbolos de terceros y necesita documentación de procedencia y de los términos aplicables. |

## Trabajo propuesto en orden

### 1. Restablecer la compilación y el arranque local en Windows

**p1 · bug · constructor.** En el ejecutor Windows del issue #7, VitePress falla al cargar `docs/.vitepress/config.mts` con `Cannot read directory "../../../..": Acceso denegado`. La revisión #4 registró el mismo fallo de compilación.

- Reproducir con Node.js 22 y registrar los resultados en el ejecutor restringido, en Windows estándar y en Ubuntu con la ruta base de Pages. Identificar si el fallo depende de los permisos del ejecutor o de la configuración del repositorio.
- Corregir la causa en el repositorio si el fallo es del proyecto. Si es exclusivo del ejecutor, documentar un procedimiento comprobado para ese caso.
- Demostrar que `npm run dev`, `npm run build` y `npm run preview` completan sus comprobaciones en los entornos compatibles. Validar la portada, `/vision` y el CSS bajo la base correspondiente y detener los servidores al terminar.

### 2. Resolver los avisos de Vite y esbuild en el entorno de desarrollo

**p1 · chore · constructor.** `npm audit` señala Vite 5.4.21 y esbuild 0.21.5 en la cadena de VitePress 1.6.4, con un hallazgo alto. El informe carece de una actualización automática para esa cadena.

- Actualizar la cadena a versiones compatibles con las correcciones y comprobar que `npm audit --json` deja de señalar Vite y esbuild. Si la combinación compatible sigue pendiente, documentar el bloqueo técnico y verificar una mitigación concreta para el entorno de desarrollo.
- Pasar `npm test`, `npm run typecheck` y `npm run build`. Verificar búsqueda local, pestañas del catálogo y estilos del iframe en la vista previa con la ruta base de Pages.

### 3. Incluir los avisos de licencia en los artefactos de distribución

**p1 · chore · constructor.** El issue #7 añadió `LICENSE` al repositorio. `docs:prepare` genera cinco ZIP y publica el paquete web. Los artefactos necesitan llevar los avisos aplicables para poder reutilizarse por separado.

- Generar los cinco ZIP con una copia idéntica del `LICENSE` raíz y conservar `mxvi/fonts/LICENSE.txt` junto a Geist. Publicar el aviso MIT en `/mxvi/LICENSE` y enlazarlo desde la guía de instalación.
- Documentar la procedencia y los términos comprobables de los recursos de terceros publicados, incluidos los símbolos del sprite. Identificar explícitamente los recursos cuya procedencia o permiso siga sin comprobarse. Incluir la información de los recursos empaquetados en los cinco ZIP.
- Ejecutar `npm run docs:prepare` y `npm run docs:check`. Comparar el aviso publicado y el de cada ZIP con el archivo raíz, comprobar que cada ZIP conserva la licencia de fuentes y confirmar que la guía enlaza al aviso publicado bajo la base de Pages.

### 4. Actualizar la cadena de Archiver que genera los ZIP

**p2 · chore · constructor.** `npm audit` detectó avisos moderados de `glob` y `minimatch` en la cadena de Archiver 7.0.1.

- Actualizar Archiver y comprobar que `npm audit --json` deja de señalar la cadena de generación de ZIP.
- Ejecutar `npm run docs:prepare`, comprobar la integridad y las entradas obligatorias del ZIP completo y los cuatro de plataforma, y ejecutar `status --json` desde el ZIP Terminal extraído.

### 5. Actualizar vue-tsc para retirar su dependencia afectada de minimatch

**p2 · chore · constructor.** `npm audit` detectó un aviso moderado de `minimatch` a través de `@vue/language-core` en vue-tsc 2.2.12.

- Actualizar vue-tsc a una versión compatible con el stack del sitio y comprobar que `npm audit --json` deja de señalar esa cadena.
- Ejecutar `npm run typecheck` y `npm test` con Node.js 22.
