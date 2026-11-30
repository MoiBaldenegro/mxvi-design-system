# Handoff del issue #8

- `npm run docs:prepare` copia el `LICENSE` raíz byte por byte a `docs/public/mxvi/LICENSE`. El generador incluye esa copia, el aviso OFL de Geist y el inventario de terceros en el ZIP completo y en los cuatro de plataforma bajo `mxvi/`. Se regeneraron los cinco ZIP y las copias de la guía.
- La guía enlaza al archivo MIT con la base de Pages. El inventario cubre los 36 símbolos del sprite y registra las referencias comprobadas y los permisos pendientes. La guía registra las tres imágenes de ejemplo y publica el aviso OFL de Inter para el sitio.
- En Windows con Node.js 26.13.0, `docs:prepare`, `docs:check`, `typecheck` y `npm test` terminaron con código 0 (17 pruebas). La prueba nueva genera los artefactos en un directorio aislado y valida el CRC de cada entrada, los bytes de los avisos, el inventario y los enlaces renderizados. Python `zipfile` verificó de forma independiente los cinco ZIP de `docs/public/downloads/`.
- La compilación directa de VitePress con la base de Pages reprodujo el error del issue #7 al resolver `docs/.vitepress/config.mts` (`Cannot read directory "../../../..": Acceso denegado`). La publicación remota queda a cargo de la fábrica.

## Siguiente paso

Tras el despliegue, descargar `/mxvi-design-system/mxvi/LICENSE` y los cinco ZIP de Pages y repetir la comparación con el archivo raíz. Confirmar el origen y el permiso de los recursos marcados como pendientes antes de declarar preparación para producción.
