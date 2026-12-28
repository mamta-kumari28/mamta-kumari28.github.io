// Type the first title on load. Keep the changing text independent of canvas effects.
function startRoleCycle() {
  const role = document.querySelector('.role');
  const titles = [role.textContent, 'M.Sc. Mathematics Student', 'Predictive Modeler', 'Data Scientist'];
  let index = 0;
  let letters = 0;
  let deleting = false;
  let timer;

  function update() {
    const title = titles[index];
    letters += deleting ? -1 : 1;
    role.textContent = title.slice(0, letters);
    role.classList.toggle('is-typing', letters < title.length);

    let delay = deleting ? 50 : 100;
    if (letters === title.length) {
      deleting = true;
      delay = 2000;
    } else if (letters === 0) {
      index = (index + 1) % titles.length;
      deleting = false;
      delay = 400;
    }
    timer = setTimeout(update, delay);
  }

  update();
  document.addEventListener('visibilitychange', () => {
    clearTimeout(timer);
    if (!document.hidden) update();
  });
}

startRoleCycle();

const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('nav');
menu.hidden = false;

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
}

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', event => {
  if (!nav.contains(event.target) || event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
nav.addEventListener('focusout', event => {
  if (!nav.contains(event.relatedTarget)) setMenu(false);
});
matchMedia('(max-width: 47em)').addEventListener('change', () => setMenu(false));

// Navy background with moving violet points and short cyan connections.
const canvas = document.querySelector('#particles');
const ctx = canvas.getContext('2d');
let points = [];
let width, height;
let frame;
let lastFrame = 0;

function sizeField() {
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  const dpr = Math.min(window.devicePixelRatio, 2);
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const count = Math.min(90, Math.floor(width * height / 16000));
  points = Array.from({length: count}, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - .5) * 21,
    vy: (Math.random() - .5) * 21
  }));
  drawField(0);
}

function drawField(dt) {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = 'rgba(139, 123, 255, .8)';
  const radius = 140;
  for (const point of points) {
    point.x += point.vx * dt;
    point.y += point.vy * dt;
    if (point.x < 0 || point.x > width) point.vx *= -1;
    if (point.y < 0 || point.y > height) point.vy *= -1;
    ctx.beginPath();
    ctx.arc(point.x, point.y, 2, 0, 2 * Math.PI);
    ctx.fill();
  }
  ctx.lineWidth = 1;
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    for (let j = i + 1; j < points.length; j++) {
      const b = points[j];
      const dx = a.x - b.x, dy = a.y - b.y;
      const d2 = dx * dx + dy * dy;
      if (d2 >= radius * radius) continue;
      const opacity = .22 * (1 - Math.sqrt(d2) / radius);
      ctx.strokeStyle = 'rgba(77, 212, 255, ' + opacity + ')';
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
  }
}

function animate(time) {
  const elapsed = time - lastFrame;
  if (elapsed >= 1000 / 30) {
    drawField(Math.min(elapsed, 80) / 1000);
    lastFrame = time;
  }
  frame = requestAnimationFrame(animate);
}

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const hero = document.querySelector('#hero');
let inView = true;

function syncBackground() {
  cancelAnimationFrame(frame);
  if (ctx && inView && !document.hidden && !reduced.matches) {
    frame = requestAnimationFrame(animate);
  }
}

if (ctx) new ResizeObserver(sizeField).observe(hero);
new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting;
  syncBackground();
}).observe(hero);
reduced.addEventListener('change', syncBackground);
document.addEventListener('visibilitychange', syncBackground);
