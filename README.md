# SECRETO 21

Juego privado de verdad o reto para dos personas, con salas mediante código y sincronización en tiempo real.

## Ejecutar en tu computadora

1. Instala Node.js 18 o superior.
2. Abre una terminal dentro de esta carpeta.
3. Ejecuta `npm install`.
4. Ejecuta `npm start`.
5. Abre `http://localhost:3000`.

Para jugar desde dos celulares, publica el proyecto en un servicio que permita ejecutar una aplicación Node.js y mantenga un proceso web activo. Una opción sencilla es Render:

1. Sube esta carpeta a un repositorio privado de GitHub.
2. En Render crea un **New Web Service** y conecta ese repositorio.
3. Build command: `npm install`
4. Start command: `npm start`
5. Publica y abre la URL HTTPS que Render te asigne.
6. Comparte esa URL por WhatsApp. Una persona crea la sala y la otra entra con el código.

## Cómo se juega

- Ambos jugadores deben confirmar que tienen 18 años o más.
- El creador comparte el código de sala.
- Cada jugador escribe entre 3 y 10 verdades y entre 3 y 10 retos.
- Cuando ambos guardan sus preguntas, el servidor mezcla todas y asigna números aleatorios.
- Cada jugador solo recibe los números de su mazo; el contenido permanece en el servidor.
- Se elige un número, se revela y ambos ven el contenido en tiempo real.

## Privacidad y límites

- No hay cuentas ni base de datos. Las salas viven en la memoria del servidor y se pierden al reiniciarlo.
- El código de sala no es una contraseña de alta seguridad: compártelo solo con la persona invitada.
- Las preguntas se envían por HTTPS cuando la app está publicada con HTTPS.
- No introduzcas datos personales, contraseñas ni información sensible.
- Este prototipo no incluye chat ni moderación. Cualquiera puede abandonar la partida.
- El juego está pensado para adultos y para retos voluntarios. Cualquiera puede pasar una pregunta sin presión.

## Nota técnica

La aplicación usa Express y Socket.IO. Para producción conviene añadir persistencia, expiración de salas, autenticación de asientos, límites de intentos y pruebas de seguridad.
