---
title: Configuración de tema
---

# Configuración de tema

**Nivel:** molécula · **Patrones:** [tarjeta](/catalog/molecules/cards) y
[campo con etiqueta y selector nativo](/catalog/atoms/inputs).

Coloca este bloque en Configuración → Apariencia. La selección se aplica en
el momento y el control muestra por nombre la preferencia activa. En este
sitio, el selector también actualiza la documentación y las demás vistas
previas. El enlace **Apariencia** de la navegación vuelve a esta página.

```html preview
<section class="mx-card" aria-labelledby="appearance-title">
  <h2 class="mx-heading" id="appearance-title">Apariencia</h2>
  <div class="mx-field">
    <label class="mx-field__label" for="appearance-theme">Tema</label>
    <select class="mx-input mx-select" id="appearance-theme" data-mx-theme-select disabled>
      <option value="system">Sistema</option>
      <option value="dark">Noche índigo</option>
      <option value="light">Claro</option>
      <option value="inverted">Invertido · Naranja del logotipo</option>
      <option value="pantone-2027">Pantone 2027 · Aqua Splash</option>
    </select>
  </div>
</section>
```

- Carga `themes.js` en el `<head>` siguiendo la [guía de integración](/implementation/themes#web-y-webviews).
  El script habilita el selector y añade opciones del registro cuando faltan.
  Las etiquetas del ejemplo se pueden traducir manteniendo sus `value`.
- El campo ocupa el ancho disponible, mide al menos `44px` de alto con la
  fuente raíz de `16px` y conserva el teclado y el nombre accesible nativos.
- Usa `--color-surface` y `--color-text` como base, `--color-text-secondary`
  para distinguir el control y `--color-accent` para el foco. Conserva
  `--gap-card`, `--radius-square`, Geist Pixel y Geist Sans del catálogo.
