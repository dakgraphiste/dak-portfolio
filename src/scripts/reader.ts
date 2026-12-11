// Lecteur du portfolio : un vrai livre qui se feuillette (page-flip).
// Grand écran : chaque planche du PDF est coupée en deux pages (gauche / droite) → une double page = une planche.
// Petit écran : une planche entière par page.
import { PageFlip } from 'page-flip/dist/js/page-flip.module.js';

const root = document.querySelector<HTMLElement>('[data-reader]');
if (root) {
  const N = Number(root.dataset.pages);
  const stage = root.querySelector<HTMLElement>('[data-stage]')!;
  const count = root.querySelector<HTMLElement>('[data-count]')!;
  const prev = root.querySelector<HTMLButtonElement>('[data-prev]')!;
  const next = root.querySelector<HTMLButtonElement>('[data-next]')!;
  const chapters = [...root.querySelectorAll<HTMLButtonElement>('[data-goto]')];
  const thumbs = [...root.querySelectorAll<HTMLButtonElement>('[data-thumb]')];
  const n2 = (i: number) => String(i).padStart(2, '0');
  let book: PageFlip | null = null, spread = false, slide = 1;
  let sync = (_idx: number) => {};

  const build = () => {
    const wide = window.innerWidth >= 900;
    spread = wide;
    book?.destroy();
    stage.innerHTML = '';
    const host = document.createElement('div');
    host.className = 'rd-book';
    // taille disponible : on garde le livre entier à l'écran
    const full = !!document.fullscreenElement;
    const maxH = window.innerHeight - (full ? 120 : 230);
    const ratio = 2200 / 1242; // largeur / hauteur d'une planche
    const w = Math.min(stage.clientWidth, Math.max(280, maxH * ratio));
    host.style.width = `${Math.round(w)}px`;
    stage.appendChild(host);
    const pages: HTMLElement[] = [];
    for (let i = 1; i <= N; i++) {
      for (const side of wide ? ['g', 'd'] : ['']) {
        const pg = document.createElement('div');
        pg.className = 'rd-page';
        const img = document.createElement('img');
        img.alt = side === 'd' ? '' : `Planche ${i} du portfolio`;
        img.decoding = 'async';
        img.dataset.src = `/portfolio/p${n2(i)}${side ? `-${side}` : ''}.webp`;
        pg.appendChild(img);
        pages.push(pg);
        host.appendChild(pg);
      }
    }
    const pw = wide ? 1100 : 1280, ph = wide ? 1242 : 722;
    book = new PageFlip(host, {
      width: pw, height: ph, size: 'stretch' as any,
      // petit écran : minWidth = largeur du livre → page-flip passe en mode « une page »
      minWidth: wide ? 140 : Math.max(140, Math.floor(w)), maxWidth: 2400, minHeight: 100, maxHeight: 2400,
      usePortrait: !wide, showCover: false, drawShadow: true, maxShadowOpacity: 0.35, flippingTime: 850,
      mobileScrollSupport: true, showPageCorners: true, autoSize: true,
    });
    book.loadFromHTML(pages);
    const per = wide ? 2 : 1;
    const warm = (idx: number) => {
      for (let k = Math.max(0, idx - per * 2); k < Math.min(pages.length, idx + per * 4); k++) {
        const im = pages[k].querySelector('img')!;
        if (!im.src) im.src = im.dataset.src!;
      }
    };
    sync = (idx: number) => {
      slide = Math.floor(idx / per) + 1;
      count.textContent = `${n2(slide)} / ${n2(N)}`;
      prev.disabled = slide <= 1; next.disabled = slide >= N;
      let cur = chapters[0];
      chapters.forEach((c) => { if (Number(c.dataset.goto) <= slide) cur = c; });
      chapters.forEach((c) => c.setAttribute('aria-current', String(c === cur)));
      thumbs.forEach((t) => t.setAttribute('aria-current', String(Number(t.dataset.thumb) === slide)));
      warm(idx);
    };
    book.on('flip', (e: any) => sync(e.data));
    const start = (slide - 1) * per;
    warm(start);
    if (start) book.turnToPage(start);
    sync(start);
  };

  const go = (s: number) => {
    if (!book) return;
    const target = (Math.min(N, Math.max(1, s)) - 1) * (spread ? 2 : 1);
    if (Math.abs(target - book.getCurrentPageIndex()) <= (spread ? 2 : 1)) book.flip(target);
    else { book.turnToPage(target); sync(target); }
  };
  prev.addEventListener('click', () => book?.flipPrev());
  next.addEventListener('click', () => book?.flipNext());
  chapters.forEach((c) => c.addEventListener('click', () => go(Number(c.dataset.goto))));
  thumbs.forEach((t) => t.addEventListener('click', () => { go(Number(t.dataset.thumb)); stage.scrollIntoView({ behavior: 'smooth', block: 'center' }); }));
  document.addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLInputElement) return;
    if (e.key === 'ArrowRight') book?.flipNext();
    if (e.key === 'ArrowLeft') book?.flipPrev();
  });
  root.querySelector('[data-full]')?.addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen(); else root.requestFullscreen?.();
  });
  document.addEventListener('fullscreenchange', () => setTimeout(build, 60));
  let wasWide = window.innerWidth >= 900, t = 0;
  window.addEventListener('resize', () => {
    clearTimeout(t);
    t = window.setTimeout(() => { const wide = window.innerWidth >= 900; if (wide !== wasWide) { wasWide = wide; build(); } }, 200);
  });
  build();
}
