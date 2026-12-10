# MinosDev

Sitio de MinosDev, equipo de desarrollo de software a medida en Apizaco, Tlaxcala. El sitio usa HTML, CSS y JavaScript. La función de Vercel que recibe el formulario vive en `api/contact.js`.

## Desarrollo

Ejecuta `npm ci` y `npm run build` con Node.js 24. La compilación genera `dist` con el CSS y el JavaScript incluidos en el HTML y las imágenes adaptables. Para revisar el resultado, ejecuta `python -m http.server 3000 --directory dist` y abre `http://localhost:3000`. Con el CLI de Vercel, ejecuta `vercel dev` para probar también el endpoint.

## Formulario

Un envío válido pasa por `/api/contact` y se entrega por SMTP a `minosdevx64@gmail.com`. Activa la verificación en dos pasos de ese buzón y crea una [contraseña de aplicación de Google](https://myaccount.google.com/apppasswords). Guarda su valor como `GMAIL_APP_PASSWORD` en las variables de entorno de Vercel y vuelve a desplegar. Después envía un mensaje de prueba y confirma que llegue al buzón.

Para que el mismo mensaje llegue a más buzones, agrega la variable de entorno `CONTACT_CC` en Vercel con direcciones separadas por comas y vuelve a desplegar el proyecto. El correo del visitante se usa para responderle. Las direcciones de destino se configuran en el servidor.
