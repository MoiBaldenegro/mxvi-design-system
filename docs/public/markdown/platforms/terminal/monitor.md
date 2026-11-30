---
title: Monitor local
---

<script setup>
import { withBase } from 'vitepress'
</script>

# Monitor local

Inspecciona CPU, memoria y tiempo activo del equipo. La CLI sirve a automatizaciones y la TUI permite inspeccionar los detalles y hasta seis muestras recientes de cada métrica. Ambas leen el mismo modelo a través de `node:os`.

<div class="terminal-preview">
  <iframe :src="withBase('/terminal/monitor.html')" title="Ejemplo de salida del monitor MXVI Terminal" loading="lazy"></iframe>
</div>

<style scoped>
.terminal-preview { container-type: inline-size; }
.terminal-preview iframe {
  border: 1px solid var(--color-border-strong);
  display: block;
  width: 100%;
  height: 335px;
}
@container (min-width: 652px) {
  .terminal-preview iframe { height: 210px; }
}
</style>

Esta captura usa datos de ejemplo y el mismo renderizador de celdas que la app. Al estrechar la vista muestra la variante compacta ASCII. Para usar el monitor con el equipo real, ejecuta los comandos en una terminal.

## Reproducir

Ejecuta desde la raíz del repositorio o del [paquete Terminal](/downloads/mxvi-terminal-markdown.zip) con Node.js 20 o superior.

```bash
node terminal/mxvi.mjs --help
node terminal/mxvi.mjs status
node terminal/mxvi.mjs status --json
node terminal/mxvi.mjs watch
node terminal/mxvi.mjs watch --ascii --color none --static
```

| Entrada | Acción |
| --- | --- |
| Flechas arriba/abajo, `j/k` | Seleccionar CPU o memoria. |
| Espacio | Pausar o reanudar el muestreo cada segundo. |
| `r` | Tomar una muestra puntual. |
| `q`, Esc, Ctrl+C | Salir y restaurar la terminal. |

El modo ancho requiere 70 columnas de contenido y el compacto 32. Se reserva una columna física. Ambas variantes piden 14 filas. En pantallas más pequeñas se indica cómo recuperar la vista. La selección sobrevive al redimensionado. La CPU se calcula por diferencia entre muestras y queda como `N/D` en texto o `null` en JSON hasta obtener un intervalo aprovechable. La memoria es total del sistema menos libre según Node y puede diferir de la cifra de memoria disponible que presenta el SO. La CLI emite por stdout y reporta errores de uso con código 2 por stderr.

Node coincide con las herramientas de publicación del repositorio y permite una demo descargable sin paquetes externos. El tema y la representación de celdas están separados de la lectura del sistema y la sesión de entrada. Si integras estos patrones con otro runtime, sigue las [foundations](/platforms/terminal/foundations) y el [contrato de componentes](/platforms/terminal/components).
