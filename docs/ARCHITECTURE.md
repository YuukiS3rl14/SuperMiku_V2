# Arquitectura

Super Miku es un sitio estático en HTML, CSS y JavaScript. Los scripts clásicos comparten funciones y estado en la ventana del juego. El orden de carga en `mario.html` forma parte del arranque. El sitio usa Canvas 2D, HTML Audio, la API de mandos y el almacenamiento del navegador.

## Flujo de ejecución

```mermaid
flowchart TD
    Jugador["Jugador"] --> UI["index.html · menús"]
    Jugador -->|"Apertura directa"| Motor["mario.html · motor de juego"]
    UI <-->|"iframe y mensajes validados"| Motor
    Motor --> Mapas["maps.js · 32 niveles"]
    Motor --> Generador["generator.js · modo aleatorio"]
    Motor --> Editor["editor.js · niveles JSON"]
    Motor --> Bucle["upkeep.js · física, entidades y colisiones"]
    Bucle --> Render["sprites.js y miku-sprites.js · Canvas 2D"]
    Motor --> Audio["AudioPlayr · efectos y música"]
```

1. `index.html` carga el juego en un iframe y `ui.js` prepara sus controles. `mario.html` también funciona como entrada directa.
2. `FullScreenMario()`, en `mario.js`, configura el motor y abre el mundo 1-1. `maps.js` contiene los 32 niveles en ambos modos. El 5-2 conserva las monedas de la versión que antes se cargaba por HTTP.
3. `upkeep.js` actualiza entidades y colisiones, avanza los eventos y dibuja el siguiente cuadro. El motor usa QuadsKeepr para la cuadrícula y TimeHandlr para programar eventos y animaciones.
4. `miku-sprites.js` dibuja las poses sobre el personaje original del motor. Por HTTP o HTTPS prepara una hoja con poses ampliadas. Al abrir el archivo directamente, usa la tira transparente incluida.

## Archivos principales

| Ruta | Responsabilidad |
| --- | --- |
| `index.html`, `ui.js`, `default.css` | Menús, reaparición, reasignación y mensajes al iframe. |
| `mario.html`, `mario.js`, `mario.css` | Entrada, inicialización y presentación del motor. |
| `maps.js`, `generator.js`, `editor.js` | Niveles incluidos, generación aleatoria y edición. |
| `triggers.js`, `gamepad.js`, `upkeep.js`, `things.js` | Entrada, simulación y comportamiento de las entidades. |
| `data.js`, `library.js`, `sprites.js`, `miku-sprites.js` | Marcador, biblioteca gráfica y renderizado. |
| `src/` | AudioPlayr, QuadsKeepr y TimeHandlr. ObjectMakr se conserva como código auxiliar fuera de la entrada principal. |
| `assets/`, `Sounds/`, `Fonts/`, `Theme/` | Archivos gráficos, sonido, tipografías y otros recursos. |
| `parser/` | Herramienta independiente para convertir imágenes en datos de sprites. |

## Almacenamiento y modelo de datos

El juego no usa una base de datos. Los mapas, sus áreas, sus ubicaciones y las entidades existen en memoria durante la sesión. El navegador guarda un récord, preferencias y el último nivel editado.

```mermaid
flowchart LR
    Partida["Mapa, jugador y marcador actual"] --> RAM["Memoria del navegador"]
    Juego["Motor"] <-->|"luigi y muted"| Local["localStorage"]
    Juego -->|"highscore"| Local
    Editor["Editor"] <-->|"superMiku.editorLevel.v1"| Local
    Local -->|"editorLastFunc · copia de texto, si existe"| Editor
    Parser["Conversor de sprites"] <-->|"palette_num"| Local
```

El editor usa JSON con versión, entorno, tiempo y una lista de objetos con grupo, tipo, coordenadas y opciones. El catálogo del editor define los objetos y valores admitidos. El importador valida la estructura y usa los constructores del motor con esos datos.

La interfaz y el iframe comprueban la ventana remitente y distinguen el origen HTTP del origen opaco de `file://`. Los tipos de mensaje y sus parámetros se verifican antes de llamar a funciones del motor. Por archivo local, el envío usa el destino que admite el navegador para orígenes opacos y la recepción sigue identificando la ventana remitente.
