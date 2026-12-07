import nodemailer from 'nodemailer';

const companyInbox = 'minosdevx64@gmail.com';
const emailPattern = /^[a-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\.[a-z]{2,63}$/i;
const services = new Set(['Sitio web', 'Aplicación móvil', 'Sistema de gestión', 'Punto de venta', 'Otro proyecto']);
const accepted = 'Tu mensaje se envió. Gracias por contactar a MinosDev.';
const unavailable = 'El formulario está temporalmente fuera de servicio. Puedes escribirnos por WhatsApp o correo directo.';

function field(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function reply(req, res, status, message) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.headers.accept?.includes('application/json')) {
    return res.status(status).json({ ok: status < 300, message });
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  return res.status(status).send(`<!doctype html><html lang="es-MX"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Contacto | MinosDev</title><link rel="stylesheet" href="/styles.css"><main class="wrap section"><h1>Contacto</h1><p>${message}</p><a class="button button--primary" href="/#contacto">Volver a MinosDev</a></main></html>`);
}

function requestOrigin(req) {
  try {
    const origin = new URL(req.headers.origin);
    if (origin.host !== req.headers.host || !['https:', 'http:'].includes(origin.protocol)) return null;
    return origin.origin;
  } catch {
    return null;
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return reply(req, res, 405, 'Usa el formulario de contacto para enviar tu mensaje.');
  }

  const origin = requestOrigin(req);
  if (!origin) return reply(req, res, 403, 'Abre el formulario desde el sitio de MinosDev.');

  const contentType = req.headers['content-type']?.split(';')[0];
  if (!['application/json', 'application/x-www-form-urlencoded'].includes(contentType)) {
    return reply(req, res, 415, 'Usa el formulario de contacto para enviar tu mensaje.');
  }
  if (Number(req.headers['content-length']) > 24_000) {
    return reply(req, res, 413, 'El mensaje excede el tamaño permitido.');
  }

  const body = req.body && typeof req.body === 'object'
    ? req.body
    : Object.fromEntries(new URLSearchParams(req.body ?? ''));

  if (field(body.website)) return reply(req, res, 200, accepted);

  const name = field(body.name);
  const email = field(body.email);
  const service = field(body.service);
  const message = field(body.message);
  if (!name || name.length > 100 || email.length > 254 || !emailPattern.test(email) ||
      !services.has(service) || message.length < 10 || message.length > 3000) {
    return reply(req, res, 422, 'Revisa tu nombre, tu correo y el servicio. Escribe entre 10 y 3000 caracteres para describir tu proyecto.');
  }

  const extraInboxes = [...new Set((process.env.CONTACT_CC ?? '').split(',').map((email) => email.trim().toLowerCase()))]
    .filter((address) => address !== companyInbox && address.length <= 254 && emailPattern.test(address));

  const password = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, '');
  if (!password) {
    console.warn('Gmail app password is missing');
    return reply(req, res, 503, unavailable);
  }

  const transport = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: { user: companyInbox, pass: password },
    connectionTimeout: 6_000,
    greetingTimeout: 5_000,
    socketTimeout: 11_000,
  });

  try {
    const result = await transport.sendMail({
      from: { name: 'MinosDev web', address: companyInbox },
      to: companyInbox,
      cc: extraInboxes,
      replyTo: email,
      subject: `Consulta desde MinosDev · ${service}`,
      text: `Nombre: ${name}\nCorreo: ${email}\nServicio: ${service}\n\n${message}`,
    });
    if (!result.accepted.some((address) => address.toLowerCase() === companyInbox)) {
      console.warn('Gmail did not accept the main recipient');
      return reply(req, res, 503, unavailable);
    }
    if (result.rejected.length) console.warn('Gmail rejected additional recipients', result.rejected.length);
    return reply(req, res, 200, accepted);
  } catch (error) {
    console.warn('Gmail SMTP request failed', error.code ?? 'UNKNOWN');
    return reply(req, res, 503, unavailable);
  }
}
