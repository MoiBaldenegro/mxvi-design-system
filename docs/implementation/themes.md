---
title: Sistema de temas
---

# Sistema de temas

MXVI incluye cuatro paletas con los mismos roles de color. Noche índigo es la
referencia de moisesbaldenegro.com. Las variantes conservan las esquinas
rectas, las líneas finas, la tipografía Geist y un solo acento por paleta.

| ID estable | Paleta | Fondo · superficie · acento |
|---|---|---|
| `dark` | Noche índigo | `#070716` · `#101018` · `#B37AC2` |
| `light` | Claro | `#F8F5FC` · `#FFFCFF` · `#6C387A` |
| `inverted` | Invertido | `#F7941D` (`--color-logo-orange`) · `#FFC17B` · `#53205D` |
| `pantone-2027` | Pantone 2027 · Aqua Splash | `#081D21` · `#102C31` · `#85CED1` |

**Sistema** (`system`) sigue la preferencia de modo claro u oscuro del sistema
operativo y usa Noche índigo cuando no hay preferencia clara. Es el valor inicial
al integrar el selector y sirve para volver a seguir el sistema.

Pantone anunció **PANTONE 14-4812 Aqua Splash** como su Color del Año 2027 el
1 de diciembre de 2026. MXVI lo usa como acento sobre superficies azul verdoso
profundo y adopta `#85CED1` como aproximación sRGB para pantalla. El fondo, la
superficie y el acento de hover son valores de interfaz de MXVI.
[Comunicado de Pantone](https://www.pantone.com/articles/press-releases/pantone-announces-color-of-the-year-2027-aqua-splash) ·
[Paletas de Pantone](https://www.pantone.com/articles/color-of-the-year/pantone-color-of-the-year-2027-aqua-splash-color-palettes) ·
[Referencia de la aproximación sRGB](https://pantonecolors.net/pantone/aqua-splash-14-4812-tcx/).

## Web y WebViews

Carga el script clásico antes del CSS para aplicar la preferencia antes de
pintar. El bundle ya incluye las paletas, y `themes.js` funciona también sin
`mxvi.js`. Incluye la [vista de Configuración → Apariencia](/catalog/molecules/theme-settings)
en la navegación de la app y copia el marcado del selector.

```html
<head>
  <script src="/mxvi/themes.js"></script>
  <link rel="stylesheet" href="/mxvi/mxvi.css">
</head>
```

- El script escribe `data-mx-theme` en `<html>` con la paleta resuelta. El CSS
  usa Noche índigo si el atributo falta. Para fijar una paleta sin JavaScript,
  escribe el ID de la paleta en el atributo de `<html>`.
- Para consumir los roles sin el bundle, carga [`tokens.css`](/mxvi/tokens.css)
  seguido de [`themes.css`](/mxvi/themes.css). Carga `themes.css` después de
  los componentes si importas sus hojas por separado.
- La preferencia se guarda en `localStorage` (`mxvi.theme`) y se sincroniza
  entre pestañas del mismo origen. Usa `data-mx-theme-key="mi-app.theme"` en el
  script cuando varias aplicaciones en el mismo origen requieran preferencias
  independientes. Si el almacenamiento está deshabilitado, la elección
  permanece en memoria mientras la página esté abierta.
- Si el framework monta la vista después de cargar el documento, llama a
  `MXVITheme.init(contenedor)` después de montar. El contenedor incluye el
  selector como descendiente. En una app con renderizado en servidor, monta
  el selector después de hidratar si el framework controla sus opciones.

| API web | Contrato |
|---|---|
| `MXVITheme.options` | Mapa de ID a etiqueta predeterminada, en el orden del selector. |
| `MXVITheme.get()` | Devuelve `{ preference, theme }`. En modo Sistema, `preference` es `system` y `theme` es `light` o `dark`. |
| `MXVITheme.set(id)` | Valida, guarda y aplica el ID. Lanza `RangeError` para un ID desconocido. |
| `MXVITheme.init(contenedor)` | Inicializa los selectores descendientes. Sin argumento, recorre el documento. Los `<option>` declarados personalizan las etiquetas de los ID correspondientes. |
| `mxvi:themechange` | Evento de `document` con `{ preference, theme }` en `detail`. Lee el estado inicial con `get()`. |

Usa `--color-background`, `--color-surface`, `--color-text`,
`--color-text-secondary`, `--color-border` y `--color-accent` en componentes
propios. Usa `--color-danger` y `--color-success` con texto o ícono que indique
el estado. Las tarjetas de marca y promo tienen fondos propios. Si el logotipo
de color va directamente sobre el fondo invertido, usa una superficie que lo
distinga o el recurso monocromo del [catálogo de marca](/brand/logo).

## Aplicaciones nativas y terminal

1. Toma [`tokens.css`](/mxvi/tokens.css) como mapa base. Genera o importa las
   variantes con los bloques de `:root[data-mx-theme]` de
   [`themes.css`](/mxvi/themes.css) y resuelve las referencias `var(...)` contra
   la paleta activa. Adapta los roles a recursos de color de la plataforma.
2. Crea Configuración → Apariencia (o el panel de preferencias de la TUI) con
   el selector nativo o su equivalente operable con teclado. Usa los ID de la
   tabla y persiste la preferencia con el almacenamiento de configuración de tu
   app. Aplica la paleta antes de mostrar la primera pantalla.
3. Observa la preferencia del sistema cuando el usuario elija `system`. Si la
   plataforma no puede detectar el esquema, resuelve `system` a `dark`.
4. En CLI/TUI, respeta el [contrato de color de Terminal](/platforms/terminal/foundations)
   y aplica las paletas por rol al renderizador que admita esos colores. Mantén
   la opción de texto sin color y las señales textuales para foco y selección.

## Incorporar el próximo año

1. Verifica el anuncio del Pantone Color Institute y registra fecha, nombre,
   código, fuente primaria y referencia digital para la aproximación en pantalla.
2. Añade un ID `pantone-AAAA` al final del registro de `themes.js` y un bloque
   en `themes.css` con su `color-scheme`. Reutiliza los roles existentes y conserva
   los ID de años anteriores para que las preferencias guardadas sigan válidas.
3. Actualiza la tabla, las opciones traducidas de la vista y los casos de prueba.
   Revisa contraste de texto y foco, estados, legibilidad de marca, navegación
   por teclado, recarga, cambio de sistema y publicación en el bundle y ZIP.
