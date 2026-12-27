import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { inject } from '@vercel/analytics';
import './season';

// statistiques de visites Vercel (sans cookies)
inject();

gsap.registerPlugin(ScrollTrigger);

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
document.documentElement.classList.remove('no-js');
if (reduced) document.documentElement.classList.add('reduced');

/* ---------- défilement fluide ---------- */
let lenis: Lenis | null = null;
if (!reduced) {
  lenis = new Lenis({ duration: 1.15, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
(window as any).__lenis = lenis;

/* ---------- thème clair / sombre ---------- */
const root = document.documentElement;
document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((b) =>
  b.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    const apply = () => { root.dataset.theme = next; try { localStorage.setItem('dak-theme', next); } catch {} };
    const d = document as any;
    if (d.startViewTransition && !reduced) d.startViewTransition(apply); else apply();
  })
);

/* ---------- menu fixe : se cache en descendant, revient en remontant ---------- */
const header = document.querySelector<HTMLElement>('.site-header');
let lastY = 0;
const onScroll = () => {
  const y = window.scrollY;
  if (header) {
    header.classList.toggle('is-hidden', y > 200 && y > lastY && !document.body.classList.contains('menu-open'));
    header.classList.toggle('is-solid', y > (header.classList.contains('on-hero') ? window.innerHeight - 80 : 20));
  }
  lastY = y;
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- menu mobile ---------- */
const menuBtn = document.querySelector<HTMLButtonElement>('[data-menu]');
const mobileNav = document.querySelector<HTMLElement>('.mobile-nav');
menuBtn?.addEventListener('click', () => {
  const open = !mobileNav?.classList.contains('is-open');
  mobileNav?.classList.toggle('is-open', open);
  document.body.classList.toggle('menu-open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  if (open) lenis?.stop(); else lenis?.start();
});

/* ---------- curseur personnalisé ---------- */
const cursor = document.querySelector<HTMLElement>('.cursor');
if (cursor && finePointer && !reduced) {
  document.body.classList.add('has-cursor');
  const pos = { x: -100, y: -100 }, cur = { x: -100, y: -100 };
  window.addEventListener('mousemove', (e) => { pos.x = e.clientX; pos.y = e.clientY; cursor.classList.add('is-on'); });
  document.addEventListener('mouseleave', () => cursor.classList.remove('is-on'));
  gsap.ticker.add(() => {
    cur.x += (pos.x - cur.x) * 0.22; cur.y += (pos.y - cur.y) * 0.22;
    cursor.style.transform = `translate3d(${cur.x}px, ${cur.y}px, 0)`;
  });
  document.addEventListener('mouseover', (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-cursor]');
    const hide = (e.target as HTMLElement).closest('[data-cursor-hide]');
    cursor.classList.toggle('is-hidden', !!hide);
    if (el) { cursor.textContent = el.dataset.cursor || ''; cursor.classList.add('is-label'); }
    else { cursor.textContent = ''; cursor.classList.remove('is-label'); }
  });
}

/* ---------- boutons magnétiques ---------- */
if (finePointer && !reduced) {
  document.querySelectorAll<HTMLElement>('.magnetic').forEach((wrap) => {
    const inner = wrap.firstElementChild as HTMLElement;
    wrap.addEventListener('mousemove', (e) => {
      const r = wrap.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      inner.style.transform = `translate(${x * 0.35}px, ${y * 0.35}px)`;
    });
    wrap.addEventListener('mouseleave', () => { inner.style.transform = ''; });
  });

  /* ---------- cartes inclinées 3D qui suivent la souris ---------- */
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((el) => {
    const glare = el.querySelector<HTMLElement>('[data-glare]');
    const depth = el.querySelectorAll<HTMLElement>('[data-depth]');
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.transform = `perspective(1000px) rotateX(${(0.5 - y) * 14}deg) rotateY(${(x - 0.5) * 16}deg) scale(1.02)`;
      if (glare) glare.style.background = `radial-gradient(circle at ${x * 100}% ${y * 100}%, rgba(255,255,255,.4), rgba(255,255,255,0) 55%)`;
      depth.forEach((d) => { const k = Number(d.dataset.depth || 20); d.style.transform = `translate(${(x - 0.5) * k}px, ${(y - 0.5) * k}px)`; });
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = ''; if (glare) glare.style.background = 'none';
      depth.forEach((d) => (d.style.transform = ''));
    });
  });

  /* ---------- parallaxe à la souris (data-mouse="profondeur") ---------- */
  document.querySelectorAll<HTMLElement>('[data-mouse-scope]').forEach((scope) => {
    const items = scope.querySelectorAll<HTMLElement>('[data-mouse]');
    scope.addEventListener('mousemove', (e) => {
      const r = scope.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      items.forEach((it) => { const k = Number(it.dataset.mouse); it.style.translate = `${x * k}px ${y * k}px`; });
    });
    scope.addEventListener('mouseleave', () => items.forEach((it) => (it.style.translate = '')));
  });

  /* ---------- aperçu qui suit la souris (listes) ---------- */
  document.querySelectorAll<HTMLElement>('[data-preview-scope]').forEach((scope) => {
    const pv = scope.querySelector<HTMLElement>('[data-preview]');
    const img = pv?.querySelector<HTMLImageElement>('img');
    if (!pv) return;
    let lastX = 0;
    scope.addEventListener('mousemove', (e) => {
      const r = scope.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      const rot = Math.max(-10, Math.min(10, (x - lastX) * 0.4)); lastX = x;
      gsap.to(pv, { left: x, top: y, rotate: rot, duration: 0.45, ease: 'power3.out' });
    });
    scope.querySelectorAll<HTMLElement>('[data-preview-src]').forEach((row) =>
      row.addEventListener('mouseenter', () => {
        if (img && row.dataset.previewSrc) img.src = row.dataset.previewSrc;
        gsap.to(pv, { scale: 1, duration: 0.4, ease: 'back.out(1.6)' });
      })
    );
    scope.addEventListener('mouseleave', () => gsap.to(pv, { scale: 0, duration: 0.3 }));
  });
}

