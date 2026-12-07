# MinosDev

Sitio de MinosDev, equipo de desarrollo de software a medida en Apizaco, Tlaxcala. El sitio usa HTML, CSS y JavaScript. La función de Vercel que recibe el formulario vive en `api/contact.js`.

## Desarrollo

Para revisar el diseño sin la función de correo, ejecuta `python -m http.server 3000 --directory public`. Con el CLI de Vercel, ejecuta `vercel dev` para probar también el endpoint. Abre `http://localhost:3000`.

## Formulario

Un envío válido pasa por `/api/contact` y se entrega mediante [FormSubmit](https://formsubmit.co/documentation) a `minosdevx64@gmail.com`. El proveedor envía un enlace de activación al buzón principal en el primer envío desde producción. Después de abrir el enlace, envía una prueba nueva y verifica que llegue al buzón.

Para que el mismo mensaje llegue a más buzones, agrega la variable de entorno `CONTACT_CC` en Vercel con direcciones separadas por comas y vuelve a desplegar el proyecto. El correo del visitante se usa para responderle. Las direcciones de destino se configuran en el servidor.
