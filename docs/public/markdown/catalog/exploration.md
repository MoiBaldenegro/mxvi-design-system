---
title: Investigación de interfaces
---

# Investigación de interfaces

## Auditoría MXVI

La versión de referencia prioriza tarjetas estáticas, cronologías editoriales, búsqueda de contenido y composiciones Bento. El contraste viene de la noche índigo, los separadores finos, títulos Geist Pixel y ciruela en dosis pequeñas. Se revisaron las foundations, el catálogo, hojas CSS y tokens, las guías de web, escritorio y móvil y la distribución de Markdown para agentes. El corte de la exploración fue noviembre de 2026.

La preparación de VitePress genera ejemplos, paquetes y contexto de IA para GitHub Pages. El índice CSS del sitio de marca y su manifiesto corresponden a componentes que el sitio usa; la traza para productos se publica en el bundle de catálogo y como hoja de extensión. En escritorio la guía contempla paleta de comandos; añadir una segunda especificación general duplicaría ese patrón. En terminal faltaban reglas de celdas, color por capacidades y restauración del estado del emulador.

Hay dos ritmos en la documentación base: la guía de plataformas enumera la escala amplia de espaciado y el ADN visual fija 14 px para el catálogo concreto. La traza sigue `--gap-card` según el catálogo. En terminal se usa la métrica de celdas, documentada en su propia extensión.

## Descubrimientos

