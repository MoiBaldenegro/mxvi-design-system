---
title: Componentes de terminal
---

# Componentes de terminal

| Patrón | Anatomía, estados y reglas |
| --- | --- |
| Medidor inline | Rótulo, cifra, unidad y banda de celdas. Largo fijo por grupo y cifra alineada. Un dato ausente se muestra como `N/D` y deja la banda vacía. La banda admite Unicode y ASCII. |
| Selector + inspector | Filas bajo una cabecera. Una fila lleva `>` y acento cuando está disponible. Las flechas y `j/k` cambian la selección y el inspector presenta unidades, detalles y muestras recientes. La fuente de datos sigue separada de la vista. |
| Barra de teclas | Alineada al inicio, separada por un trazo. Indica las acciones disponibles con verbo. En compacto se parte en dos líneas. En el mínimo queda visible salir. |
| Estado de muestreo | `EN VIVO` o `PAUSA` en la cabecera. Espacio alterna; `r` obtiene una lectura puntual. El estado se conserva al cambiar de selección. |

Los cuatro patrones se componen en el [monitor local](/platforms/terminal/monitor). Usa `text`, `secondary`, `border` y `accent` desde la [paleta de terminal](/platforms/terminal/foundations). Mantén los rótulos breves en CLI; sustituye el selector por argumentos o campos estructurados. Para otra TUI conserva los estados, la restauración de la terminal y el acceso a los valores aun cuando omitas la banda.

La densidad y el acceso a valores exactos se estudiaron en [btop](https://github.com/aristocratos/btop). La pareja selección/inspector se basa en principios observados en [Yazi](https://yazi-rs.github.io/) y el acceso visible por teclado en [Lazygit](https://github.com/jesseduffield/lazygit). Consulta la [curaduría](/catalog/exploration).
