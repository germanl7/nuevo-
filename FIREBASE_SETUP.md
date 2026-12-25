# POWER ZONE · Activación de partidas online

La integración está preparada, pero no se conectará hasta que exista un proyecto Firebase propio y se pegue su configuración web. No uses proyectos de IP Chat ni claves privadas.

## 1. Crear la app web
1. En Firebase Console, abre el proyecto independiente POWER-ZONE.
2. En Configuración del proyecto > Tus apps, registra una app web (icono </>).
3. Copia el objeto de configuración web y completa `firebase-config.js`.
4. En Authentication > Sign-in method, habilita **Anonymous**.

## 2. Crear Realtime Database
1. En Build > Realtime Database, crea la base de datos.
2. Selecciona una región cercana y copia la URL exacta de la base de datos en `databaseURL` de `firebase-config.js`.
3. En la pestaña Rules, pega el contenido completo de `database.rules.json` y publica las reglas.
4. Mantén el plan Spark. No habilites facturación ni cambies a Blaze.

## 3. Publicar
Sube los archivos de este repositorio a GitHub Pages. Abre POWER ZONE por HTTPS y entra en RETO. El panel Online indicará si Firebase quedó conectado.

## Qué hace esta primera versión
- Identidad anónima de Firebase (no solicita correo ni contraseña).
- Presencia de jugadores y alias público limitado a 20 caracteres.
- Invitaciones directas entre jugadores conectados.
- Partida sincronizada con contador individual y finalización.
- Reglas de base de datos para que cada jugador solo cambie su propia puntuación.

## Límites y seguridad
- No es una plataforma competitiva certificada ni tiene antitrampas: los contadores dependen de los clientes.
- Las reglas deben publicarse antes de probar. No uses reglas abiertas de prueba.
- No publiques datos personales. Usa un alias, no tu nombre completo.
- Firebase web config identifica el proyecto, pero no es una contraseña. Nunca publiques claves privadas, tokens administrativos o service-account JSON.
- Los límites gratuitos pueden cambiar; consulta el panel de uso y detén las pruebas si te acercas al límite.
