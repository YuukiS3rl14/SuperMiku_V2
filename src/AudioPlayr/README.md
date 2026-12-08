# AudioPlayr

Super Miku usa esta biblioteca para precargar y reproducir efectos de sonido y temas musicales.

```javascript
const reproductor = new AudioPlayr({
  directory: "Sounds",
  library: {
    Sounds: ["Coin"],
    Themes: ["Overworld"]
  }
});

reproductor.play("Coin");
reproductor.playTheme("Overworld");
```

Los efectos se buscan en `Sounds/Sounds/<formato>/` y los temas en `Sounds/Themes/<formato>/`. Los formatos predeterminados son MP3 y Ogg.

| Método | Comportamiento |
| --- | --- |
| `play(nombre)` | Reproduce un efecto una vez. |
| `playTheme(nombre)` | Reproduce un tema en bucle de forma predeterminada. |
| `pause()` y `resume()` | Pausan o reanudan los sonidos activos. |
| `pauseTheme()` y `resumeTheme()` | Pausan o reanudan el tema actual. |
| `toggleMute()` | Activa o desactiva el silencio. Si se configura `localStorageMuted`, guarda la preferencia en el navegador. |
