# TimeHandlr

Super Miku usa esta biblioteca para programar eventos y ciclos de animación. El tiempo se mide en actualizaciones del juego. Cuando el juego se pausa, el contador deja de avanzar hasta que se reanuda.

```javascript
const eventos = new TimeHandlr();

eventos.addEvent(() => console.log("Evento único"), 5);
eventos.addEventInterval(() => console.log("Evento repetido"), 2, 3);

for (let paso = 0; paso < 6; paso++) {
  eventos.handleEvents();
}
```

## Eventos

| Método | Comportamiento |
| --- | --- |
| `handleEvents()` | Avanza el contador y ejecuta los eventos programados para ese momento. |
| `addEvent(funcion, demora, ...argumentos)` | Programa una ejecución después de la demora indicada. |
| `addEventInterval(funcion, intervalo, repeticiones, ...argumentos)` | Ejecuta una función a intervalos regulares. Usa `Infinity` para repetirla indefinidamente. |
| `clearEvent(evento)` | Cancela las próximas ejecuciones de un evento. |
| `clearAllEvents()` | Cancela todos los eventos programados. |

## Animaciones

`addSpriteCycle(objeto, clases, nombre, intervalo)` alterna entre las clases indicadas. `addSpriteCycleSynched(objeto, clases, nombre, intervalo)` sincroniza el ciclo con el contador de tiempo.

El constructor acepta `time` y `events` para restaurar el contador y los eventos iniciales. Usa `timingDefault` para definir el intervalo predeterminado de los ciclos. Las opciones `cycles`, `className`, `onSpriteCycleStart` y `doSpriteCycleStart` personalizan los nombres de las propiedades de animación. `cycleCheckValidity` indica qué propiedad determina si el objeto puede continuar su ciclo.
