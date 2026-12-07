const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

for (const gallery of document.querySelectorAll('[data-gallery]')) {
  const slides = Array.from(gallery.querySelectorAll('.gallery-slide'));
  if (slides.length < 2) continue;

  const stage = gallery.querySelector('.gallery-stage');
  const controls = gallery.querySelector('.gallery-controls');
  const caption = gallery.querySelector('.gallery-label');
  const counter = gallery.querySelector('.gallery-count');
  const announcement = gallery.querySelector('[data-gallery-announcement]');
  let current = 0;
  let timer;
  let start;

  function show(index, announce = true) {
    current = (index + slides.length) % slides.length;
    const previous = (current - 1 + slides.length) % slides.length;
    const next = (current + 1) % slides.length;

    slides.forEach((slide, i) => {
      slide.classList.toggle('is-current', i === current);
      slide.classList.toggle('is-previous', slides.length > 2 && i === previous);
      slide.classList.toggle('is-next', i === next);
      slide.setAttribute('aria-hidden', String(i !== current));
    });

    caption.textContent = slides[current].querySelector('figcaption').textContent;
    counter.textContent = `${current + 1} / ${slides.length}`;
    if (announce) announcement.textContent = `${caption.textContent}, captura ${current + 1} de ${slides.length}`;
  }

  function stop() {
    window.clearInterval(timer);
  }

  show(0, false);
  controls.hidden = false;

  for (const button of controls.querySelectorAll('[data-step]')) {
    button.addEventListener('click', () => {
      stop();
      show(current + Number(button.dataset.step));
    });
  }

  stage.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'mouse' || reducedMotion.matches || gallery.contains(document.activeElement)) return;
    stop();
    timer = window.setInterval(() => show(current + 1, false), 2200);
  });
  stage.addEventListener('pointerleave', stop);
  gallery.addEventListener('focusin', stop);
  reducedMotion.addEventListener('change', stop);
  document.addEventListener('visibilitychange', stop);

  gallery.addEventListener('keydown', (event) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    stop();
    show(current + step);
  });

  stage.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch') start = event.clientX;
  });
  stage.addEventListener('pointercancel', () => { start = undefined; });
  stage.addEventListener('pointerup', (event) => {
    if (start === undefined) return;
    const distance = event.clientX - start;
    start = undefined;
    if (Math.abs(distance) > 35) show(current + (distance > 0 ? -1 : 1));
  });
}
