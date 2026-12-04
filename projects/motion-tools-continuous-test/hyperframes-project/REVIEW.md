# Revisión — Una idea en movimiento

## Resultado

- Máster: `renders/una-idea-en-movimiento.mp4`
- H.264, 1920×1080, 30 fps, 360 fotogramas, 12.000 s, yuv420p.
- Cinco tramos enlazados con fundidos de cinco fotogramas. La pieza no usa diapositivas ni pausas de tarjeta.
- Sin audio, deliberadamente.

## Herramientas

- **Mografy:** chispa → pájaro; MP4 local de 2.4 s.
- **Excalimate:** escena MCP validada con 30 vectores y 167 keyframes; checkpoint `route-flight-final`. El editor web no logró conectar Live y no produjo exportación nativa. Para mantener el tramo en la película, el proyecto convierte el JSON de esa escena a una composición SVG/GSAP seekable de HyperFrames y añade una continuación visual del pájaro.
- **DT.ly:** ruta → “RITMO”; MP4 local de 2.4 s.
- **Motion Canvas:** ritmo → órbita/flor; MP4 local de 2.4 s.
- **AniCraft:** pájaro → pose final; MP4 local de 2.4 s.

El segmento de Excalimate es, por tanto, una representación local de su escena validada, no un video exportado por Excalimate.

## Verificación

- `corepack pnpm run check`: cero errores y cero advertencias; runtime sin errores; layout sin problemas.
- Revisión visual: diez momentos de escena, ocho hojas de empalmes, seis tiempos de la composición Excalimate y fotogramas extraídos del MP4 final a 2.5, 3.6, 6.0, 8.3 y 10.7 s.
- `ffprobe` confirmó H.264, 1920×1080, 30/1 fps, 360 fotogramas y 12.000 s.
- Los videos de origen tienen intervalos largos entre keyframes; el render salió bien, aunque el scrubbing de vista previa puede tardar más.

## Límites de esta prueba

El render es mudo. Se comprobaron la creación de escenas, la animación vectorial, los keyframes, la composición y la exportación de video; el Live/editor y la exportación nativa de Excalimate siguen pendientes de resolver.