/* ---------- révélations au défilement ---------- */
if (!reduced) {
  gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
    gsap.to(el, { opacity: 1, y: 0, duration: 0.9, ease: 'power2.out', delay: Number(el.dataset.reveal || 0),
      scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  gsap.utils.toArray<HTMLElement>('[data-lines]').forEach((el) => {
    const spans = el.querySelectorAll('.line-mask > span');
    gsap.to(spans, { y: 0, duration: 1.15, ease: 'expo.out', stagger: 0.12, delay: Number(el.dataset.lines || 0),
      scrollTrigger: { trigger: el, start: 'top 90%' } });
  });
  // grandes images qui s'agrandissent doucement en entrant à l'écran (esprit Apple)
  gsap.utils.toArray<HTMLElement>('[data-zoom]').forEach((el) => {
    gsap.fromTo(el, { scale: 0.92 }, { scale: 1, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 35%', scrub: true } });
  });
  gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
    gsap.to(el, { yPercent: Number(el.dataset.parallax), ease: 'none',
      scrollTrigger: { trigger: el.parentElement || el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
}

/* ---------- filtres (projets, formations) ---------- */
document.querySelectorAll<HTMLElement>('[data-filter-scope]').forEach((scope) => {
  const chips = scope.querySelectorAll<HTMLButtonElement>('[data-filter]');
  const items = scope.querySelectorAll<HTMLElement>('[data-cat]');
  const count = scope.querySelector('[data-count]');
  const apply = (c: HTMLButtonElement, push = true) => c.dispatchEvent(new CustomEvent('apply', { detail: push }));
  chips.forEach((c) =>
    c.addEventListener('click', () => apply(c)));
  chips.forEach((c) =>
    c.addEventListener('apply', (ev) => {
      const f = c.dataset.filter!;
      if ((ev as CustomEvent).detail && c.dataset.slug) { const u = new URL(location.href); if (f === 'Tout') u.searchParams.delete('cat'); else u.searchParams.set('cat', c.dataset.slug); history.replaceState(null, '', u); }
      chips.forEach((o) => o.setAttribute('aria-pressed', String(o === c)));
      let n = 0;
      items.forEach((it) => {
        const show = f === 'Tout' || it.dataset.cat === f; if (show) n++;
        if (show) { it.hidden = false; if (!reduced) gsap.fromTo(it, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }); }
        else it.hidden = true;
      });
      if (count) count.textContent = `(${n})`;
      ScrollTrigger.refresh();
    })
  );
  // lien partageable : /projets?cat=packaging ouvre directement le bon filtre
  const wanted = new URLSearchParams(location.search).get('cat');
  const start = wanted && [...chips].find((c) => c.dataset.slug === wanted);
  if (start) apply(start, false);
});

/* ---------- formations : filtres croisés niveau × thème ---------- */
{
  // filtres croisés niveau × thème
  const root = document.querySelector<HTMLElement>('[data-academy]');
  if (root) {
    const state: Record<string, string> = { level: 'Tous', topic: 'Tous' };
    const cards = [...root.querySelectorAll<HTMLElement>('.ccard')];
    const count = root.querySelector('[data-acount]'), empty = root.querySelector<HTMLElement>('[data-aempty]');
    const apply = () => {
      let n = 0;
      cards.forEach((c) => {
        const ok = (state.level === 'Tous' || c.dataset.level === state.level) && (state.topic === 'Tous' || c.dataset.topic === state.topic);
        c.hidden = !ok; if (ok) n++;
      });
      if (count) count.textContent = `(${n})`;
      if (empty) empty.hidden = n > 0;
    };
    root.querySelectorAll<HTMLButtonElement>('[data-af]').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.af!; state[k] = b.dataset.v!;
      root.querySelectorAll<HTMLButtonElement>(`[data-af="${k}"]`).forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
      apply();
    }));
    const q = new URLSearchParams(location.search);
    for (const k of ['level', 'topic']) { const v = q.get(k); const b = v && root.querySelector<HTMLButtonElement>(`[data-af="${k}"][data-v="${v}"]`); if (b) b.click(); }
  }
}

/* ---------- page Projets : catalogue filtrable par catégorie (+ « voir plus ») ---------- */
{
  const root = document.querySelector<HTMLElement>('[data-catalogue]');
  if (root) {
    const cards = [...root.querySelectorAll<HTMLElement>('[data-cat]')];
    const chips = [...root.querySelectorAll<HTMLButtonElement>('[data-filter]')];
    const more = root.querySelector<HTMLButtonElement>('[data-more]');
    const LIMIT = Number(root.dataset.limit || 12);
    let cat = 'tous', open = false;
    const apply = (scroll = false) => {
      const list = cards.filter((c) => cat === 'tous' || c.dataset.cat === cat);
      const cut = cat === 'tous' && !open ? LIMIT : Infinity;
      cards.forEach((c) => { c.hidden = true; c.classList.remove('is-in'); });
      list.forEach((c, i) => { if (i < cut) { c.hidden = false; requestAnimationFrame(() => c.classList.add('is-in')); } });
      if (more) { more.hidden = list.length <= cut; more.textContent = `Voir les ${list.length - LIMIT} autres projets`; }
      chips.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === cat)));
      if (scroll) { const y = root.getBoundingClientRect().top + scrollY - 40; lenis ? lenis.scrollTo(y) : scrollTo({ top: y, behavior: 'smooth' }); }
      ScrollTrigger.refresh();
    };
    chips.forEach((b) => b.addEventListener('click', () => {
      cat = b.dataset.filter!; open = false; apply(root.getBoundingClientRect().top < 0);
      history.replaceState(null, '', cat === 'tous' ? location.pathname : `#${cat}`);
    }));
    more?.addEventListener('click', () => { open = true; apply(); });
    document.querySelectorAll<HTMLAnchorElement>('[data-jump]').forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault(); cat = a.dataset.jump!; open = false; apply(true);
      history.replaceState(null, '', `#${cat}`);
    }));
    const h = location.hash.slice(1);
    if (chips.some((b) => b.dataset.filter === h)) { cat = h; apply(true); } else apply();
  }
}

