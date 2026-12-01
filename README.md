# 24 Días Contigo · Calendario de Adviento

Web romántica e interactiva con estética **Minimalista Cálida / Editorial** para celebrar los 24 días rumbo a Navidad.

## Estructura del proyecto

```text
├── index.html          # Estructura semántica, Hero, Grid 24 días, Baúl y Modal
├── styles.css          # Paleta noche/crema/dorado/terracota, tarjetas 3D y responsivo
├── data/
│   └── dias.js         # Configuración principal y contenido editable de los 24 días
├── js/
│   └── app.js          # Lógica de bloqueo por fecha, localStorage, vales, quiz, nieve y música
└── assets/
    ├── fotos/          # Coloca aquí dia6.jpg (Foto especial del Día 6)
    ├── audio/          # Coloca aquí musica-ambiental.mp3 (opcional) y dia22.mp3 (nota de voz)
    └── video/          # Coloca aquí dia16.mp4 (video corto del Día 16)
```

## Cómo probar todo antes de diciembre (Modo Vista Previa)

Como las puertas se desbloquean automáticamente día por día del **1 al 24 de diciembre**, puedes activar el **Modo Vista Previa** de cualquiera de estas 3 formas:

1. Abrir la página con el parámetro en la URL: `index.html?preview=true`
2. Hacer **5 clics rápidos** en la estrella dorada `✦` al final del pie de página.
3. Presionar el atajo de teclado **`Ctrl + Shift + P`**.

Con la barra de vista previa podrás:
- Desbloquear los 24 días de una vez.
- Simular cualquier fecha de diciembre (1, 6, 9, 12, 15, 22, 24) o antes de diciembre.
- Reiniciar el progreso guardado en `localStorage` antes de entregárselo.

## Personalización rápida

Edita `data/dias.js` para cambiar:
- **Encabezado y dedicatoria** (`CALENDARIO_CONFIG`).
- **Playlist del Día 3:** reemplaza `playlist.url` por tu enlace real de Spotify o YouTube y los nombres de las canciones.
- **Foto del Día 6:** guarda tu foto en `assets/fotos/dia6.jpg` y escribe la historia real.
- **Mini-quiz del Día 9:** personaliza preguntas y respuestas sobre ustedes dos.
- **Video del Día 16:** guarda `assets/video/dia16.mp4` o agrega un enlace externo.
- **Audio del Día 22:** guarda tu nota de voz en `assets/audio/dia22.mp3`.
- **Pista del regalo principal (Día 24):** edita `pistaRegaloPrincipal`.