| Referencias directas | Observación aplicable |
| --- | --- |
| [Chrome DevTools Performance](https://developer.chrome.com/docs/devtools/performance/reference), [Vercel Runtime Logs](https://vercel.com/docs/logs/runtime), [Stripe Workbench](https://docs.stripe.com/workbench) | La escala compartida revela paralelismo. Separar el índice del detalle conserva el contexto al investigar un evento. Workbench vincula las solicitudes con las herramientas del contexto de desarrollo. |
| [Observable Plot](https://observablehq.github.io/plot/), [React Flow](https://reactflow.dev/), [FigJam](https://www.figma.com/figjam/) | Marcas mínimas y escalas explícitas permiten comparar. Un grafo o lienzo abre navegación por relaciones y requiere un modelo adicional de foco y lectura lineal. |
| [Quicklinks de Raycast](https://manual.raycast.com/quicklinks), [Linear](https://linear.app/changelog), [Cursor](https://cursor.com/docs/agent/overview), [Arc](https://arc.net/) | Inventarios de comandos y acciones cercanas al objeto reducen navegación. La búsqueda del catálogo y la paleta de escritorio ya cubren la base; Arc se tomó como antecedente de organización lateral, con su retirada anunciada en su sitio. |
| [Awwwards](https://www.awwwards.com/), [Siteinspire](https://www.siteinspire.com/), [Lapa Ninja](https://www.lapa.ninja/), [Holographik](https://holographik.co/), [Framer Scroll Transforms](https://www.framer.com/academy/lessons/scroll-transforms) | La tipografía de gran escala y la composición editorial son expresivas; los efectos ligados a scroll pierden valor en vistas densas donde los datos deben quedar estables. |
| [Mobbin](https://mobbin.com/), [Refero](https://refero.design/), [Dribbble](https://dribbble.com/) | Índices útiles para encontrar listas, detalles y exploración editorial. Las capturas aisladas dan poca evidencia del comportamiento por teclado. |
| [21st](https://21st.dev/), [Magic UI Bento Grid](https://magicui.design/docs/components/bento-grid), [Aceternity](https://ui.aceternity.com/), [Kokonut](https://kokonutui.com/), [Animate UI](https://animate-ui.com/), [Origin → coss](https://coss.com/ui), [ReUI](https://reui.io/) | Los registros reúnen contenedores Bento, efectos y primitives. Las cuadrículas Bento ya tienen un equivalente MXVI. La animación de presencia aporta poco al detalle técnico que se abre bajo demanda. |
| [Charm](https://charm.land/), [Bubble Tea](https://github.com/charmbracelet/bubbletea), [Lip Gloss](https://github.com/charmbracelet/lipgloss), [Bubbles](https://github.com/charmbracelet/bubbles), [Gum](https://github.com/charmbracelet/gum), [Huh?](https://github.com/charmbracelet/huh) | Loop de eventos, perfil de color y widgets como capas independientes. Gum muestra el valor de una herramienta pequeña componible. Huh? estructura decisiones como formularios, una necesidad futura si una aplicación pasa de lectura a edición. |
| [Ink](https://github.com/vadimdemedes/ink), [OpenTUI](https://opentui.com/), [Textual](https://textual.textualize.io/), [Rich](https://rich.readthedocs.io/en/stable/console.html), [Ratatui](https://ratatui.rs/) | Ink y OpenTUI encajan con interfaces declarativas; Textual con widgets y pruebas de interacción; Rich distingue perfiles de color y salida; Ratatui compone por regiones de celdas. Node estándar basta para el tamaño de este ejemplo y permite reutilizar su renderizador en las docs. |
| [btop](https://github.com/aristocratos/btop), [Yazi](https://yazi-rs.github.io/), [Lazygit](https://github.com/jesseduffield/lazygit) | btop comprime métricas continuas; Yazi protege el contexto al previsualizar; Lazygit acompaña el trabajo principal con atajos. El monitor adapta esos principios con dos recursos, una selección marcada y un inspector que se mantiene al apilar la vista. |
| [Claude Code interactivo](https://code.claude.com/docs/en/interactive-mode), [Codex CLI](https://developers.openai.com/codex/cli), [OpenCode TUI](https://opencode.ai/docs/cli/tui/), [GitHub CLI](https://cli.github.com/manual/gh_help_environment) | La terminal interactiva distingue navegación y acciones de ejecución; los modos estructurados hacen reutilizable el mismo flujo desde scripts. Las preferencias de color y teclado pertenecen al contrato. |

El visor de investigación devolvió acceso denegado o contenido sin recuperar para Godly, Behance, Land-book, Cult UI y Motion Primitives Dock. Se usaron el sitio de Holographik y el changelog de Linear tras fallar los enlaces iniciales. El despliegue MXVI devolvió HTTP 200 desde Node. La auditoría de los contratos usó los archivos canónicos locales. Las referencias se usaron para el análisis; el código y las muestras se desarrollaron en el repositorio.

## Curaduría

Ponderación de 30 % visual, 25 % afinidad, 20 % innovación, 15 % utilidad, 10 % relevancia. Se retienen solo candidatos con total ≥ 8.5 y afinidad ≥ 8. Las notas son una evaluación de los candidatos en MXVI y de sus condiciones de uso.

| Candidato | Visual | Afinidad | Innovación | Utilidad | Relevancia | Total | Evaluación |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Traza de ejecución | 9 | 9.5 | 8 | 9 | 9 | **8.93** | Añade una escala común al historial, combina lectura de solapamiento con una sola expansión nativa y conserva los separadores de las filas MXVI. |
| Monitor de recursos con inspector | 8.5 | 9 | 8 | 9.5 | 9 | **8.73** | El foco sobrevive al cambio de tamaño y la lectura sigue disponible en CLI. Combina monitor e historial pequeño con el inspector de selección. |
| Bento animado | 8 | 8 | 6 | 5 | 8 | 7.15 | La asimetría ya existe. Transformar tarjetas con scroll añade una dependencia de movimiento a la misma composición. |
| Dock contextual deformable | 9 | 6 | 8 | 7 | 7 | 7.55 | La acción cercana al objeto tiene valor, pero la ampliación por puntero altera el objetivo y la geometría. |
| Tipografía cinética al desplazarse | 9 | 6 | 7 | 5 | 8 | 7.15 | La personalidad editorial es fuerte. El desplazamiento continuo compite con el papel semántico de los títulos Geist Pixel. |
| Paleta global de acciones | 8 | 9 | 6 | 8 | 9 | 7.95 | Los atajos y resultados son útiles; la guía de escritorio ya define este patrón. |
| Editor nodal espacial | 8.5 | 7 | 9 | 7 | 9 | 8.05 | Permite editar dependencias con valor real en flujos. Requiere una alternativa lineal de teclado y semántica de aristas. |
| Panel de agentes y aprobaciones | 8 | 8.5 | 8 | 7 | 9 | 8.08 | La actividad concurrente merece inspección. La representación de riesgo, el foco estable y la revocación dependen de un motor y casos reales de uso. |

## Adaptaciones seleccionadas

- **Traza web.** La vista de rendimiento aporta regla, pasos alineados e inspección. Se conserva la comparación temporal y se sustituye el zoom de perfiles por un inspector inline que reutiliza la anatomía de tarjeta y fila MXVI. La duración y los resultados se leen en texto. Hay variantes de vista amplia y compacta, apertura exclusiva y múltiple. [Demo funcional y contrato](/catalog/organisms/execution-trace).
- **Monitor Terminal.** Los paneles densos de btop y la previsualización de Yazi se convierten en medición local con bandas por celda e inspector para el foco activo. El modo compacto coloca los detalles debajo; el modo sin color conserva selección y valores. La salida JSON expone los mismos datos para scripts. [Demo, captura y comandos](/platforms/terminal/monitor).

## Paradigmas para explorar después

- **IDE y notebooks.** La traza puede vincular resultados a una celda o tarea, con navegación por encabezados y acceso a la salida lineal. Validar el contraste con el tema anfitrión y el contexto que se conserva al colapsar.
- **Interfaces conversacionales.** Una cronología plegable puede hacer visibles la procedencia y el estado de llamadas. Antes de diseñar aprobaciones, definir permisos y cómo se cancela una acción en curso.
- **Señalización y tableros operativos.** El monitor sugiere una variante de solo lectura con unidades grandes, actualización acotada y una señal textual de datos caducados. Evaluar distancia y legibilidad antes de proponer una plataforma nueva.
