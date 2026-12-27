// Accueil : mur courbe de l'ouverture, carton 3D lié au défilement, liste des services.
import { gsap, ScrollTrigger, reduced, finePointer } from './core';

/* ---------- mur courbe : tourne seul, se fait glisser, accélère un peu avec le défilement ---------- */
const wall = document.querySelector<HTMLElement>('[data-wall]');
if (wall) {
  const view = wall.querySelector<HTMLElement>('[data-wall-view]')!;
  const ring = wall.querySelector<HTMLElement>('[data-wall-ring]')!;
  const cards = [...ring.querySelectorAll<HTMLAnchorElement>('.wall-card')];
  const link = wall.querySelector<HTMLAnchorElement>('[data-wall-link]')!;
  const name = wall.querySelector('[data-wall-name]')!, kind = wall.querySelector('[data-wall-kind]')!;
  const pause = wall.querySelector<HTMLButtonElement>('[data-wall-pause]')!;
  const N = cards.length, STEP = 360 / N, IDLE = reduced ? 0 : 4; // degrés par seconde
  let a = reduced ? 0 : -34, v = reduced ? 0 : 58, front = 0, swap = 0;
  let paused = false, hover = false, visible = true, goal: number | null = null;
  let drag: { x: number; y: number; a: number; t: number; moved: boolean } | null = null;

  const mod = (n: number, m: number) => ((n % m) + m) % m;
  const draw = () => {
    ring.style.setProperty('--a', `${a}deg`);
    cards.forEach((c, i) => {
      const d = Math.abs(mod(a - i * STEP + 180, 360) - 180); // angle par rapport à la face
      const s = d <= 100 ? 'visible' : 'hidden'; // derrière la caméra : on n'affiche pas
      if (c.style.visibility !== s) c.style.visibility = s;
    });
    const f = mod(Math.round(a / STEP), N);
    if (f !== front) {
      front = f;
      link.classList.add('swap');
      clearTimeout(swap);
      swap = window.setTimeout(() => {
        const c = cards[front];
        name.textContent = c.dataset.name!; kind.textContent = c.dataset.kind!; link.href = c.href;
        link.classList.remove('swap');
      }, 180);
    }
  };
  gsap.ticker.add((_t, dt) => {
    if (!visible || drag) return;
    const s = Math.min(dt, 50) / 1000;
    if (goal !== null) {
      const d = goal - a;
      if (Math.abs(d) < 0.05) { a = goal; goal = null; v = 0; } else a += d * Math.min(1, s * 6);
      return draw();
    }
    const idle = paused || hover || wall.contains(document.activeElement) ? 0 : IDLE;
    v += (idle - v) * Math.min(1, s * 2.4);
    if (Math.abs(v) < 0.02) return;
    a += v * s;
    draw();
  });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(view);
  if (!reduced) ScrollTrigger.create({ trigger: wall, start: 'top bottom', end: 'bottom top',
    onUpdate: (st) => { if (!paused && !drag && goal === null) v = gsap.utils.clamp(-40, 40, v + st.getVelocity() / 260); } });

  // glisser : 1 carte de large = 1 cran
  const perPx = () => STEP / (cards[0].offsetWidth / 1.4 * 1.09);
  let vx = 0;
  view.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    drag = { x: e.clientX, y: e.clientY, a, t: performance.now(), moved: false }; vx = 0; goal = null;
  });
  window.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) > 6) { drag.moved = true; view.classList.add('is-drag'); }
    if (!drag.moved) return;
    const na = drag.a + dx * perPx(), now = performance.now(), s = Math.max(8, now - drag.t) / 1000;
    vx = vx * 0.6 + ((na - a) / s) * 0.4; drag.t = now; a = na; draw();
  });
  let block = false;
  const drop = () => {
    if (!drag) return;
    if (drag.moved) { v = performance.now() - drag.t > 90 ? 0 : gsap.utils.clamp(-160, 160, vx); block = true; setTimeout(() => (block = false), 0); if (reduced) { v = 0; goal = Math.round(a / STEP) * STEP; } }
    drag = null; view.classList.remove('is-drag');
  };
  window.addEventListener('pointerup', drop);
  window.addEventListener('pointercancel', drop);
  view.addEventListener('click', (e) => { if (block) { e.preventDefault(); e.stopPropagation(); } }, true);
  view.addEventListener('dragstart', (e) => e.preventDefault());

  if (finePointer) { view.addEventListener('mouseenter', () => (hover = true)); view.addEventListener('mouseleave', () => (hover = false)); }
  // au clavier : la carte sélectionnée vient se placer de face
  cards.forEach((c, i) => c.addEventListener('focus', () => {
    if (!c.matches(':focus-visible')) return;
    goal = a + (mod(i * STEP - a + 180, 360) - 180); view.scrollLeft = 0;
  }));
  pause.addEventListener('click', () => {
    paused = !paused; pause.blur();
    pause.setAttribute('aria-pressed', String(paused));
    pause.setAttribute('aria-label', paused ? 'Relancer le défilement' : 'Mettre le défilement en pause');
  });
  draw();
}

/* ---------- services : un seul ouvert à la fois ---------- */
document.querySelectorAll<HTMLElement>('[data-services]').forEach((box) => {
  const items = [...box.querySelectorAll<HTMLElement>('.sv-item')];
  const open = (it: HTMLElement) => {
    if (it.classList.contains('on')) return;
    items.forEach((o) => { const on = o === it; o.classList.toggle('on', on); o.querySelector('button')!.setAttribute('aria-expanded', String(on)); });
    setTimeout(() => ScrollTrigger.refresh(), 600);
  };
  items.forEach((it) => it.querySelector('button')!.addEventListener('click', () => { box.classList.add('is-ready'); open(it); }));
});

/* ---------- carton 3D : le défilement plie le patron ---------- */
const sec = document.querySelector<HTMLElement>('[data-fold-scroll]');
if (sec) {
  const flat = () => { sec.classList.remove('is-loading'); sec.classList.add('is-flat'); ScrollTrigger.refresh(); };
  if (reduced) flat();
  else {
    const steps = [...sec.querySelectorAll('[data-fold-steps] li')];
    let api: { set: (v: number) => void } | null = null, prog = 0;
    // un temps d'arrêt à plat au début, et sur le carton fini à la fin
    const show = () => {
      const k = gsap.utils.clamp(0, 1, (prog - 0.06) / 0.76);
      api?.set(k);
      const s = k < 0.08 ? 0 : k < 0.95 ? 1 : 2;
      sec.classList.toggle('is-folding', !!api && k > 0.12 && k < 0.88);
      steps.forEach((li, i) => li.classList.toggle('on', i === s));
    };
    ScrollTrigger.create({ trigger: sec, start: 'top top', end: 'bottom bottom', scrub: 0.5, onUpdate: (st) => { prog = st.progress; show(); }, onRefresh: (st) => { prog = st.progress; show(); } });
    sec.classList.add('is-loading');
    // three.js est lourd : on ne le charge qu'à l'approche de la section
    const io = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      try {
        const { mountFold } = await import('./fold3d');
        api = mountFold(sec.querySelector<HTMLElement>('.h-fold-pin')!, { texture: sec.dataset.foldScroll!, margin: 1.45, shift: -0.05, onReady: () => sec.classList.add('is-3d') });
        show();
      } catch { flat(); }
    }, { rootMargin: '1200px 0px' });
    io.observe(sec);
  }
}
