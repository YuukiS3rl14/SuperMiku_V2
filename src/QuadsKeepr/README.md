# QuadsKeepr

Super Miku usa esta biblioteca para detectar colisiones. Divide el área de juego en una cuadrícula y registra qué objetos ocupan cada celda.

```javascript
const cuadricula = new QuadsKeepr({ num_rows: 5, num_cols: 6 });
cuadricula.determineAllQuadrants(solids, characters);
```

| Método | Comportamiento |
| --- | --- |
| `determineAllQuadrants(...grupos)` | Recibe uno o más arreglos de objetos y asigna cada objeto a las celdas que ocupa. |
| `updateQuadrants(distancia)` | Actualiza la cuadrícula tras el desplazamiento del escenario. Cuando el borde izquierdo de una columna alcanza o cruza el límite `delx`, la reemplaza por una columna nueva a la derecha. |

El constructor recibe el tamaño del escenario en `screen_width` y `screen_height`. Calcula el ancho de cada celda con `screen_width / (num_cols - 3)` y el alto con `screen_height / (num_rows - 2)`.
