---
title: Foundations de terminal
---

# Foundations de terminal

La terminal conserva la noche índigo, los separadores finos, la jerarquía tipográfica y la señal ciruela. El emulador controla su fuente monoespaciada y la geometría de cada celda; la jerarquía se logra con rótulos, alineación y espacio. La paleta es una extensión de [Color](/foundations/colors) y los valores ejecutables viven en `terminal/theme.mjs`.

| Rol | TrueColor | Índice xterm-256 | ANSI 16 (SGR) |
| --- | --- | --- | --- |
| Fondo | `#070716` | 232 | 49 (fondo del usuario) |
| Superficie opcional | `#101018` | 233 | 49 (fondo del usuario) |
| Borde fuerte sobre índigo | `#2C2C39` | 236 | 90 (gris del tema) |
| Texto | `#FFFFFF` | 231 | 39 (texto del usuario) |
| Secundario | `#B8B8C5` | 250 | 39 (texto del usuario) |
| Selección | `#B37AC2` | 139 | 95 |

Aplica ciruela a un indicador o borde. El marcador `>` y la posición transmiten la selección cuando la paleta del usuario altera el color o se deshabilita. Contrasta el texto y el foco en los temas soportados. Por defecto, usa texto plano al redirigir, con `TERM=dumb` o con `NO_COLOR` no vacío. Acepta una preferencia explícita `--color` de mayor prioridad. La salida legible por máquinas siempre va sin secuencias. El modo `none` elimina color, y la TUI aún usa controles de cursor para el redibujado.

## Geometría y tipografía

- Rótulos de una línea en mayúsculas, texto en capitalización normal y cifras alineadas a la derecha con unidad visible. Usa una celda de separación y dos entre grupos o paneles. Prioriza líneas cortas sobre abreviaturas irreconocibles.
- Trazos de una celda `─ │ ┼` o alternativas `- | +`; barras `■ ·` o `# .`. Usa signos de puntuación estándar para foco y atajos. Evita emoji y glifos de fuentes instalables en el camino básico.
- Mide ancho visual en celdas, descontando ANSI. Para datos arbitrarios, segmenta grafemas, mide su anchura terminal, normaliza controles y recorta sin dividir grafemas. Los glifos decorativos del ejemplo se esperan de una celda en sus terminales de prueba; usa ASCII si la configuración Unicode difiere.
- En ancho amplio conserva lista e inspector lado a lado; en compacto apílalos y preserva selección. En una ventana mínima muestra instrucciones y una salida disponible. Redibuja al cambiar el tamaño y reserva la última columna para evitar el salto automático.
- Prueba Windows Terminal/ConPTY, emuladores VT de macOS y Linux, y sesiones SSH o tmux según el producto. La profundidad que reporta el entorno puede diferir de la real; permite elegir perfil y ASCII.

## Interacción y feedback

- En CLI, usa argumentos para automatización, resultados en stdout, errores en stderr, códigos de salida y ayuda reproducible.
- En TUI, deja una salida visible. Flechas para seleccionar, Enter para abrir o confirmar cuando corresponda y Esc para regresar. Indica foco con un marcador de texto. Conserva contexto al cambiar de panel o redimensionar. En pantalla alterna restaura cursor, modo de entrada y pantalla al salir.
- Las actualizaciones reflejan trabajo o datos. Mantén la posición del foco y ofrece pausa o modo estático. Agrupa redibujados y evita spinner perpetuo. Proporciona un comando de texto que permita inspeccionar datos fuera de la pantalla alterna.
- Presenta confirmaciones destructivas con efecto, destino y una opción explícita para cancelar. Evita que una actualización en vivo cambie la acción enfocada.

Referencias de compatibilidad [Microsoft VT](https://learn.microsoft.com/en-us/windows/console/console-virtual-terminal-sequences), [NO_COLOR](https://no-color.org/), [Unicode East Asian Width](https://www.unicode.org/reports/tr11/), [Rich Console](https://rich.readthedocs.io/en/stable/console.html).
