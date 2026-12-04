# Sofá PBR en estudio blanco

`scene.json` es la escena de Cadra: guarda el GLB original como un modelo PBR fijo, el suelo y las luces, y una pista de 240 fotogramas que anima solo la posición de cámara. El esquema de Cadra acepta el documento (`parseScene` valida sin diagnósticos).

`scene.js` reproduce esa escena con Three.js r185 para el render local: conserva las texturas/materiales del GLB, genera reflejos de estudio con `RoomEnvironment`, añade un ciclorama blanco PBR curvo que recibe las sombras reales de la luz principal y aplica SSAO. La cámara gira una vuelta completa y se acerca suavemente durante 8 segundos.

Para repetir el MP4 en esta máquina, desde la raíz del proyecto:

```powershell
node projects/cadra-sofa-orbit/render.mjs
```

El render usa la copia local de Three.js y Playwright que ya está instalada dentro de `Cadra`, y guarda `sofa-camera-orbit.mp4` en Descargas.
