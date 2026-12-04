# Laboratorio de motion graphics

Inventario y notas técnicas del laboratorio de motion graphics.

- **Revisado:** 2026-12-03 (America/Sao_Paulo)
- **Proyecto:** `motion-lab`
- **Motor principal:** HyperFrames
- **Pieza de referencia:** `Minha Pasta - TikTok Motion Test`
- **Repositorio público:** [cristianm-developer/motion-lab](https://github.com/cristianm-developer/motion-lab)

## Qué contiene

Este directorio es un espacio de trabajo para crear y revisar videos verticales con HTML, CSS y GSAP mediante HyperFrames. Incluye una composición promocional de seis escenas, un generador de escenas, storyboard visual y escrito, assets de imagen y sonido, cuatro renders y las skills de agente utilizadas para producir y convertir piezas.

El punto de entrada editable de la composición es `index.html`. Los seis archivos de escena están en `compositions/`. La pieza dura 18 segundos y su lienzo es 1080 × 1920.

## Repositorios y procedencia

### Repositorio del laboratorio

El laboratorio tiene su propio repositorio público: [github.com/cristianm-developer/motion-lab](https://github.com/cristianm-developer/motion-lab). Las bibliotecas grandes de terceros se documentan como enlaces Git en [`assets/library/README.md`](assets/library/README.md) y no se duplican dentro del repositorio. Los ports de motion escritos para este laboratorio permanecen en `assets/library/ported-motion-effects/`.

### Origen Git de las skills y del registro

`skills-lock.json` registra como origen de las nueve skills el repositorio GitHub [`heygen-com/hyperframes`](https://github.com/heygen-com/hyperframes), en el commit `4276039576d4bf7345f57f545723c8125eaed5a7`.

`hyperframes.json` configura el registro remoto en `https://raw.githubusercontent.com/heygen-com/hyperframes/main/registry`. Esto identifica una dependencia de contenido remoto para descubrir bloques; no significa que el registro esté clonado como otro repositorio Git dentro de esta carpeta.

## Skills instaladas

Las skills están presentes en `.agents/skills/`, `.claude/skills/` y `agent/skills/`. El lockfile enumera nueve:

| Skill | Para qué sirve |
| --- | --- |
| `hyperframes` | Contrato de composición, edición determinista, secuencia de trabajo y pautas de render. |
| `hyperframes-cli` | Uso de la CLI para preview, timeline, comprobaciones, snapshots, render y publicación. |
| `hyperframes-registry` | Catálogo de aproximadamente 450 bloques y componentes reutilizables. |
| `media-use` | Búsqueda o generación de imagen, video, voz, música y efectos; audio y tratamiento de medios. |
| `figma` | Incorporación de diseños, componentes, marca y assets de Figma al video. |
| `remotion-to-hyperframes` | Reutilización o conversión de proyectos de Remotion y otros sistemas de animación a HyperFrames. |
| `reverse-any-video` | Reconstrucción de una pieza de referencia como proyecto editable. |
| `style-sampling` | Creación de episodios con estilos visuales de referencia predefinidos. |
| `slideshow` | Creación de presentaciones navegables con HyperFrames. |

Las copias de los `SKILL.md` en `.agents/skills/` y `.claude/skills/` coincidían en la revisión. Las copias de `agent/skills/` tenían hashes distintos; no asumir que son intercambiables. Antes de consolidar o borrar una de las tres ubicaciones, comparar sus archivos y referencias completas. Las skills incluyen más contenido que sus archivos principales: referencias, ejemplos, scripts y algunos assets.

## Dependencias y herramientas

`package.json` y `pnpm-lock.yaml` describen el proyecto JavaScript:

- Gestor fijado en `package.json`: `pnpm@12.23.0`.
- Dependencia directa `hyperframes@0.9.104`.
- Dependencia directa `@hyperframes/core@0.9.100`.
- GSAP `3.15.0` se carga desde jsDelivr en la composición raíz.
- El proyecto es privado y declara módulos ES (`type: module`).

Scripts disponibles:

| Comando | Acción |
| --- | --- |
| `pnpm run dev` | Preview local de HyperFrames en primer plano. |
| `pnpm run check` | Comprobación HyperFrames del proyecto. |
| `pnpm run render` | Render de la composición. |
| `pnpm run publish` | Publicación mediante HyperFrames. |
| `pnpm run build:motion-test` | Ejecuta `scripts/build-tiktok-test.mjs` para generar la prueba. |

También existe `.venv-kokoro/`, un entorno Python local. En esta revisión, su `python.exe` no tenía el módulo `pip`, así que no se pudo confirmar qué paquetes contiene. No inferir dependencias activas solo por el nombre del directorio.

## MCP para generar voz con OpenRouter

La decisión es usar el servidor existente [`@stabgan/openrouter-mcp-multimodal`](https://github.com/stabgan/openrouter-mcp-multimodal), fijado a `5.1.3`, en lugar de mantener un servidor MCP propio en este laboratorio. La configuración de Codex está en `.codex/config.toml` y habilita solo búsqueda de modelos, consulta de detalles y `text_to_speech`.

- La configuración local vive en `.env`, que está excluido de Git por `.gitignore`. `.env.example` documenta las variables sin incluir credenciales.
- `OPENROUTER_API_KEY` contiene la key. `OPENROUTER_SPEECH_MODELS` contiene los IDs de modelos de voz permitidos, separados por comas; el MCP solo propone esos IDs y bloquea llamadas con otros modelos. `OPENROUTER_DEFAULT_MODEL` es opcional y solo se acepta si también aparece en esa lista.
- Los audios generados se dirigen a `.media/audio/generated/` mediante `OPENROUTER_OUTPUT_DIR`.
- `scripts/openrouter-audio-mcp.mjs` carga `.env` y limita el catálogo y las llamadas de voz a la lista permitida. `search_models` muestra exclusivamente esos modelos; `get_model_info` y `text_to_speech` rechazan IDs no incluidos. Después de modificar la lista, reinicia Codex para aplicarla.
- La generación de voz con el MCP de OpenRouter solo se ejecuta después de confirmación explícita del usuario. El flujo de video no usa APIs, cuentas ni catálogos alojados de HyperFrames/HeyGen; para audio de catálogo consulta `AUDIO_CATALOG.md` y la skill `.agents/skills/audio-catalog/` y monta archivos locales.
- La configuración de proyecto de Codex se carga cuando el proyecto está marcado como confiable. Una sesión ya abierta puede requerir reinicio para cargar cambios de MCP.

## Composición y flujo creativo

### Archivos principales

- `index.html`: composición raíz y montaje de las escenas.
- `compositions/scene-01.html` a `compositions/scene-06.html`: escenas editables.
- `scripts/build-tiktok-test.mjs`: generador de la prueba, sus textos, elementos UI y animaciones.
- `storybook/storybook.md`: continuidad, beats y movimientos previstos.
- `storybook/index.html`: storyboard visual con notas por escena.
- `meta.json`: nombre e ID del proyecto HyperFrames.
- `audio_meta.json` y `audio_request.json`: metadatos/solicitud relacionados con audio.
- `AGENTS.md` y `CLAUDE.md`: instrucciones del proyecto para agentes.
- `skills-lock.json`: versiones/origen fijados de las skills.

### Seis beats de la pieza

1. **0–3 s:** “¿Otra vez buscando ese documento?” — documentos y carpetas.
2. **3–6 s:** “Guárdalo en Minha Pasta.” — carga de un archivo.
3. **6–9 s:** “La IA prepara tu información.” — preparación e indexación de datos.
4. **9–12 s:** “Busca por lo que recuerdas.” — consulta en lenguaje natural.
5. **12–15 s:** “Y ahí está.” — resultado y vista de una factura.
6. **15–18 s:** “Deja de buscar tus documentos.” — cierre y CTA “Empieza gratis”.

El storyboard plantea continuidad visual entre beats: fondo nocturno persistente, teléfono que cambia de posición, spline luminosa y elementos de interfaz que entran en momentos concretos. Los HTML actuales dividen la composición en seis subcomposiciones.

## Assets y outputs

### `assets/`

- `ambient-test.wav`.
- Seis imágenes PNG de storyboard en `assets/storyboard-scenes/`.
- Un PNG de render de teléfono en `assets/tiktok/`.
- Cinco SVG en `assets/tiktok/`: factura, carpeta confirmada, destello, fondo nocturno y marco de teléfono.

### `.media/`

La carpeta de trabajo local `.media/` conserva un índice de medios importados. Para que la composición principal se pueda reproducir al clonar el repositorio, solo se versionan los cinco archivos de música y efectos que referencia `index.html`. La imagen importada, las locuciones y el audio generado quedan locales y excluidos.

### `renders/`

Los renders finales son outputs reproducibles y están excluidos del repositorio. Los videos fuente que una demo necesita para reproducirse permanecen junto a esa demo.

## Indexación de codebase-memory-mcp

El proyecto quedó indexado con estado `ready` como `E-Developing-Utils-IA`, con 2.570 nodos y 2.562 relaciones.

- Una indexación completa falló porque el proceso de análisis se cayó al procesar un archivo.
- Después se completó una indexación moderada.
- El modo moderado excluyó 24 directorios, incluidos `.claude`, `assets`, `node_modules`, `scripts` y varias carpetas de assets, scripts y ejemplos dentro de las skills.
- El grafo ofrece un mapa estructural útil, pero no es un inventario completo de código, medios ni recursos de skills.
- La respuesta de indexación indicó `artifact_present: false`; no quedó confirmado un artefacto persistido compartible.

Al renovar el índice más adelante, revisar primero los errores del modo completo y confirmar qué exclusiones se desean. No interpretar la ausencia de recursos excluidos del grafo como ausencia en el disco.

## Comandos y pautas de trabajo HyperFrames

Las instrucciones del proyecto indican estos comandos adicionales:

```powershell
corepack pnpm exec hyperframes preview --background
corepack pnpm exec hyperframes preview --status
corepack pnpm exec hyperframes snapshot --at 1,3,5
corepack pnpm exec hyperframes lint --verbose
```

Para un handoff de preview, usar `preview --background` y verificarlo con `preview --status`; `pnpm run dev` es el flujo foreground. Después de editar HTML, `AGENTS.md` pide `pnpm run check` y revisar snapshots de los momentos modificados. Las instrucciones también exigen que las animaciones sean deterministas y que los elementos temporizados tengan sus atributos HyperFrames requeridos.

Este inventario no ejecutó comprobaciones ni modificó la composición.

## Publicación y mantenimiento

1. Los renders, dependencias instaladas, cachés, entornos Python y paquetes generados a nivel del laboratorio están excluidos por `.gitignore`. El índice combinado de motion se genera localmente después de instalar los catálogos y también queda ignorado.
2. Las bibliotecas externas se obtienen desde los repositorios listados en `assets/library/README.md`; los proyectos de ejemplo conservan los assets generados que requieren para reproducirse.
3. Revisar las diferencias entre las tres ubicaciones de skills antes de elegir cuál conservar como fuente principal.
4. Conservar `skills-lock.json` para registrar la procedencia y el commit de las skills.
5. Mantener este inventario junto a las instrucciones (`AGENTS.md`, `CLAUDE.md`) para que el propósito, las dependencias y las limitaciones del índice viajen con el repositorio.
