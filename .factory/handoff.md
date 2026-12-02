# Handoff del issue #20

Chromium verificó [Botones en GitHub Pages](https://moibaldenegro.github.io/mxvi-design-system/catalog/atoms/buttons) en cinco corridas consecutivas con Node.js 22.23.5. El recorrido abrió Apariencia, eligió Invertido, volvió a Botones y comprobó `data-mx-theme="inverted"` tras recargar en el documento y sus dos iframes. El HTML devolvió HTTP 200 y `Last-Modified: Wed, 02 Dec 2026 19:17:46 GMT`.

El SHA activo fue `027c89bb044c6d5ceaa5a13456842cfd87e16c25`. La [ejecución 46949784315](https://github.com/MoiBaldenegro/mxvi-design-system/actions/runs/46949784315) publicó con éxito y el Markdown servido de arquitectura coincidió con el de ese commit. La primera consulta de esta sesión había devuelto el artefacto de #18, con `Last-Modified` de las 19:14:49 GMT, enlace Apariencia y script global. La observación de #19 es compatible con una consulta anterior a la propagación del despliegue.

El workflow ahora usa Node.js 22 y `npm ci`, ejecuta el nuevo test sobre `dist` antes de subirlo y repite el recorrido en Pages después del despliegue. La prueba comprueba `mxvi-build-sha` contra `GITHUB_SHA` y el workflow registra URL, SHA y resultado en el resumen. El test sobre HTTP local también pasó sirviendo una copia de los archivos del artefacto de #19. El capturador y la copia están en `node_modules/.mxvi-mirror-pages.mjs` y `node_modules/.mxvi-pages-dist`, respectivamente.

Pasaron 27 pruebas de Node, 14 de Chromium del catálogo, cuatro de la traza, `docs:check` y `typecheck`. El build estándar con Node.js 22.23.5 y base de Pages volvió a fallar en el ejecutor restringido de Windows. Esbuild informó `Cannot read directory "../../../..": Acceso denegado` al resolver `docs/.vitepress/config.mts`. La verificación de la nueva compilación y el nuevo metadato en el HTML publicado queda a cargo de la ejecución de la fábrica.

## Siguiente paso

La fábrica publica los cambios. En esa ejecución, comprobar que el paso previo a la subida está verde y el resumen posterior al despliegue indica `PASS` en Chromium para la URL de Botones y el nuevo SHA.
