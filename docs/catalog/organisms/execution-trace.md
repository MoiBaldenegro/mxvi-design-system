---
title: Traza de ejecución
---

# Traza de ejecución

Organismo para comparar la duración y el solapamiento de pasos de una ejecución. Cada paso abre su intervalo exacto y el resultado sin salir de la escala común.

```html preview
<section class="mx-card mx-execution-trace" aria-labelledby="trace-title">
  <header class="mx-execution-trace__header">
    <h2 id="trace-title">Compilación de documentación</h2>
    <p class="mx-execution-trace__meta">4 pasos · 6.0 s</p>
  </header>
  <div class="mx-execution-trace__axis" aria-hidden="true">
    <div class="mx-execution-trace__scale"><span>0 s</span><span>3 s</span><span>6 s</span></div>
  </div>
  <details name="build-trace">
    <summary>
      <span class="mx-execution-trace__label">Preparar entorno</span>
      <span class="mx-execution-trace__track" style="--mx-trace-start: 0%; --mx-trace-length: 20%" aria-hidden="true"></span>
      <span class="mx-execution-trace__duration">1.2 s</span>
    </summary>
    <dl class="mx-execution-trace__detail">
      <dt>Intervalo</dt><dd>De 0.0 s a 1.2 s</dd>
      <dt>Estado</dt><dd>Completado. Se resolvió el entorno de compilación.</dd>
    </dl>
  </details>
  <details name="build-trace" open>
    <summary>
      <span class="mx-execution-trace__label">Compilar documentación</span>
      <span class="mx-execution-trace__track" style="--mx-trace-start: 15%; --mx-trace-length: 68.333%" aria-hidden="true"></span>
      <span class="mx-execution-trace__duration">4.1 s</span>
    </summary>
    <dl class="mx-execution-trace__detail">
      <dt>Intervalo</dt><dd>De 0.9 s a 5.0 s</dd>
      <dt>Estado</dt><dd>Completado. Se generaron las páginas estáticas.</dd>
    </dl>
  </details>
  <details name="build-trace">
    <summary>
      <span class="mx-execution-trace__label">Validar navegación</span>
      <span class="mx-execution-trace__track" style="--mx-trace-start: 36.667%; --mx-trace-length: 36.667%" aria-hidden="true"></span>
      <span class="mx-execution-trace__duration">2.2 s</span>
    </summary>
    <dl class="mx-execution-trace__detail">
      <dt>Intervalo</dt><dd>De 2.2 s a 4.4 s</dd>
      <dt>Estado</dt><dd>Completado. Se verificaron las rutas del catálogo.</dd>
    </dl>
  </details>
  <details name="build-trace">
    <summary>
      <span class="mx-execution-trace__label">Publicar vista previa</span>
      <span class="mx-execution-trace__track" style="--mx-trace-start: 90%; --mx-trace-length: 10%" aria-hidden="true"></span>
      <span class="mx-execution-trace__duration">0.6 s</span>
    </summary>
    <dl class="mx-execution-trace__detail">
      <dt>Intervalo</dt><dd>De 5.4 s a 6.0 s</dd>
      <dt>Estado</dt><dd>Delegado. El paso comprobó el entorno y dejó la publicación a integración continua.</dd>
    </dl>
  </details>
</section>
```

| Parte | Contrato |
| --- | --- |
| Contenedor | `.mx-card` aporta la [superficie, el borde y la sombra](/catalog/molecules/cards). La traza ajusta el padding a una unidad para concentrar la lectura. |
| Cabecera | Título en Geist Pixel; totales y escala en Geist Mono. |
| Resumen | Reutiliza la composición de la [fila de resultado](/catalog/molecules/result-row): título, metadatos y separador horizontal. |
| Intervalo | Un mismo origen y fin para todos los pasos; ciruela en el borde de la barra activa. |
| Detalle | Intervalo y estado en texto. Usa una frase corta para explicar fallos, omisiones o bloqueos. |

## Estados y composición

- Para cada paso, calcula `--mx-trace-start` y `--mx-trace-length` como porcentajes del dominio total. Usa valores finitos entre 0 y 100 %, con suma de inicio y longitud de hasta 100 %. Conserva la unidad en las etiquetas. Un paso instantáneo puede tener longitud cero.
- Ordena por inicio. Usa `name` exclusivo por instancia para que solo se abra un paso, u omítelo para comparar varios detalles. El estado cerrado deja visible duración y posición. Usa `open` si un paso requiere atención inicial.
- Puedes agrupar unas pocas fases bajo la cabecera de un job de CI, una importación, o una solicitud con operaciones en paralelo. Para series extensas, filtra o agrupa por fase antes de renderizar. Si aún no hay datos, muestra un estado textual en lugar de una escala vacía.
- En web compacta la banda baja bajo la etiqueta y la duración. Tab lleva a cada control, Enter o Espacio lo abre, y el foco se mantiene sobre el resumen. Las barras son decorativas para lectores de pantalla, que reciben duración e intervalo en texto. La interacción es instantánea y funciona en colores forzados.
- Para agentes y otras plataformas, conserva la escala, el orden y el detalle bajo demanda. Esta implementación es HTML/CSS para web y vistas embebidas; la adaptación nativa debe usar controles de expansión de su plataforma.

**Tokens:** `--color-background`, `--color-surface`, `--color-text`, `--color-text-secondary`, `--color-border`, `--color-border-strong`, `--color-accent`, `--gap-card`, `--radius-square`, `--shadow-card-rest`, `--font-display`, `--font-mono`. Las propiedades de intervalo representan datos por paso.

Con una instalación desglosada, carga la hoja de tarjetas y `mxvi/extensions/execution-trace.css` además de fonts, tokens y base. El bundle `mxvi.css` ya incluye las dos hojas.

La regla compartida de tiempo proviene de las vistas de [Chrome DevTools](https://developer.chrome.com/docs/devtools/performance/reference) y la inspección puntual de [Vercel Runtime Logs](https://vercel.com/docs/logs/runtime). La [investigación](/catalog/exploration) documenta la adaptación.
