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

// One complete cycle takes about 20 seconds. Leave the text in place for reduced motion.
const roles = ['Data Scientist', 'MLOps Engineer', 'M.Sc. Mathematics Student', 'Predictive Modeler'];
const role = document.querySelector('.role');
let roleIndex = 0;
let erasing = true;
let typeTimer;

function typeRole() {
  const label = roles[roleIndex];
  const length = role.textContent.length + (erasing ? -1 : 1);
  role.textContent = label.slice(0, length);
  let delay = erasing ? 50 : 100;
  if (length === 0) {
    roleIndex = (roleIndex + 1) % roles.length;
    erasing = false;
    delay = 400;
  } else if (length === label.length) {
    erasing = true;
    delay = 1950;
  }
  typeTimer = setTimeout(typeRole, delay);
}

// A low-density field behind the intro, capped to limit work on large screens.
const canvas = document.querySelector('#particles');
const ctx = canvas.getContext('2d');
let points = [];
let width, height, scale;
let frame;
let lastFrame = 0;

function sizeField() {
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  const dpr = Math.min(window.devicePixelRatio, 2);
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  scale = Math.min(1.35, Math.max(.85, width / 1440));
  const count = Math.min(85, Math.round(width * height / (12500 * scale * scale)));
  points = Array.from({length: count}, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - .5) * 15,
    vy: (Math.random() - .5) * 15,
    r: (.9 + Math.random() * 1.85) * scale
  }));
  drawField(0);
}

function drawField(dt) {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = 'rgba(117, 116, 239, .17)';
  const radius = 116 * scale;
  for (const point of points) {
    point.x += point.vx * dt;
    point.y += point.vy * dt;
    if (point.x < 0 || point.x > width) point.vx *= -1;
    if (point.y < 0 || point.y > height) point.vy *= -1;
    ctx.beginPath();
    ctx.arc(point.x, point.y, point.r, 0, 2 * Math.PI);
    ctx.fill();
  }
  ctx.lineWidth = .8;
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    for (let j = i + 1; j < points.length; j++) {
      const b = points[j];
      const dx = a.x - b.x, dy = a.y - b.y;
      const d2 = dx * dx + dy * dy;
      if (d2 >= radius * radius) continue;
      ctx.strokeStyle = 'rgba(123, 122, 245, ' + .06 * (1 - d2 / (radius * radius)) + ')';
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

function syncMotion() {
  clearTimeout(typeTimer);
  cancelAnimationFrame(frame);
  if (reduced.matches) {
    roleIndex = 0;
    role.textContent = roles[0];
    erasing = true;
  } else if (inView && !document.hidden) {
    typeTimer = setTimeout(typeRole, role.textContent === roles[roleIndex] ? 1950 : 100);
    if (ctx) frame = requestAnimationFrame(animate);
  }
}

if (ctx) new ResizeObserver(sizeField).observe(hero);
new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting;
  syncMotion();
}).observe(hero);
reduced.addEventListener('change', syncMotion);
document.addEventListener('visibilitychange', syncMotion);
