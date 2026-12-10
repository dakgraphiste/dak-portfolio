// Ambiance de saison : s'active toute seule en décembre (date du visiteur), sans redéploiement.
// Test hors saison : ajouter ?saison=decembre à l'adresse. Le visiteur peut couper la neige (mémorisé).
const q = new URLSearchParams(location.search).get('saison');
const now = new Date();
const isDecember = q === 'decembre' || (q !== 'off' && now.getMonth() === 11);

if (isDecember) {
  const root = document.documentElement;
  root.classList.add('season-dec');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // site sobre : la neige est coupée par défaut, le visiteur peut la lancer avec le bouton ❄
  let off = true; try { off = localStorage.getItem('dak-snow') !== 'on'; } catch {}

  // --- bandeau discret : vœux + compte à rebours vers le Nouvel An
  const year = now.getFullYear() + 1;
  const days = Math.max(0, Math.ceil((new Date(year, 0, 1).getTime() - now.getTime()) / 864e5));
  const bar = document.createElement('div');
  bar.className = 'dec-bar';
  bar.innerHTML = `<span>✦ Joyeuses fêtes de fin d’année</span><span class="dec-sep">·</span><span>J-${days} avant ${year}</span><span class="dec-sep">·</span><a href="/contact">Vos campagnes de ${year} se préparent maintenant →</a>`;
  document.body.appendChild(bar);
  // se replie quand on descend dans la page, revient en haut
  addEventListener('scroll', () => bar.classList.toggle('hide', scrollY > 240), { passive: true });

  // --- bouton pour couper / relancer la neige
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'dec-toggle';
  const label = () => { btn.textContent = off ? '❄' : '❄'; btn.setAttribute('aria-label', off ? 'Relancer la neige' : 'Arrêter la neige'); btn.setAttribute('aria-pressed', String(!off)); };
  label(); document.body.appendChild(btn);

  // --- neige : flocons blancs et quelques paillettes orange, très légers
  const cv = document.createElement('canvas');
  cv.className = 'dec-snow'; cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d')!;
  let W = 0, H = 0, flakes: { x: number; y: number; r: number; v: number; w: number; p: number; o: boolean }[] = [];
  const resize = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(90, (W * H) / 22000));
    flakes = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 2.6, v: 0.3 + Math.random() * 0.8, w: Math.random() * 6.28, p: 0.4 + Math.random() * 0.6, o: Math.random() < 0.12 }));
  };
  let raf = 0;
  const tick = () => {
    ctx.clearRect(0, 0, W, H);
    for (const f of flakes) {
      f.y += f.v; f.w += 0.01; f.x += Math.sin(f.w) * 0.35;
      if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; }
      ctx.globalAlpha = f.p; ctx.fillStyle = f.o ? '#FF7A3D' : '#FFFFFF';
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
    }
    raf = requestAnimationFrame(tick);
  };
  const start = () => { cv.style.display = ''; if (!raf) { resize(); tick(); } };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; cv.style.display = 'none'; };
  addEventListener('resize', () => { if (raf) resize(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (!off && !reduced) start(); });
  if (!off && !reduced) start(); else stop();
  btn.addEventListener('click', () => {
    off = !off; try { localStorage.setItem('dak-snow', off ? 'off' : 'on'); } catch {}
    if (off) stop(); else start(); label();
  });
}
