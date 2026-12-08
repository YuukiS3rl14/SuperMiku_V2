# Instalación y verificación

## Descargar

En la página del repositorio usa **Code → Download ZIP** y descomprime el contenido. También puedes clonar el repositorio si ya usas Git. Trabaja en la carpeta que contiene `index.html`.

## Jugar sin instalación

1. Abre `index.html` con doble clic. Se muestra el juego y debajo están los menús.
2. Haz clic dentro del escenario para que reciba el teclado.
3. Para la entrada directa al escenario, abre `mario.html`.

Usa un navegador de escritorio con JavaScript y almacenamiento local habilitados. La apertura por archivo se verificó en Chromium. Para otros navegadores, usa el servidor local si encuentras una restricción con archivos locales.

## Jugar mediante HTTP local

1. Instala Python 3 si aún no lo tienes y abre una terminal en la raíz del juego.
2. Ejecuta el comando.

   ```sh
   python -m http.server 8765 --bind 127.0.0.1
   ```

3. Abre [http://127.0.0.1:8765/](http://127.0.0.1:8765/). Usa **Ctrl + C** en la terminal para detener el servidor.

Si `python` no se reconoce, prueba `python3` o `py -3`, según tu instalación. Si el puerto está ocupado, usa otro y modifica el número en la URL. Mantén el servidor ligado a `127.0.0.1` para el uso local. El juego carga sus dependencias de ejecución desde el repositorio y no necesita `.env`.

El navegador puede esperar una interacción antes de reproducir audio. Haz clic en el escenario y verifica el silencio con **M**. Si los controles no responden, devuelve el foco al escenario. Si la entrada directa advierte sobre la altura, amplía la ventana y recarga.

## Verificar cambios

Para las comprobaciones automatizadas usa Node.js 22 o posterior y Python 3. Estas dependencias son para desarrollo.

```sh
npm ci
npx playwright install chromium --only-shell
npm test
```

En Linux, añade `--with-deps` a la instalación de Chromium si necesitas las dependencias del sistema. `npm run check` ejecuta únicamente las comprobaciones estáticas. `npm run test:e2e` abre Chromium y usa un servidor de pruebas en el puerto 8766. El informe local queda en `playwright-report/`.
