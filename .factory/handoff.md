# Handoff del issue #13

Se recuperaron las tres imágenes originales y los 15 símbolos de marca que usaban 11 páginas del catálogo web antes de #9. Se compararon las imágenes byte a byte y las definiciones SVG con la revisión histórica. Los originales se sirven desde `mxvi/assets/examples/`, con un sprite de marca para las demos. Los cinco ZIP conservan el sprite del paquete y excluyen los recursos de ejemplo. La guía enlaza el inventario histórico de procedencia.

Las demos reutilizan los botones, enlaces sociales, tarjetas, Hero Bento, perfil, artículo, promociones y pie de página del catálogo. Conservan los estilos adaptables y los tokens existentes, entre ellos `--color-surface`, `--color-border` y `--gap-card`. Los logotipos decorativos mantienen `aria-hidden` y el retrato conserva texto alternativo.

Pasaron `npm test` (24 pruebas), `test:catalog:browser` (11), `test:trace:browser` (4), `docs:check` (40 documentos), `typecheck` y `git diff --check`. La nueva cobertura verifica las rutas con la base de Pages, las imágenes decodificadas, los logotipos renderizados y la exclusión de los recursos en los ZIP.

`npm run build` completó la preparación y reprodujo el fallo conocido del ejecutor Windows con Node.js 26.13.0. VitePress con Node.js 22.23.5 y la base de Pages también falló con `Cannot read directory "../../../..": Acceso denegado` al cargar `docs/.vitepress/config.mts`.

## Siguiente paso

La fábrica puede publicar los cambios del issue #13 y la compilación prevista en el workflow de Pages validará el sitio completo en Ubuntu.
