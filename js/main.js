/* =========================================================
   CONFIGURAÇÃO — troque aqui o número de WhatsApp oficial
   Formato: 55 + DDD + número, só dígitos (ex.: 5516999999999)
   ========================================================= */
const CONFIG = {
  whatsapp: '5519974010924',
  instagram: 'https://www.instagram.com/projetominichefaprendiz/',
  mensagemPadrao: 'Olá! Vim pelo site do Mini Chef Aprendiz e quero saber mais sobre as inscrições. 👩‍🍳'
};

const waLink = (msg) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;

/* Links de WhatsApp (todo elemento com data-wa) */
document.querySelectorAll('[data-wa]').forEach((a) => {
  a.href = waLink(CONFIG.mensagemPadrao);
  a.target = '_blank';
  a.rel = 'noopener';
});
document.querySelectorAll('[data-ig]').forEach((a) => { a.href = CONFIG.instagram; });

/* Nav: fundo ao rolar + botão flutuante */
const nav = document.getElementById('nav');
const waFloat = document.querySelector('.wa-float');
const onScroll = () => {
  const y = window.scrollY;
  nav.classList.toggle('scrolled', y > 30);
  waFloat.classList.toggle('show', y > 600);
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* Menu mobile */
const burger = document.getElementById('burger');
const menu = document.getElementById('menu');
const setMenu = (open) => {
  menu.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', String(open));
  burger.querySelector('use').setAttribute('href', open ? '#i-x' : '#i-menu');
};
burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

/* Revelar ao rolar (com leve atraso em cascata entre irmãos) */
const io = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const siblings = [...el.parentElement.children].filter((c) => c.classList.contains('reveal'));
    el.style.transitionDelay = `${Math.min(siblings.indexOf(el), 6) * 80}ms`;
    el.classList.add('in');
    io.unobserve(el);
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

/* Contadores */
const fmt = new Intl.NumberFormat('pt-BR');
const countIO = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const end = Number(el.dataset.count);
    const t0 = performance.now();
    const dur = 1400;
    const tick = (t) => {
      const p = Math.min((t - t0) / dur, 1);
      el.textContent = fmt.format(Math.round(end * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    countIO.unobserve(el);
  });
}, { threshold: 0.6 });
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.querySelectorAll('[data-count]').forEach((el) => countIO.observe(el));
}

/* Carrossel de receitas */
const recipes = document.getElementById('recipes');
document.querySelectorAll('[data-scroll]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const card = recipes.querySelector('.recipe');
    const step = card.getBoundingClientRect().width + 22;
    recipes.scrollBy({ left: step * Number(btn.dataset.scroll), behavior: 'smooth' });
  });
});

/* Lightbox da galeria */
const figs = [...document.querySelectorAll('#gallery .g')];
const lb = document.getElementById('lb');
const lbImg = document.getElementById('lbImg');
const lbCap = document.getElementById('lbCap');
let idx = 0;
let lastFocus = null;
const show = (i) => {
  idx = (i + figs.length) % figs.length;
  const img = figs[idx].querySelector('img');
  lbImg.src = img.src;
  lbImg.alt = img.alt;
  lbCap.textContent = figs[idx].querySelector('figcaption')?.textContent || '';
};
const openLb = (i) => {
  lastFocus = document.activeElement;
  show(i);
  lb.hidden = false;
  document.body.style.overflow = 'hidden';
  document.getElementById('lbClose').focus();
};
const closeLb = () => {
  lb.hidden = true;
  document.body.style.overflow = '';
  lastFocus?.focus();
};
figs.forEach((f, i) => {
  f.tabIndex = 0;
  f.setAttribute('role', 'button');
  f.addEventListener('click', () => openLb(i));
  f.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(i); } });
});
document.getElementById('lbClose').addEventListener('click', closeLb);
document.getElementById('lbPrev').addEventListener('click', () => show(idx - 1));
document.getElementById('lbNext').addEventListener('click', () => show(idx + 1));
lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
document.addEventListener('keydown', (e) => {
  if (lb.hidden) return;
  if (e.key === 'Escape') closeLb();
  if (e.key === 'ArrowLeft') show(idx - 1);
  if (e.key === 'ArrowRight') show(idx + 1);
});

/* Formulário → WhatsApp */
const form = document.getElementById('form');
const err = document.getElementById('formErr');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  const required = ['nome', 'idade', 'cidade'];
  let ok = true;
  required.forEach((name) => {
    const field = form.elements[name];
    const bad = !String(data[name] || '').trim();
    field.setAttribute('aria-invalid', String(bad));
    if (bad) ok = false;
  });
  err.hidden = ok;
  if (!ok) { form.querySelector('[aria-invalid="true"]').focus(); return; }

  const crianca = data.crianca?.trim() ? `${data.crianca.trim()} (${data.idade} anos)` : `meu filho(a) de ${data.idade} anos`;
  const msg = `Olá! Sou ${data.nome.trim()}, de ${data.cidade.trim()}. Vim pelo site e quero inscrever ${crianca} no Mini Chef Aprendiz. 👩‍🍳`;
  const url = waLink(msg);
  const fallback = document.getElementById('formLink');
  fallback.href = url;
  const win = window.open(url, '_blank');
  if (win) win.opener = null;
  else fallback.hidden = false;
});

document.getElementById('ano').textContent = new Date().getFullYear();
