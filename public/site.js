const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
const mobile = window.matchMedia('(max-width: 730px)');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
}

mobile.addEventListener('change', () => setMenu(false));
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') === 'false'));
navigation.addEventListener('click', (event) => {
  if (mobile.matches && event.target.closest('a')) {
    const section = document.querySelector(event.target.closest('a').hash);
    section?.querySelector('h2')?.setAttribute('tabindex', '-1');
    section?.querySelector('h2')?.focus({ preventScroll: true });
    setMenu(false);
  }
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});

const services = document.querySelector('#contact-service');
for (const link of document.querySelectorAll('[data-service]')) {
  link.addEventListener('click', () => {
    services.value = link.dataset.service;
  });
}

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.14 });
  document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
}

const map = document.querySelector('.location-map');
const mapOpen = map.querySelector('.map-open');
mapOpen.hidden = false;
mapOpen.addEventListener('click', () => {
  const frame = map.querySelector('template').content.firstElementChild.cloneNode();
  map.querySelector('.map-preview').replaceWith(frame);
  frame.focus({ preventScroll: true });
});

const form = document.querySelector('.contact-form');
const status = form.querySelector('.form-status');
const submit = form.querySelector('button[type="submit"]');
const unavailable = 'No pudimos enviar tu mensaje. Inténtalo de nuevo o escríbenos por WhatsApp o correo directo.';

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (submit.disabled) return;

  submit.disabled = true;
  status.removeAttribute('data-error');
  status.textContent = 'Enviando tu mensaje…';

  try {
    const response = await fetch(form.action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
      signal: AbortSignal.timeout(26_000),
    });
    const result = await response.json();

    if (!response.ok || result.ok !== true) {
      status.setAttribute('data-error', '');
      status.textContent = result.message || unavailable;
      return;
    }

    form.reset();
    status.textContent = result.message;
  } catch {
    status.setAttribute('data-error', '');
    status.textContent = unavailable;
  } finally {
    submit.disabled = false;
  }
});
