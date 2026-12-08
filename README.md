# Super Miku

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)

![Platform](https://img.shields.io/badge/Platform-Web-blue)
![Game](https://img.shields.io/badge/Game-Platformer_2D-purple)
![Levels](https://img.shields.io/badge/Levels-32-green)
![Status](https://img.shields.io/badge/Status-In_Development-orange)

[![CI](https://github.com/YuukiS3rl14/SuperMiku_V2/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/YuukiS3rl14/SuperMiku_V2/actions/workflows/ci.yml)

![Last commit](https://img.shields.io/github/last-commit/YuukiS3rl14/SuperMiku_V2)

![Repo size](https://img.shields.io/github/repo-size/YuukiS3rl14/SuperMiku_V2)

![Top language](https://img.shields.io/github/languages/top/YuukiS3rl14/SuperMiku_V2)

[![Release](https://img.shields.io/github/v/release/YuukiS3rl14/SuperMiku_V2?include_prereleases)](https://github.com/YuukiS3rl14/SuperMiku_V2/releases)

[![Jugar demo](https://img.shields.io/badge/JUGAR-DEMO-28a745?style=for-the-badge&logo=githubpages&logoColor=white)](https://yuukis3rl14.github.io/SuperMiku_V2/)

Juego de plataformas 2D para navegador protagonizado por Hatsune Miku. **Manuel Valenzuela** desarrolló esta adaptación con fines académicos y como pasatiempo.

![Portada de Super Miku, juego de plataformas para navegador de Manuel Valenzuela](docs/images/super-miku-portada.jpg)

El juego incluye 32 niveles, un modo de generación aleatoria, reaparición automática opcional y un editor de niveles con guardado local y formato JSON.

## Cómo jugar

Descarga el proyecto desde GitHub con **Code → Download ZIP** y extrae el archivo completo. Mantén juntas las carpetas de recursos.

### 1. Con un servidor local

Con Python 3, abre una terminal en la carpeta que contiene `index.html` y ejecuta el siguiente comando.

```sh
python -m http.server 8765 --bind 127.0.0.1
```

Abre [http://127.0.0.1:8765/](http://127.0.0.1:8765/) y haz clic sobre el juego. Si tu sistema usa `python3`, sustituye `python` en el comando.

### 2. Con doble clic

Abre `index.html` directamente en el navegador para jugar y usar los menús sin servidor. También puedes abrir `mario.html` para entrar directamente al juego. Ambas entradas se comprobaron en Chromium.

| Acción | Teclas |
| --- | --- |
| Moverse | **←** / **→** o **A** / **D** |
| Saltar | **↑**, **W** o **Espacio** |
| Agacharse | **↓** o **S** |
| Correr y lanzar fuego si tienes el poder | **Shift** o **Ctrl** |
| Pausar | Mantener **P** |
| Silenciar o reactivar el audio | **M** |

## Documentación

- [Instalación y pruebas](docs/INSTALLATION.md)
- [Guía de juego y editor](docs/USER_GUIDE.md)
- [Arquitectura y diagrama de almacenamiento](docs/ARCHITECTURE.md)
- [Historial de cambios](CHANGELOG.md) y [hoja de ruta](ROADMAP.md)
- [Créditos y procedencia de recursos](docs/CREDITS.md)

## Créditos

**Manuel Valenzuela** desarrolló la adaptación. **Josh Goldberg** creó Full Screen Mario, el motor de partida. **Valis Emma** y **Jon Gandee** figuran en la hoja de sprites utilizada. **Nintendo** creó Super Mario Bros. El inventario de recursos distingue las atribuciones y los permisos que todavía requieren comprobación. [Proyecto original](https://www.joshuakgoldberg.com/FullScreenMario/Source/) · [Ficha de la hoja de sprites](https://www.spriters-resource.com/custom_edited/hatsunemikucustoms/asset/190048/page-1/)
