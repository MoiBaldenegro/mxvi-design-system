# Handoff del issue #14

Se revisó `f85185b` contra `docs/vision.md` y se actualizaron la arquitectura y el backlog. El README cubre instalación, ejecución y pruebas. El foco de teclado figura como completado por #12, y la restauración visual de las demos por #13. El resultado de planificación queda en `.factory/outbox/result.json` con `status: done` y `productionReady: false`.

Pasaron `npm ci` en una carpeta aislada con Node.js 22.23.5, las 24 pruebas de Node con 22.23.5 y 26.13.0, `docs:check`, `typecheck`, 11 pruebas de catálogo y 4 de traza en Chromium. Pasaron la sincronización de 67 tokens y 40 hojas, la CLI `status --json` y la comprobación del código 1 con una hoja de tokens ausente. Pages sirvió el contexto para agentes, las cuatro guías, las dos demos Terminal, los cinco ZIP y los recursos restaurados en #13. Chromium comprobó búsqueda, iframe con CSS y pestaña React en «Botones». Se inspeccionaron los avisos y las entradas obligatorias de los cinco ZIP publicados.

En el ejecutor Windows, `npm run build` regeneró artefactos y falló al cargar `docs/.vitepress/config.mts` con `Cannot read directory "../../../..": Acceso denegado`. Se reprodujo el fallo de VitePress con Node.js 22.23.5 y la base de Pages en build, dev y preview. Queda pendiente el contraste en Windows estándar y en una ejecución nueva de Ubuntu. El backlog conserva ese trabajo y las tres cadenas de dependencias planificadas en #7. La auditoría confirmó nueve hallazgos moderados y uno alto en desarrollo, y cero en dependencias de producción.

## Siguiente paso

Abrir desde `nextIssues` el issue p1 sobre los ejemplos reutilizables. El ZIP Web recién generado tiene doce páginas que referencian archivos de `mxvi/assets/examples/`, una carpeta que solo publica Pages. Dar a los ejemplos offline recursos resolubles desde el ZIP o instrucciones concretas de sustitución, mantener las demos de #13 y comprobar las rutas y los IDs del sprite mediante una prueba de distribución.
