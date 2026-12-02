# Traspaso del issue #21

El lockfile fija la dependencia transitiva `cross-spawn` en `7.1.0`, con la URL y la integridad publicadas en npm. El rango `^7.0.6` de `foreground-child` admite esa versión.

- En Windows x64 con Node.js 22.23.5 y npm 10.9.11, `npm ci` finalizó con código 0 y `npm ls cross-spawn --all` mostró únicamente `cross-spawn@7.1.0` bajo Archiver.
- `npm audit --json` ya no contiene GHSA-ghv9-86vm-4v8m. El comando devuelve código 1 por los 10 hallazgos restantes (9 moderados, 1 alto, 0 críticos).
- `npm test` pasó las 27 pruebas, incluida la generación y comprobación de los cinco ZIP.

## Siguiente paso

La fábrica puede publicar el cambio del lockfile. La actualización de Archiver para los avisos de `glob` y `minimatch` sigue planificada en #7.
