# Instrucciones para colaborar en Super Miku

- Consulta el [README](README.md) para el arranque y la [arquitectura](docs/ARCHITECTURE.md) para ubicar los módulos.
- El juego se ejecuta con archivos estáticos. Comprueba `index.html` por HTTP y por `file://` cuando cambies el arranque, los menús o la comunicación con el iframe. `mario.html` es la entrada directa.
- Mantén las dependencias del juego en su orden en `mario.html`. Los 32 niveles están definidos en `maps.js`. Usa rutas relativas para los recursos.
- Trata los niveles importados como datos JSON y conserva la validación de tipos y parámetros antes de crear objetos.
- Ejecuta `npm run check` para sintaxis y referencias y `npm test` para incluir las pruebas de Chromium. Las instrucciones de dependencias están en [instalación](docs/INSTALLATION.md).
- Actualiza la documentación en español cuando cambie el comportamiento visible. Conserva la atribución y registra la procedencia antes de añadir recursos de terceros. [Inventario](docs/CREDITS.md)
