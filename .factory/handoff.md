# Traspaso del issue #22

El commit `7acae8275c1c1b7ececb9e72a1ac0dcb7b013cdc` ya estaba en `main` y en Pages al comenzar la verificación. Se recuperaron y cotejaron los 27 archivos del manifiesto, incluidos los cinco ZIP. La base `6df86d1fc3dd43d8aa2edd83a2fe7cc1a517d531` usaba fondo `#081D21` y esquema oscuro para Pantone 2027.

Aqua Splash es el fondo de página y el color dominante del hero. El tema usa `--color-pantone-year` para alimentar `--color-background` y los roles del hero, con mezclas claras de apoyo. La web reutiliza la Configuración de tema, su selector nativo y los botones del catálogo. La política Pantone vive en AGENTS.md, el prompt maestro y la guía de temas. `#85CED1` es una referencia de pantalla secundaria de TCX, con RGB/HEX oficiales por verificar.

## Verificación

- [Botones en Pages](https://moibaldenegro.github.io/mxvi-design-system/catalog/atoms/buttons) devolvió HTTP 200 y `mxvi-build-sha=7acae8275c1c1b7ececb9e72a1ac0dcb7b013cdc`. Tres corridas de Chromium pasaron Apariencia → Pantone 2027 → Botones → recarga. El documento y sus dos demos conservaron `rgb(133, 206, 209)` y `color-scheme: light`. Chromium también comprobó el fondo y el gradiente Aqua Splash de la [portada publicada](https://moibaldenegro.github.io/mxvi-design-system/) a 1360 y 390 px.
- El [workflow 46952967320](https://github.com/MoiBaldenegro/mxvi-design-system/actions/runs/46952967320) terminó en `Success`. GitHub mostró éxito en la compilación, la prueba de Apariencia sobre `dist` y el paso de despliegue. La vista pública dejó sin conclusión individual el paso de Chromium posterior al despliegue. La comprobación de Pantone en Pages se ejecutó directamente contra el SHA publicado.
- Pasaron 27 pruebas Node, 14 de catálogo y cuatro de traza en Chromium, más `docs:check` y `typecheck`. Catálogo comprobó el contraste. `npm run build` generó los recursos y falló en el Windows restringido con `Cannot read directory "../../../..": Acceso denegado` al resolver `docs/.vitepress/config.mts`.
- La prueba de #20 ahora cubre Invertido y Pantone 2027 antes y después de recargar. Sus pasos existentes ejecutarán la ampliación sobre `dist` y Pages cuando la fábrica publique la actualización de #22.

## Siguiente paso

El dueño autorizó publicar y continuar con autopilot. La fábrica puede publicar la ampliación de la prueba y procesar el issue #21 del backlog. La corrección visual ya está publicada y verificada.
