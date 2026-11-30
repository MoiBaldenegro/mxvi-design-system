# Handoff

## Issue #3

- Se sustituyó el ejemplo de la traza del catálogo por cinco jobs reales de GitLab CI #3129833058. Cuatro se solapan y el dominio de la muestra dura 566.121 s. El ejemplo conserva los nombres originales y presenta los estados en texto.
- El script `scripts/trace-ci-example.mjs` reproduce el HTML desde `tests/fixtures/gitlab-ci-jobs.json` y permite volver a descargar los registros públicos con `--refresh`.
- El eje y las filas de escritorio comparten columnas de ancho independiente del texto de duración. En web compacta, cada barra queda debajo de su nombre y duración. Se regeneraron el bundle CSS, los Markdown, los recursos para agentes y los ZIP.

## Validación

- Pasaron `npm test`, `npm run docs:check`, `npm run typecheck`, `npm run tokens:check`, `npm run site:check` y `git diff --check`.
- `npm run test:trace:browser` pasó a 1440, 390 y 320 px con Chromium. Midió los intervalos y la alineación con el eje, comprobó los textos y abrió y cerró los detalles con teclado. También se probó la vista previa del catálogo compilado en esos tamaños.
- El comando directo `npm run build` encontró el error de permisos de esbuild al acceder a una carpeta antecesora en Windows. La compilación con la base de Pages pasó mediante `subst` temporal y la API de VitePress, configurando `config.vite.resolve.preserveSymlinks = true` en `onAfterConfigResolve`. Se retiró el mapeo al terminar.

## Siguiente paso

La fábrica puede ejecutar la suite y publicar los cambios del issue #3.
