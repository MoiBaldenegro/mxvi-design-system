---
title: Traza de ejecución
---

# Traza de ejecución

Organismo para comparar la duración y el solapamiento de pasos de una ejecución. Cada paso abre su intervalo exacto y el resultado sin salir de la escala común.

## Ejemplo de CI

Cinco jobs de la [ejecución pública #3129833058 de GitLab CI](https://gitlab.com/gitlab-org/gitlab/-/pipelines/3129833058).
El origen es el primer inicio de la muestra y el extremo derecho es su último fin.
Las duraciones se calculan restando las marcas de tiempo de cada job.
Los primeros cuatro jobs se solapan y el último empieza varios minutos después.

```html preview
<section class="mx-card mx-execution-trace" aria-labelledby="trace-title">
  <header class="mx-execution-trace__header">
    <h2 id="trace-title">GitLab CI · #3129833058</h2>
    <p class="mx-execution-trace__meta">5 pasos · 566.121 s</p>
  </header>
  <div class="mx-execution-trace__axis" aria-hidden="true">
    <div class="mx-execution-trace__scale"><span>0 s</span><span>283.060 s</span><span>566.121 s</span></div>
  </div>
  <details name="gitlab-ci-trace">
    <summary>
      <span class="mx-execution-trace__label">detect-previous-failed-tests</span>
      <span class="mx-execution-trace__track" style="--mx-trace-start: 0.000000%; --mx-trace-length: 8.812957%" aria-hidden="true"></span>
      <span class="mx-execution-trace__duration">49.892 s</span>
    </summary>
    <dl class="mx-execution-trace__detail">
      <dt>Intervalo</dt><dd>De 0.000 s a 49.892 s</dd>
      <dt>Estado</dt><dd>Completado</dd>
    </dl>
  </details>
  <details name="gitlab-ci-trace">
    <summary>
      <span class="mx-execution-trace__label">e2e-test-pipeline-generate</span>
      <span class="mx-execution-trace__track" style="--mx-trace-start: 0.033385%; --mx-trace-length: 17.824458%" aria-hidden="true"></span>
      <span class="mx-execution-trace__duration">100.908 s</span>
    </summary>
    <dl class="mx-execution-trace__detail">
      <dt>Intervalo</dt><dd>De 0.189 s a 101.097 s</dd>
      <dt>Estado</dt><dd>Completado</dd>
    </dl>
  </details>
  <details name="gitlab-ci-trace">
    <summary>
      <span class="mx-execution-trace__label">retrieve-tests-metadata</span>
      <span class="mx-execution-trace__track" style="--mx-trace-start: 0.046810%; --mx-trace-length: 0.459089%" aria-hidden="true"></span>
      <span class="mx-execution-trace__duration">2.599 s</span>
    </summary>
    <dl class="mx-execution-trace__detail">
      <dt>Intervalo</dt><dd>De 0.265 s a 2.864 s</dd>
      <dt>Estado</dt><dd>Fallido</dd>
    </dl>
  </details>
  <details name="gitlab-ci-trace">
    <summary>
      <span class="mx-execution-trace__label">rspec:file-based-selection</span>
      <span class="mx-execution-trace__track" style="--mx-trace-start: 0.099625%; --mx-trace-length: 57.272385%" aria-hidden="true"></span>
      <span class="mx-execution-trace__duration">324.231 s</span>
    </summary>
    <dl class="mx-execution-trace__detail">
      <dt>Intervalo</dt><dd>De 0.564 s a 324.795 s</dd>
      <dt>Estado</dt><dd>Fallido</dd>
    </dl>
  </details>
  <details name="gitlab-ci-trace">
    <summary>
      <span class="mx-execution-trace__label">export-predictive-test-metrics</span>
      <span class="mx-execution-trace__track" style="--mx-trace-start: 91.594200%; --mx-trace-length: 8.405800%" aria-hidden="true"></span>
      <span class="mx-execution-trace__duration">47.587 s</span>
    </summary>
    <dl class="mx-execution-trace__detail">
      <dt>Intervalo</dt><dd>De 518.534 s a 566.121 s</dd>
      <dt>Estado</dt><dd>Fallido</dd>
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

## Reproducir la muestra

Desde la raíz del repositorio, ejecuta `node scripts/trace-ci-example.mjs --write`
para regenerar el HTML con los nombres, estados y marcas de tiempo de
`tests/fixtures/gitlab-ci-jobs.json`. Usa `--refresh` en lugar de `--write`
para volver a descargar los cinco registros públicos de GitLab y regenerar el HTML.

`npm test` comprueba los intervalos y la sincronización con la muestra.
Para verificar la geometría, los textos y la navegación por teclado en Chromium,
define `PLAYWRIGHT_BROWSERS_PATH=0` en tu shell. Instala el navegador con
`npx playwright install chromium --only-shell` y ejecuta `npm run test:trace:browser`.

## Estados y composición

- Para cada paso, calcula `--mx-trace-start` y `--mx-trace-length` como porcentajes del dominio total. Usa valores finitos entre 0 y 100 %, con suma de inicio y longitud de hasta 100 %. Conserva la unidad en las etiquetas. Un paso instantáneo puede tener longitud cero.
- Ordena por inicio. Usa `name` exclusivo por instancia para que solo se abra un paso, u omítelo para comparar varios detalles. El estado cerrado deja visible duración y posición. Usa `open` si un paso requiere atención inicial.
- Puedes agrupar unas pocas fases bajo la cabecera de un job de CI, una importación, o una solicitud con operaciones en paralelo. Para series extensas, filtra o agrupa por fase antes de renderizar. Si aún no hay datos, muestra un estado textual en lugar de una escala vacía.
- En web compacta la banda baja bajo la etiqueta y la duración. Tab lleva a cada control, Enter o Espacio lo abre, y el foco se mantiene sobre el resumen. Las barras son decorativas para lectores de pantalla, que reciben duración e intervalo en texto. La interacción es instantánea y funciona en colores forzados.
- Para agentes y otras plataformas, conserva la escala, el orden y el detalle bajo demanda. Esta implementación es HTML/CSS para web y vistas embebidas; la adaptación nativa debe usar controles de expansión de su plataforma.

**Tokens:** `--color-background`, `--color-surface`, `--color-text`, `--color-text-secondary`, `--color-border`, `--color-border-strong`, `--color-accent`, `--gap-card`, `--radius-square`, `--shadow-card-rest`, `--font-display`, `--font-mono`. Las propiedades de intervalo representan datos por paso.

Con una instalación desglosada, carga la hoja de tarjetas y `mxvi/extensions/execution-trace.css` además de fonts, tokens y base. El bundle `mxvi.css` ya incluye las dos hojas.

La regla compartida de tiempo proviene de las vistas de [Chrome DevTools](https://developer.chrome.com/docs/devtools/performance/reference) y la inspección puntual de [Vercel Runtime Logs](https://vercel.com/docs/logs/runtime). La [investigación](/catalog/exploration) documenta la adaptación.
