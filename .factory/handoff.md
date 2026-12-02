# Correcci?n directa: Aqua Splash protagonista (2026-12-02)

Por instrucci?n expl?cita del due?o, implementada directamente por el asistente.
El tema anual usa Aqua Splash en fondo y hero, superficies derivadas claras y
texto/tinta oscura para contraste. VitePress lo trata como esquema claro. Las
preferencias pantone-2027 ya guardadas se actualizan sin migraci?n. Se conservan
componentes, Geist, l?neas finas, ritmo de 14px y geometr?a MXVI. La nueva regla
est? en AGENTS.md, el prompt maestro, instrucciones IA y la gu?a de temas.

Verificaci?n: 27 pruebas de Node y 18 de Chromium aprobadas; docs:check y
typecheck aprobados; revisi?n visual en 1360px y 390px. Capturas en
../factory-checks/pantone-2027-desktop.png y pantone-2027-mobile.png. El build
local sigue fallando por permisos de esbuild/VitePress al leer directorios
superiores. tokens:check y site:check no pudieron consultar la web (fetch failed).
No se afirma haber validado la compilaci?n ni un despliegue nuevo.

Falta verificar RGB/HEX contra la ficha oficial TCX de Pantone. El #85CED1
preexistente se conserva como referencia de pantalla secundaria, con su
procedencia expl?cita. No llamarlo valor oficial verificado. La consulta
p?blica de Pantone devuelve RGB/HEX ocultos tras Connect. El due?o recibi?
la pregunta sobre el dato oficial mientras se completaba el trabajo visual.

Se paus? autopilot del proyecto en 3011 para evitar que el sync destructivo
de la pr?xima corrida descarte esta correcci?n local. El puente de cola sigue
vivo para los dem?s proyectos. Restaurar autopilot solo tras publicar la
correcci?n, conservando un respaldo fuera del clon antes de cualquier sync.

---

# Handoff del issue #20

Chromium verificó [Botones en GitHub Pages](https://moibaldenegro.github.io/mxvi-design-system/catalog/atoms/buttons) en cinco corridas consecutivas con Node.js 22.23.5. El recorrido abrió Apariencia, eligió Invertido, volvió a Botones y comprobó `data-mx-theme="inverted"` tras recargar en el documento y sus dos iframes. El HTML devolvió HTTP 200 y `Last-Modified: Wed, 02 Dec 2026 19:17:46 GMT`.

El SHA activo fue `027c89bb044c6d5ceaa5a13456842cfd87e16c25`. La [ejecución 46949784315](https://github.com/MoiBaldenegro/mxvi-design-system/actions/runs/46949784315) publicó con éxito y el Markdown servido de arquitectura coincidió con el de ese commit. La primera consulta de esta sesión había devuelto el artefacto de #18, con `Last-Modified` de las 19:14:49 GMT, enlace Apariencia y script global. La observación de #19 es compatible con una consulta anterior a la propagación del despliegue.

El workflow ahora usa Node.js 22 y `npm ci`, ejecuta el nuevo test sobre `dist` antes de subirlo y repite el recorrido en Pages después del despliegue. La prueba comprueba `mxvi-build-sha` contra `GITHUB_SHA` y el workflow registra URL, SHA y resultado en el resumen. El test sobre HTTP local también pasó sirviendo una copia de los archivos del artefacto de #19. El capturador y la copia están en `node_modules/.mxvi-mirror-pages.mjs` y `node_modules/.mxvi-pages-dist`, respectivamente.

Pasaron 27 pruebas de Node, 14 de Chromium del catálogo, cuatro de la traza, `docs:check` y `typecheck`. El build estándar con Node.js 22.23.5 y base de Pages volvió a fallar en el ejecutor restringido de Windows. Esbuild informó `Cannot read directory "../../../..": Acceso denegado` al resolver `docs/.vitepress/config.mts`. La verificación de la nueva compilación y el nuevo metadato en el HTML publicado queda a cargo de la ejecución de la fábrica.

## Siguiente paso

La fábrica publica los cambios. En esa ejecución, comprobar que el paso previo a la subida está verde y el resumen posterior al despliegue indica `PASS` en Chromium para la URL de Botones y el nuevo SHA.
