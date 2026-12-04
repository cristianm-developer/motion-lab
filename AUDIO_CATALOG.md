# Catálogos de audio para videos

Este documento es el índice local que acompaña a la skill [`audio-catalog`](.agents/skills/audio-catalog/SKILL.md). Los sitios de catálogo sirven para descubrir archivos; la licencia de cada archivo se revisa en la página de su autor antes de descargarlo o montarlo.

## Fuentes

| Fuente | Uso | Cómo tratar la licencia |
| --- | --- | --- |
| [Kenney Audio](https://kenney.nl/assets/category:Audio) | Efectos cortos, sonidos de interfaz, jingles y packs. | Kenney indica que sus assets son CC0; confirmar también el `License.txt` incluido en el pack concreto. |
| [Free-Game-Dev-Assets · Audio](https://github.com/TMHSDigital/Free-Game-Dev-Assets/blob/main/catalog/audio/README.md) · [catálogo navegable](https://tmhsdigital.github.io/Free-Game-Dev-Assets/category/audio/) | Directorio curado de música, efectos, foley y otros recursos. | Es un índice: comprobar la entrada, su evidencia y la licencia del archivo en la fuente original. La licencia CC0 del índice solo cubre sus metadatos. |
| [Muses](https://github.com/fiehrfly/muses) | Índice de bibliotecas musicales para video. | Revisar la ficha de cada biblioteca y las condiciones de cada pista; algunas son de plataforma o exigen atribución. |
| [OpenGameArt · música](https://opengameart.org/art-search-advanced?keys=&field_art_type_tid%5B%5D=12&field_art_licenses_tid%5B%5D=4) | Música con búsqueda por tipo y licencia. | La licencia se decide por pista. Preferir CC0; CC BY puede usarse si se registra y cumple el crédito; evitar NC para publicidad, monetización o uso comercial. |
| [Freesound](https://freesound.org/) | Efectos y grabaciones. | Revisar la licencia de cada sonido: priorizar CC0; CC BY exige crédito; no usar BY-NC ni Sampling+ en piezas comerciales sin permiso explícito. |
| [SFXMint](https://github.com/sfxmint/sfxmint-npm) | Efectos de sonido CC0. | Solo efectos: el proyecto dice que no ofrece música ni voz. Confirmar la ficha/manifest del sonido y guardar su procedencia. |

## Reglas del laboratorio

- No llamar APIs, catálogos, cuentas ni servicios alojados de HyperFrames/HeyGen. Trabajar con fuentes públicas, archivos locales y montaje local.
- No descargar o insertar un archivo si no se pudo identificar su licencia y página de origen. Los índices ayudan a buscar, no sustituyen la licencia del activo.
- Usar CC0 como primera opción para evitar obligaciones de atribución. Si se usa CC BY, conservar el crédito exacto y mostrarlo en los créditos del video o en la descripción de publicación, según corresponda.
- Cualquier generación de voz o audio con un modelo local o OpenRouter requiere confirmación explícita del usuario antes de generar. Si el usuario no confirma, usar solo audio de catálogo que haya autorizado o dejar la pieza sin el audio generado.
- Los archivos usados por una composición se guardan en `assets/audio/`; no se dejan como URL remota. Registrar la procedencia en [`assets/audio/credits.json`](assets/audio/credits.json).

## Registro de procedencia

Por cada archivo montado, `assets/audio/credits.json` conserva el título, autor, URL del activo, licencia y URL de su texto, fecha de descarga, cambios hechos y línea de atribución. Para audio generado, registrar también proveedor/modelo y que hubo confirmación del usuario. No afirmar que un modelo concede derechos que sus condiciones no hayan concedido.

## Montaje en HyperFrames

Usar rutas locales y el patrón de audio de las composiciones existentes. Cada elemento de audio tiene `id`, clase `clip`, `data-start`, `data-duration` y `src` bajo `assets/audio/`. Ubicar efectos sobre una acción visible, ajustar su nivel bajo la voz y la música, y evitar repetir el mismo efecto en todos los cortes. No controlar el audio con `play()`, `pause()` ni temporizadores.
