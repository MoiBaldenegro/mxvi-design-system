# Avisos de terceros de MXVI

Este inventario acompaña a `mxvi/` en Pages y en los cinco ZIP. El archivo
`mxvi/LICENSE` contiene el aviso MIT del material original de MXVI.

## Fuentes

Geist Sans (normal y cursiva), Geist Mono y Geist Pixel Circle proceden de
[Geist de Vercel](https://vercel.com/font), en colaboración con basement.studio.
Se distribuyen bajo SIL Open Font License 1.1. El aviso de copyright y el texto
de la licencia se incluyen en [fonts/LICENSE.txt](fonts/LICENSE.txt). Conserva
ambos al redistribuir las fuentes.

## Símbolos de `assets/sprite.svg`

| ID | Fuente y titular del arte | Términos de la variante distribuida |
| --- | --- | --- |
| `html` | Logotipo HTML5 del W3C. Los cuatro trazados coinciden con [SVGL](https://github.com/pheralb/svgl/blob/main/static/library/html5.svg). | [Logotipo HTML5 del W3C](https://www.w3.org/html/logo/), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Esta variante ajusta trazados y tonos respecto de la insignia original y los incorpora como símbolo del sprite. [Atribución del W3C](https://www.w3.org/html/logo/faq.html). |
| `css` | Logotipo de CSS del CSS-Next Community Group. Los trazados coinciden con [SVGL](https://github.com/pheralb/svgl/blob/main/static/library/css.svg). | El [logotipo de CSS](https://github.com/CSS-Next/logo.css) se publicó bajo [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Esta variante usa trazados distintos de los del SVG oficial y los incorpora al sprite. |
| `webassembly` | Trazado coincidente con [Simple Icons](https://github.com/simple-icons/simple-icons/blob/develop/icons/webassembly.svg). | [Arte original de Carlos Baraza Haro](https://github.com/WebAssembly/web-assembly-logo), publicado bajo [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). La variante empaquetada es monocromática y se incorporó al sprite. |
| `rust` | Logotipo de Rust de la Rust Foundation. Trazado coincidente con [SVGL](https://github.com/pheralb/svgl/blob/main/static/library/rust.svg). | [Arte original](https://github.com/rust-lang/rust-artwork/tree/main/logo) bajo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Se usa una versión de un solo trazado que hereda el color y se incorporó al sprite. Rige también la [política de marcas de Rust](https://rustfoundation.org/policy/rust-trademark-policy/). |
| `verified` | [Check Circle sólido, Heroicons 1.0.6](https://raw.githubusercontent.com/tailwindlabs/heroicons/v1.0.6/optimized/solid/check-circle.svg), © 2020 Refactoring UI Inc. | [MIT](assets/licenses/Heroicons-MIT.txt). Se conserva el trazado, las reglas de relleno, el color heredado y el `viewBox` del original al convertirlo en símbolo SVG. Incluye este aviso al redistribuirlo. |
| `icon-code`, `icon-network`, `icon-file`, `icon-shield`, `icon-server`, `icon-layers`, `icon-module` | Geometrías originales de MXVI creadas para el catálogo. | MIT de MXVI (`mxvi/LICENSE`). |
| `icon-repository`, `icon-people`, `icon-video`, `icon-message`, `icon-terminal`, `icon-spark`, `icon-panels` | Geometrías originales de MXVI creadas para el catálogo. | MIT de MXVI (`mxvi/LICENSE`). |
| `mxvi-m`, `mxvi-x`, `mxvi-v`, `mxvi-i` | Letras del logotipo de MXVI. | Material original cubierto por el aviso MIT de MXVI. |

Se conserva el [aviso MIT de SVGL](assets/licenses/SVGL-MIT.txt) para los
trazados coincidentes de HTML5, CSS y Rust. Las licencias del arte gráfico y
las condiciones de uso de las marcas se aplican por separado.

### Variantes retiradas

El [inventario del issue #8](https://github.com/MoiBaldenegro/mxvi-design-system/blob/69740e1f16e2fd762cae724b46be82c3620029d0/mxvi/THIRD-PARTY-NOTICES.md)
registra los trazados, las marcas identificadas y sus políticas. Esa evidencia
no establecía una autorización de redistribución para estas variantes. Se
retiraron del sprite del paquete. Las demos web recuperan los logotipos que
utilizaban en un sprite separado en `assets/examples/brand-sprite.svg`,
disponible en Pages. Las equivalencias genéricas del paquete son:

| IDs anteriores | Recurso genérico en el paquete |
| --- | --- |
| `react`, `node`, `typescript` | `icon-code`, `icon-network` e `icon-file`, respectivamente. |
| `htb`, `aws`, `cloudflare-cloud`, `nestjs` | `icon-shield`, `icon-server`, `icon-layers` e `icon-module`, respectivamente. |
| `github`, `linkedin`, `youtube`, `x` | `icon-repository`, `icon-people`, `icon-video` e `icon-message`, respectivamente. |
| `claude-code`, `claude` | `icon-terminal` e `icon-spark`, respectivamente. |
| `anthropic-wordmark`, `github-wordmark` | `icon-panels`. |
| `instagram`, `anthropic`, `bash`, `strava`, `twitch`, `htb-wordmark`, `cloudflare`, `bun`, `opencode`, `tauri`, `astro`, `astro-wordmark` | Sin referencias en los ejemplos del catálogo. |

El ID `verified` conserva su nombre con el trazado documentado arriba.
