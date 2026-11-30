---
title: Explorador de archivos
---

# Explorador de archivos

**Nivel** · Organismo web · `.mx-card.mx-file-reader`

Explora los archivos de un kit de instalación y lee su contenido en el mismo
panel. La ruta completa distingue archivos con nombres repetidos.

```html preview
<section class="mx-card mx-file-reader" aria-labelledby="kit-title">
  <h2 class="mx-card__title mx-file-reader__title" id="kit-title">Kit de instalación</h2>
  <div class="mx-file-reader__body">
    <div class="mx-file-reader__tree" role="group" aria-label="Archivos del kit" hidden>
      <details class="mx-file-reader__folder" open>
        <summary>mxvi/</summary>
        <div class="mx-file-reader__branch">
          <button class="mx-button mx-button--sm mx-file-reader__file" type="button" aria-pressed="true" aria-controls="kit-install">install.sh</button>
          <details class="mx-file-reader__folder">
            <summary>config/</summary>
            <div class="mx-file-reader__branch">
              <button class="mx-button mx-button--sm mx-file-reader__file" type="button" aria-pressed="false" aria-controls="kit-colors">terminal.env</button>
              <button class="mx-button mx-button--sm mx-file-reader__file" type="button" aria-pressed="false" aria-controls="kit-readme">README.md</button>
            </div>
          </details>
        </div>
      </details>
    </div>
    <div class="mx-file-reader__content">
      <p class="mx-file-reader__status mx-visually-hidden" role="status"></p>
      <article class="mx-file-reader__panel" id="kit-install" aria-labelledby="kit-install-path">
        <h3 class="mx-meta mx-file-reader__path" id="kit-install-path">mxvi/install.sh</h3>
        <div class="mx-code">
          <pre tabindex="0" aria-labelledby="kit-install-path"><code>#!/bin/sh
set -eu
mkdir -p "$HOME/.config/mxvi"
cp config/terminal.env "$HOME/.config/mxvi/terminal.env"</code></pre>
        </div>
      </article>
      <article class="mx-file-reader__panel" id="kit-colors" aria-labelledby="kit-colors-path">
        <h3 class="mx-meta mx-file-reader__path" id="kit-colors-path">mxvi/config/terminal.env</h3>
        <div class="mx-code">
          <pre tabindex="0" aria-labelledby="kit-colors-path"><code># Salida para archivos de registro y tuberías
NO_COLOR=1</code></pre>
        </div>
      </article>
      <article class="mx-file-reader__panel" id="kit-readme" aria-labelledby="kit-readme-path">
        <h3 class="mx-meta mx-file-reader__path" id="kit-readme-path">mxvi/config/README.md</h3>
        <p class="mx-text">Carga terminal.env al generar registros de texto que se leerán fuera de un emulador.</p>
      </article>
    </div>
  </div>
</section>
```

## Integración

- Carga `mxvi.css` y `mxvi.js`. Una instalación desglosada añade
  `extensions/file-reader.css` a la base y los componentes.
- Cada botón apunta con `aria-controls` a un único panel. Usa IDs únicos en
  la página, una ruta visible por panel y `aria-pressed="true"` en el archivo
  inicial. Deja abierta su carpeta. Para marcado insertado después de cargar,
  llama a `window.MXVI.init(contenedor)`.
- Las carpetas usan `details`. Tab recorre los controles visibles y Enter o
  Espacio abren una carpeta o seleccionan un archivo. Al seleccionar, el
  foco permanece en el botón y una región de estado anuncia la ruta.
- A partir de 600 px de ancho disponible, el árbol y el lector ocupan dos
  columnas. En menos espacio, el lector aparece debajo. Sin JavaScript
  aparecen los archivos en orden de lectura.
- Reutiliza `.mx-card`, `.mx-card__title`, `.mx-button--sm`, `.mx-meta`,
  `.mx-code` y el foco de la base. El árbol usa `--color-background`,
  `--color-border`, `--color-border-strong`, `--color-accent`,
  `--font-mono` y `--gap-card`.

Referencias · [Magic UI File Tree](https://magicui.design/docs/components/file-tree) · [Motion Primitives Disclosure](https://motion-primitives.com/docs/disclosure) · [Cult UI File Icons](https://www.cult-ui.com/docs/components/file-icons).
