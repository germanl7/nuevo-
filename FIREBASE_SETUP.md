# POWER ZONE · Activación de partidas online

La integración está preparada en el repositorio, pero no se conectará hasta que exista un proyecto Firebase independiente y se complete la configuración web. **No uses ninguno de los proyectos de IP Chat.**

## 1. Crear un proyecto independiente

1. Abre la [consola de Firebase](https://console.firebase.google.com/) con tu cuenta de Google.
2. Pulsa **Crear un proyecto**.
3. Usa el nombre **POWER ZONE Online**. Si quieres personalizar el ID, puedes intentar `power-zone-online`; el ID debe estar disponible y no se puede cambiar después.
4. No hace falta activar Google Analytics para esta integración.
5. Conserva el plan **Spark (sin coste)**. No añadas una cuenta de facturación ni cambies a Blaze.

Firebase indica que Spark no requiere información de pago para empezar con la mayoría de las funciones gratuitas. Realtime Database tiene cuotas gratuitas; si se alcanza una cuota, el servicio puede quedar limitado hasta el siguiente ciclo. Revisa el uso antes de compartir la función ampliamente.

## 2. Registrar la aplicación web

1. En la página principal del proyecto, pulsa el icono **Web (</>)** para añadir una aplicación.
2. Ponle el nombre **POWER ZONE Web** y registra la aplicación.
3. Firebase mostrará un objeto de configuración web. Copia únicamente estos campos públicos: `apiKey`, `authDomain`, `projectId` y `appId`.
4. En el repositorio, abre `firebase-config.js` y coloca esos valores en sus campos correspondientes.
5. Deja `databaseURL` pendiente hasta crear Realtime Database en el paso siguiente.

No compartas contraseñas, códigos de verificación, claves privadas ni archivos de cuenta de servicio.

## 3. Activar acceso anónimo

1. En Firebase, entra en **Authentication**.
2. Abre **Sign-in method** o **Método de acceso**.
3. Activa **Anonymous (Anónimo)** y guarda.
4. En la configuración de Authentication, añade `germanl7.github.io` a **Authorized domains (Dominios autorizados)** si todavía no aparece.

POWER ZONE usa cuentas anónimas temporales; no pide correo ni contraseña.

## 4. Crear Realtime Database

1. Entra en **Realtime Database** y pulsa **Create database**.
2. Selecciona una región disponible y cercana; conserva la URL que Firebase genere.
3. Si te pregunta por las reglas iniciales, puedes comenzar en modo bloqueado. **No dejes reglas abiertas de prueba.**
4. Copia la URL completa de la base de datos y pégala en el campo `databaseURL` de `firebase-config.js`.
5. Abre la pestaña **Rules** de Realtime Database.
6. Reemplaza el contenido por el archivo completo `database.rules.json` de este repositorio y pulsa **Publish**.

La URL suele tener uno de estos formatos: `https://NOMBRE.firebaseio.com` o `https://NOMBRE.REGION.firebasedatabase.app`. Usa exactamente la URL que muestra tu consola.

## 5. Publicar y comprobar

1. Guarda los valores de `firebase-config.js` en el repositorio.
2. Espera a que GitHub Pages publique los cambios.
3. Abre POWER ZONE por HTTPS y entra en **RETO**.
4. Pulsa **CONECTAR A POWER ZONE**. El estado debe indicar que se conectó.
5. Para probar el multijugador hacen falta dos navegadores o dispositivos distintos, cada uno con la página abierta y conectado. Un jugador envía el reto y el otro lo acepta o rechaza.

## Qué incluye esta versión

- Identidad anónima de Firebase.
- Presencia de jugadores conectados y alias público de hasta 20 caracteres.
- Invitaciones directas que se pueden aceptar o rechazar.
- Marcador sincronizado y ronda de 60 segundos.
- Reglas para limitar cambios de puntuación a cada participante.

## Límites y seguridad

- Esta primera versión no tiene emparejamiento automático, clasificación pública ni sistema antitrampas. Los contadores se registran manualmente.
- Las reglas son una primera protección de cliente; antes de convertirlo en una competición con premios o clasificaciones oficiales, hace falta una revisión de seguridad más profunda.
- No publiques datos personales. Usa un alias, no tu nombre completo.
- La configuración web identifica el proyecto, pero no es una contraseña. Nunca publiques claves privadas, tokens administrativos ni archivos de cuenta de servicio.
- No habilites facturación para completar estos pasos. Si Firebase muestra un requisito de pago, detente y no aceptes el cambio de plan.
