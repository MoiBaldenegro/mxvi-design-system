---
title: Comparador de imágenes
---

# Comparador de imágenes

**Nivel** · Molécula web · `.mx-image-compare`

Desplaza la línea para comparar dos imágenes alineadas. En esta muestra se revela
la versión monocroma de la misma ilustración de portada.

```html preview
<figure class="mx-image-compare">
  <figcaption class="mx-image-compare__caption">
    <span class="mx-label">Monocromo</span>
    <span class="mx-label">Ciruela</span>
  </figcaption>
  <div class="mx-image-compare__stage">
    <img class="mx-media" src="/mxvi/assets/examples/article-cover.svg" alt="Paneles de código en monocromo" width="1280" height="720" style="filter: grayscale(1)">
    <img class="mx-media" src="/mxvi/assets/examples/article-cover.svg" alt="Paneles de código con fondo índigo y barra ciruela" width="1280" height="720">
  </div>
  <div class="mx-image-compare__control" hidden>
    <label for="cover-reveal">Proporción en monocromo</label>
    <input class="mx-image-compare__range" id="cover-reveal" type="range" min="0" max="100" value="50">
  </div>
</figure>
```

## Integración

- Carga `mxvi.css` y `mxvi.js`. Una instalación desglosada añade
  `extensions/image-compare.css` a la base y los componentes. Tras insertar
  el marcado dinámicamente, llama a `window.MXVI.init(contenedor)`.
- Usa imágenes con el mismo encuadre y relación 16:9 de `.mx-media`. El
  porcentaje de 0 a 100 indica cuánto se revela de la primera imagen desde
  la izquierda. Usa un ID único para el campo de cada instancia. Para
  reproducir el ejemplo desde el ZIP, sustituye la imagen de Pages por una
  captura local.
- Sin JavaScript, las imágenes aparecen juntas. Con JavaScript, el control
  nativo permite tocar o pulsar el carril y usar flechas, Inicio y Fin. El
  ajuste es inmediato y ambas imágenes mantienen su texto alternativo.
- Reutiliza `.mx-media`, `.mx-label` y el foco de la base. La línea usa
  `--color-accent`, sobre `--color-surface` con `--color-border`,
  `--color-border-strong`, `--radius-square` y `--gap-card`. El carril usa
  `--color-text-secondary` para conservar contraste.

Referencias de interacción · [Aceternity Compare](https://ui.aceternity.com/components/compare) · [21st Compare Slider](https://docs.21st.dev/%40diceui/components/compare-slider).
