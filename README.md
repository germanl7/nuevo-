# RACE MASTER 3D

Juego de carreras 3D para navegador, pensado para escritorio y móvil. La experiencia se renderiza en Three.js y el proyecto incluye un servidor Colyseus independiente para salas online.

## Jugar

https://germanl7.github.io/nuevo-/

**Controles de escritorio:** W / ↑ acelerar, S / ↓ frenar, A-D / ← → girar, Espacio derrapar, Shift nitro, Esc pausar.

**Controles táctiles:** botones de dirección, freno, derrape, nitro y acelerador en pantalla.

## Contenido del juego

- Ocho circuitos temáticos: Neon Coastline, Scorching Dunes, Frostbite Pass, Harbor Afterdark, Volcanic Rift, Sugar Rush, Orbital Run y Block City.
- Circuitos con trazados spline, bordillos, barreras, escenarios temáticos y rampas de salto con física de impulso y caída.
- Obstáculos móviles: bolos, balones, balones de baloncesto, martillos y bolas con púas. Los impactos afectan la velocidad y el control.
- Carreras individuales con tres rivales controlados por IA, tabla de posiciones, vueltas, cronómetro, nitro, derrape, pausa y llegada.
- Garaje con nueve configuraciones de vehículo, estadísticas, desbloqueos, mejoras, kits visuales diferenciados y colores de pintura. La base de modelos importados sigue siendo de tres modelos 3D, reutilizados con modificaciones visuales por configuración; no son nueve modelos originales independientes.
- Carrera profesional local: créditos, copas, victorias, vehículos, mejoras y colores guardados en el navegador.
- Desafío del Titán al reunir diez copas.
- Modos Arcade Rush y Pro Sim.
- Prototipo multijugador Colyseus con salas privadas, códigos de sala y sincronización de coches remotos. La sincronización online actual está limitada al circuito Neon Coastline.

## Multijugador online

GitHub Pages publica solamente el juego del navegador. El servidor Colyseus debe estar desplegado como servicio Node independiente para habilitar partidas entre personas desde Internet.

El repositorio incluye `render.yaml` para desplegarlo en Render:
- Build: `npm install`
- Start: `npm start`
- Health check: `/health`

Después de desplegar el servicio, copia su URL HTTPS en el campo de servidor de **SALA CON AMIGOS** dentro del juego. El servicio aún requiere ese despliegue externo y pruebas con varios dispositivos; no se debe considerar activo el multijugador público hasta verificar la conexión real.

## Ejecutar localmente

Requiere Node.js 20 o superior.

```bash
npm install
npm start
```

El servidor usa el puerto `2567` por defecto (o el puerto definido por la plataforma).

## Límites actuales

La carrera profesional se guarda localmente en cada navegador, no en una cuenta en la nube. La IA y los obstáculos afectan principalmente al coche del jugador; todavía faltan colisiones completas entre todos los rivales, perfiles persistentes online, matchmaking global, clasificación competitiva y pruebas de carga de producción.