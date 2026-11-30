---
title: Selector de tokens
---

<script setup>
import { withBase } from 'vitepress'
</script>

# Fila de valor y selector filtrable

**Nivel** · Fila CLI y organismo TUI · `terminal/token-picker.mjs`

Encuentra un token por su nombre o valor. La demo usa las declaraciones
reales de `mxvi/tokens.css` y el renderizador de celdas de la terminal.
Escribe una búsqueda, mueve la selección y pulsa Elegir para ver la salida.

<iframe :src="withBase('/terminal/picker.html')" title="Demo interactiva del selector de tokens MXVI" class="token-picker-demo" loading="lazy"></iframe>

<style scoped>
.token-picker-demo {
  border: 1px solid var(--color-border-strong);
  display: block;
  width: 100%;
  min-height: 510px;
}
</style>

## Ejecutar en la terminal

Usa Node.js 20 o superior en la raíz del repositorio o del
[paquete Terminal](/downloads/mxvi-terminal-markdown.zip).

```bash
node terminal/tokens.mjs list accent
node terminal/tokens.mjs list "border rgba" --json
node terminal/tokens.mjs list -- --color-accent
node terminal/tokens.mjs pick accent
node terminal/tokens.mjs pick --ascii --color none --json
```

La **fila CLI** alinea nombres antes de mostrar el valor. `list` devuelve
un array JSON de objetos `{name, value}` con `--json`. Una consulta sin
resultados devuelve `[]` en JSON y salida vacía en texto. Las palabras de
la consulta se buscan en cualquier orden y sin distinguir mayúsculas. Usa
`--` antes de una consulta que empiece con guiones.

El **selector TUI** requiere entrada y salida TTY. Mientras se escribe,
muestra el total y el valor del token enfocado. Usa el marcador `>` para
señalar selección incluso sin color y desplaza la lista para mantener
visible esa fila. Conserva el filtro y la selección al redimensionar.

| Entrada | Acción |
| --- | --- |
| Texto y Retroceso | Editar el filtro. Una edición enfoca la primera coincidencia. |
| Flechas arriba/abajo | Mover el foco entre coincidencias. |
| Ctrl+U | Vaciar el filtro. |
| Enter | Restaurar la terminal y emitir solo la fila elegida o su objeto JSON. |
| Esc o Ctrl+C | Restaurar la terminal y cancelar la selección. |

A partir de 72 columnas de contenido, el valor aparece junto a la lista.
Desde 32 columnas aparece debajo. Con menos de 32 columnas o de 11 filas
se muestra cómo salir y recuperar la vista. Se reserva una columna física.
Los nombres y valores de MXVI se representan en ASCII imprimible. La
opción `--ascii` sustituye los bordes Unicode por `-` y `|`.

La CLI usa stdout para los resultados y stderr para errores de uso
(código 2). Esc finaliza con código 1 y Ctrl+C con 130. Por defecto, las
tuberías, `NO_COLOR` y `TERM=dumb` usan texto plano para `list`.
El JSON se emite sin códigos de color. El tema reutiliza los roles
`background`, `border`, `text`, `secondary` y `accent` del
[contrato Terminal](/platforms/terminal/foundations).

Referencias de interacción · [Charm Gum](https://github.com/charmbracelet/gum) · [OpenTUI](https://opentui.com/) · [Claude Code interactivo](https://code.claude.com/docs/en/interactive-mode) · [OpenCode TUI](https://opencode.ai/docs/tui/).