/* ---------- compteurs qui défilent jusqu'à leur valeur ---------- */
document.querySelectorAll<HTMLElement>('[data-countup]').forEach((el) => {
  const end = Number(el.dataset.countup || 0);
  if (reduced || !end) return;
  const o = { v: 0 };
  el.textContent = '0';
  gsap.to(o, { v: end, duration: 1.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%', once: true }, onUpdate: () => { el.textContent = String(Math.round(o.v)); } });
});

/* ---------- lecteur du showreel ---------- */
{
  const player = document.querySelector<HTMLElement>('[data-tilt].player');
  player?.querySelector('[data-play]')?.addEventListener('click', () => {
    const src = player.dataset.video;
    const ui = player.querySelector<HTMLElement>('[data-player-ui]')!;
    if (src) {
      const f = document.createElement('iframe');
      f.src = src + (src.includes('?') ? '&' : '?') + 'autoplay=1';
      f.allow = 'autoplay; fullscreen; picture-in-picture'; f.title = 'Showreel Dak.graphiste';
      player.appendChild(f); ui.remove();
    } else {
      ui.querySelector('.display')!.textContent = 'Showreel bientôt disponible';
    }
  });
}

/* ---------- accueil : carrousel horizontal (boutons précédent / suivant) ---------- */
const rail = document.querySelector<HTMLElement>('[data-rail]');
const prev = document.querySelector<HTMLButtonElement>('[data-rail-prev]');
const next = document.querySelector<HTMLButtonElement>('[data-rail-next]');
if (rail && prev && next) {
  const step = () => (rail.querySelector<HTMLElement>('.rcard')?.offsetWidth || 300) + 20;
  const sync = () => {
    prev.disabled = rail.scrollLeft < 8;
    next.disabled = rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 8;
  };
  prev.addEventListener('click', () => rail.scrollBy({ left: -step() * 2, behavior: 'smooth' }));
  next.addEventListener('click', () => rail.scrollBy({ left: step() * 2, behavior: 'smooth' }));
  rail.addEventListener('scroll', sync, { passive: true });
  window.addEventListener('resize', sync);
  sync();
}

/* ---------- accueil : diaporama plein écran ---------- */
{
  const hx = document.querySelector<HTMLElement>('[data-hx]');
  const imgs = hx ? [...hx.querySelectorAll<HTMLImageElement>('[data-hx-slide]')] : [];
  if (hx && imgs.length > 1) {
    const n = hx.querySelector('[data-hx-n]'), name = hx.querySelector('[data-hx-name]'), link = hx.querySelector<HTMLAnchorElement>('[data-hx-link]');
    let k = 0;
    const show = (i: number) => {
      imgs[k].classList.remove('on'); k = i; imgs[k].classList.add('on');
      if (n) n.textContent = String(k + 1).padStart(2, '0');
      if (name) name.textContent = imgs[k].dataset.name || '';
      if (link && imgs[k].dataset.href) link.href = imgs[k].dataset.href!;
    };
    if (!reduced) setInterval(() => { if (!document.hidden) show((k + 1) % imgs.length); }, 5200);
  }
}

/* ---------- accueil : les cartes de la sélection s'empilent (la précédente recule) ---------- */
if (!reduced && window.matchMedia('(min-width: 1001px)').matches) {
  const cards = [...document.querySelectorAll<HTMLElement>('[data-scard]')];
  cards.forEach((c, i) => {
    const next = cards[i + 1];
    if (!next) return;
    gsap.to(c.querySelector('.scard-media'), { scale: 0.9, opacity: 0.35, ease: 'none',
      scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 120px', scrub: true } });
  });
}

/* ---------- accueil dynamique : parallaxe, bandes, défilement horizontal ---------- */
if (!reduced) {
  // profondeur : chaque élément [data-speed] glisse à sa propre vitesse
  gsap.utils.toArray<HTMLElement>('[data-speed]').forEach((el) => {
    const k = Number(el.dataset.speed || 0.3);
    const sec = el.closest('section') || el;
    const top = sec.getBoundingClientRect().top + window.scrollY < 10;
    gsap.fromTo(el, { y: top ? 0 : k * 140 }, { y: -k * (top ? 420 : 140), ease: 'none',
      scrollTrigger: { trigger: sec, start: top ? 'top top' : 'top bottom', end: 'bottom top', scrub: true } });
  });
  // mot géant qui dérive à l'horizontale
  gsap.utils.toArray<HTMLElement>('[data-drift]').forEach((el) => {
    gsap.fromTo(el, { xPercent: 0 }, { xPercent: Number(el.dataset.drift || -15), ease: 'none',
      scrollTrigger: { trigger: el.parentElement || el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  // cartes inclinées qui se redressent en entrant
  gsap.utils.toArray<HTMLElement>('[data-straighten]').forEach((el) => {
    const r = parseFloat(getComputedStyle(el).getPropertyValue('--r')) || -3;
    gsap.fromTo(el, { rotate: r * 2, y: 60 }, { rotate: 0, y: 0, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 45%', scrub: true } });
  });
}
// bandes obliques : défilement continu, accéléré par la vitesse du scroll
{
  const tracks = [...document.querySelectorAll<HTMLElement>('[data-band]')];
  if (tracks.length) {
    let boost = 0;
    ScrollTrigger.create({ onUpdate: (self) => { boost = Math.min(Math.abs(self.getVelocity()) / 120, 14) * (self.direction || 1); } });
    const pos = tracks.map(() => 0);
    gsap.ticker.add(() => {
      tracks.forEach((t, i) => {
        const dir = Number(t.dataset.band || -1), w = t.scrollWidth / 3;
        pos[i] += dir * (reduced ? 0 : 0.7 + boost * 0.6);
        if (pos[i] <= -w) pos[i] += w; if (pos[i] > 0) pos[i] -= w;
        t.style.transform = `translate3d(${pos[i]}px,0,0)`;
      });
      boost *= 0.92;
    });
  }
}
// projets : la bande défile à l'horizontale pendant que la section reste épinglée (ordinateur)
{
  const sec = document.querySelector<HTMLElement>('[data-hs]');
  const track = sec?.querySelector<HTMLElement>('[data-hs-track]');
  if (sec && track && !reduced && window.matchMedia('(min-width: 861px)').matches) {
    const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
    const bar = sec.querySelector<HTMLElement>('[data-hs-bar]');
    const tween = gsap.to(track, { x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: sec, start: 'top top', end: () => `+=${dist()}`, pin: sec.querySelector('.hs-pin'), scrub: 0.8, invalidateOnRefresh: true,
        onUpdate: (self) => { if (bar) bar.style.transform = `scaleX(${self.progress})`; } } });
    sec.querySelectorAll<HTMLElement>('[data-hs-img]').forEach((im) => {
      gsap.fromTo(im, { xPercent: -14 }, { xPercent: 0, ease: 'none',
        scrollTrigger: { trigger: im.closest('.panel'), containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } });
    });
  }
}

/* ---------- transition entre pages : l'image du projet cliqué devient la couverture ---------- */
document.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="/projets/"]');
  if (!a || e.defaultPrevented) return;
  document.querySelectorAll<HTMLElement>('[data-vt]').forEach((o) => { o.style.viewTransitionName = 'none'; });
  const pic = a.matches('.wall-card, .sv-pic') ? a.querySelector<HTMLElement>('img') : a.querySelector<HTMLElement>('.tile-img, .arch-img');
  const cover = document.querySelector<HTMLElement>('.pp-cover img');
  if (!pic) return;
  if (cover) cover.style.viewTransitionName = 'none';
  pic.dataset.vt = ''; pic.style.viewTransitionName = 'cover';
});

/* ---------- page Contact : phrase à compléter, envoyée par e-mail ou WhatsApp ---------- */
const form = document.querySelector<HTMLFormElement>('[data-form]');
if (form) {
  const status = form.querySelector<HTMLElement>('[data-status]')!;
  const val = (n: string) => String(new FormData(form).get(n) || '').trim();

  // chaque champ prend la largeur de son texte, pour se lire comme une phrase
  const fields = [...form.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[data-fit]')];
  const ruler = document.createElement('span');
  ruler.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;left:-9999px;top:0';
  form.append(ruler);
  const fit = (f: HTMLInputElement | HTMLSelectElement) => {
    ruler.style.font = getComputedStyle(f).font; ruler.style.letterSpacing = getComputedStyle(f).letterSpacing;
    ruler.textContent = f instanceof HTMLSelectElement ? f.selectedOptions[0].text : f.value || f.placeholder;
    f.style.width = `${Math.ceil(ruler.offsetWidth) + (f instanceof HTMLSelectElement ? 30 : 6)}px`;
  };
  const fitAll = () => fields.forEach(fit);
  fields.forEach((f) => f.addEventListener('input', () => fit(f)));
  document.fonts.ready.then(fitAll); addEventListener('resize', fitAll); fitAll();

  // /contact?type=packaging : le bon type de projet est déjà choisi
  const wanted = new URLSearchParams(location.search).get('type');
  const type = form.querySelector<HTMLSelectElement>('[name="type"]')!;
  const opt = wanted && [...type.options].find((o) => o.dataset.key === wanted);
  if (opt) { opt.selected = true; fit(type); }

  const sentence = () => {
    const nom = val('nom'), marque = val('marque'), msg = val('message');
    return `Bonjour Davy,${nom ? ` je m’appelle ${nom}.` : ''} J’ai besoin ${val('type')}${marque ? ` pour ${marque}` : ''}, ${val('delai')}. Budget : ${val('budget')}.${msg ? `\n\n${msg}` : ''}`;
  };
  form.querySelector<HTMLAnchorElement>('[data-wa]')?.addEventListener('click', (e) => {
    const a = e.currentTarget as HTMLAnchorElement;
    a.href = `${a.dataset.wa}?text=${encodeURIComponent(sentence())}`;
  });

  let lastSend = 0;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (val('_gotcha')) return; // robot détecté : on ignore
    if (form.action.includes('VOTRE_ID')) {
      const mail = val('email');
      window.location.href = `mailto:${form.dataset.mail}?subject=${encodeURIComponent('Nouveau projet')}&body=${encodeURIComponent(sentence() + (mail ? `\n\nMon e-mail : ${mail}` : ''))}`;
      status.textContent = 'Ton application e-mail s’ouvre avec le message prêt à envoyer. Sinon, passe par WhatsApp.';
      return;
    }
    if (Date.now() - lastSend < 15000) { status.textContent = 'Message déjà envoyé, merci de patienter quelques secondes.'; return; }
    lastSend = Date.now();
    status.textContent = 'Envoi…';
    const fail = () => { status.textContent = `L’envoi a échoué. Écris-moi à ${form.dataset.mail} ou sur WhatsApp.`; lastSend = 0; };
    try {
      const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!res.ok) return fail();
      status.textContent = 'Message envoyé, merci ! Je te réponds vite.';
      form.reset(); fitAll();
    } catch { fail(); }
  });
}

export { gsap, ScrollTrigger, lenis, reduced, finePointer };

/* ---------- accueil : chargé seulement sur cette page ---------- */
if (document.querySelector('[data-wall]')) import('./home');
