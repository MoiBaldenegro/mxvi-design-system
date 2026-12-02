# Handoff del issue #19

Actualicé `docs/architecture.md` con el flujo de temas del paquete web, VitePress y los iframes. Actualicé `docs/backlog.md` con la revisión de `0540069` frente a la visión del MVP y conservé los cuatro pendientes de #7. Propuse dos issues `p1` para constructor en `.factory/outbox/result.json`. El resultado es `done` y `productionReady: false`.

Pasaron `npm ci` aislado, las 27 pruebas de Node en 22.23.5 y 26.13.0, las 18 pruebas de Chromium, `docs:check`, `typecheck`, `tokens:check` y `site:check`. `npm run build` con Node.js 22.23.5 y la base de Pages reprodujo el fallo de permisos al cargar `docs/.vitepress/config.mts`. Docker y WSL devolvieron acceso denegado en este ejecutor. Pages sirvió los recursos del MVP y los cinco ZIP, pero «Botones» no mostró el enlace «Apariencia» y su HTML carecía del script global declarado en #18. La auditoría detectó `cross-spawn@7.0.6` en la cadena de desarrollo de Archiver (GHSA-ghv9-86vm-4v8m). Con `--omit=dev` hubo cero hallazgos.

## Siguiente paso

Identificar en Ubuntu con Node.js 22 el SHA del artefacto de Pages y probar la navegación «Botones → Apariencia → Botones» sobre la compilación. Seleccionar Invertido y verificar tras una recarga que el documento y los dos iframes reflejan la paleta. Resolver en paralelo la resolución de `cross-spawn` en el lockfile. El backlog contiene los criterios de cierre de ambos issues.

Para reproducir el entorno de la revisión en Windows, ejecuta `npm.cmd install --prefix node_modules/.mxvi-node22 --ignore-scripts --no-audit --no-fund node-win-x64@22.23.5` y antepón `node_modules/.mxvi-node22/node_modules/node-win-x64/bin` a `PATH`. Para Chromium, apunta `PLAYWRIGHT_BROWSERS_PATH` a una carpeta bajo `node_modules/` y usa `npm.cmd run test:catalog:install-browser`.
