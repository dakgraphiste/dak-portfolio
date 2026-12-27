// Packaging en 3D : le patron (dieline) se replie en carton.
// Chaque panneau est accroché à son parent par une charnière (pli du patron) ; on fait tourner les charnières dans l'ordre du montage.
import * as THREE from 'three';
import DIE from '../data/ninnin-dieline.json';

type Panel = { id: string; parent: string | null; poly: number[][]; hinge?: number[][]; angle?: number; t?: number[]; flap?: number };

const S = 0.01; // 1 pt du PDF = 0,01 unité
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export function mountFold(root: HTMLElement, opts: { texture: string; auto?: boolean; onReady?: () => void; margin?: number; shift?: number } ) {
  const canvasHost = root.querySelector<HTMLElement>('[data-fold-canvas]') || root;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  canvasHost.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 16 / 9, 0.1, 200);

  scene.add(new THREE.HemisphereLight(0xffffff, 0xd8d2c4, 1.7));
  const sun = new THREE.DirectionalLight(0xffffff, 2.4);
  sun.position.set(6, 14, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 6;
  sun.shadow.bias = -0.0004;
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 50 });
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xfff4e0, 0.6);
  fill.position.set(-8, 4, -6);
  scene.add(fill);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: 0.16 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // ---------- Le patron ----------
  const tex = new THREE.TextureLoader().load(opts.texture, () => { dirty = true; opts.onReady?.(); });
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const T = DIE.tex;
  const print = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5, metalness: 0, side: THREE.FrontSide });
  const board = new THREE.MeshStandardMaterial({ color: 0xece6da, roughness: 0.9, side: THREE.BackSide });

  const panels = DIE.panels as Panel[];
  const nodes = new Map<string, { g: THREE.Group; p: Panel; axis: THREE.Vector3; sign: number; origin: [number, number] }>();
  const model = new THREE.Group(); // tout le patron, dans le plan XY (impression vers +Z)
  const lift = new THREE.Group(); // pivote le patron : à plat sur la table → debout
  lift.add(model);
  const holder = new THREE.Group(); // recentre et pose sur le sol
  holder.add(lift);
  scene.add(holder);

  const P = (x: number, y: number) => new THREE.Vector2(x * S, -y * S);
  for (const p of panels) {
    const origin: [number, number] = p.hinge ? [p.hinge[0][0], p.hinge[0][1]] : [p.poly[0][0], p.poly[3]?.[1] ?? p.poly[0][1]];
    const g = new THREE.Group();
    const shape = new THREE.Shape(p.poly.map(([x, y]) => P(x - origin[0], y - origin[1])));
    const geo = new THREE.ShapeGeometry(shape);
    const pos = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) / S + origin[0], y = -pos.getY(i) / S + origin[1];
      uv.setXY(i, (x - T.x) / T.w, 1 - (y - T.y) / T.h);
    }
    uv.needsUpdate = true;
    const front = new THREE.Mesh(geo, print), back = new THREE.Mesh(geo, board);
    front.castShadow = back.castShadow = true;
    g.add(front, back);
    let axis = new THREE.Vector3(1, 0, 0), sign = 1;
    if (p.hinge && p.parent) {
      const [a, b] = p.hinge;
      axis = new THREE.Vector3((b[0] - a[0]) * S, -(b[1] - a[1]) * S, 0).normalize();
      // le panneau doit partir vers -Z (l'intérieur) : signe selon le côté de la charnière où il se trouve
      const cx = p.poly.reduce((s, q) => s + q[0], 0) / p.poly.length - a[0];
      const cy = p.poly.reduce((s, q) => s + q[1], 0) / p.poly.length - a[1];
      const c = new THREE.Vector3(cx * S, -cy * S, 0);
      sign = new THREE.Vector3().crossVectors(axis, c).z > 0 ? -1 : 1;
    }
    nodes.set(p.id, { g, p, axis, sign, origin });
  }
  for (const { g, p, origin } of nodes.values()) {
    if (!p.parent) { model.add(g); g.position.set(origin[0] * S, -origin[1] * S, 0); continue; }
    const par = nodes.get(p.parent)!;
    par.g.add(g);
    g.position.set((origin[0] - par.origin[0]) * S, -(origin[1] - par.origin[1]) * S, 0);
  }
  // pivot de redressement : bas du panneau avant
  const front0 = panels[0];
  const pivotY = -front0.poly[2][1] * S;
  model.position.y = -pivotY;

  // ---------- Animation ----------
  // p de 0 à 1 : 0 = patron à plat, 0,12 = redressé, … 0,94 = carton fermé, 1 = pose finale
  let p = 0;
  const box = new THREE.Box3(), core = new THREE.Box3(), c = new THREE.Vector3(), size = new THREE.Vector3();
  const CORE = ['front', 'side1', 'back', 'side2'];
  let yaw = 0, pitch = 0, dragYaw = 0;
  const apply = () => {
    for (const { g, p: q, axis, sign } of nodes.values()) {
      if (!q.t || !q.angle) continue;
      const k = ease(clamp01((p - q.t[0]) / (q.t[1] - q.t[0])));
      g.quaternion.setFromAxisAngle(axis, sign * THREE.MathUtils.degToRad(q.angle) * k);
    }
    const up = ease(clamp01((p - 0.04) / 0.12));
    lift.rotation.x = -Math.PI / 2 * (1 - up);
    const spin = ease(clamp01((p - 0.9) / 0.1));
    // mesures faites boîte non tournée (repère du support), puis on tourne
    holder.rotation.y = 0;
    holder.position.set(0, 0, 0);
    holder.updateMatrixWorld(true);
    box.setFromObject(lift);
    box.getCenter(c); box.getSize(size);
    core.makeEmpty();
    for (const id of CORE) core.expandByObject(nodes.get(id)!.g.children[0]);
    const base = new THREE.Vector3(c.x, box.min.y - 0.002, c.z); // centre au sol
    const Y = new THREE.Vector3(0, 1, 0);
    const turn = lerp(0, -0.42, spin) + dragYaw;
    holder.rotation.y = turn;
    holder.position.copy(base.clone().negate().applyAxisAngle(Y, turn));
    // caméra : vue plongeante sur le patron → vue 3/4 sur le carton.
    // À plat on cadre tout le patron ; ensuite le corps de la boîte (le rabat ouvert peut dépasser en haut).
    const cc = core.getCenter(new THREE.Vector3()).sub(base).applyAxisAngle(Y, turn);
    const fc = c.clone().sub(base).applyAxisAngle(Y, turn);
    const Rf = size.length() / 2, Rc = core.getSize(new THREE.Vector3()).length() / 2;
    const R = lerp(Rf * 0.8, Rc * lerp(1.25, 1.08, clamp01((p - 0.8) / 0.2)), up);
    const vfov = THREE.MathUtils.degToRad(camera.fov) / 2;
    const hfov = Math.atan(Math.tan(vfov) * camera.aspect);
    // rabat encore ouvert : on recule et on monte un peu pour le garder dans le cadre
    const lid = opts.margin ? up * (1 - ease(clamp01((p - 0.66) / 0.26))) : 0;
    const dist = (R * (1 + 0.42 * lid) * (camera.aspect < 1 ? 1 : opts.margin ?? 1)) / Math.sin(Math.min(vfov, hfov));
    const elev = lerp(1.05, 0.36, up) + pitch;
    const az = lerp(0.12, 0.42, up) + yaw;
    const target = fc.lerp(cc, up);
    target.y += lid * Rc * 0.42;
    camera.position.set(target.x + dist * Math.cos(elev) * Math.sin(az), target.y + dist * Math.sin(elev), target.z + dist * Math.cos(elev) * Math.cos(az));
    camera.lookAt(target);
    dirty = true;
  };

  let dirty = true, w = 0, h = 0;
  const resize = () => {
    const rw = canvasHost.clientWidth, rh = canvasHost.clientHeight;
    if (rw === w && rh === h) return;
    w = rw; h = rh;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.setViewOffset(w, h, 0, h * (opts.shift ?? 0.06), w, h); // laisse de la place à la barre de lecture en bas
    camera.updateProjectionMatrix();
    dirty = true;
  };
  new ResizeObserver(resize).observe(canvasHost);
  resize();

  // lecture automatique : plie, pause, tourne, déplie… en boucle
  const DUR = 7.5, HOLD = 3.2, BACK = 2.2;
  let playing = !!opts.auto, t0 = performance.now(), visible = false, manual = false;
  const listeners: ((p: number) => void)[] = [];
  const set = (v: number) => { p = clamp01(v); apply(); listeners.forEach((f) => f(p)); };
  const loop = (now: number) => {
    requestAnimationFrame(loop);
    if (!visible && !dirty) return;
    if (playing && !manual) {
      const s = ((now - t0) / 1000) % (DUR + HOLD + BACK + 0.8);
      const v = s < DUR ? s / DUR : s < DUR + HOLD ? 1 : s < DUR + HOLD + BACK ? 1 - ease((s - DUR - HOLD) / BACK) : 0;
      set(v);
    }
    if (dirty) { resize(); renderer.render(scene, camera); dirty = false; }
  };
  // on repart du patron à plat chaque fois que la section revient à l'écran
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !visible && playing && !manual) t0 = performance.now();
    visible = e.isIntersecting;
  }, { threshold: 0.35 }).observe(root);
  set(0);
  requestAnimationFrame(loop);

  // glisser pour tourner autour
  let drag: { x: number; y: number; yaw: number; pitch: number } | null = null;
  renderer.domElement.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, yaw: dragYaw, pitch }; renderer.domElement.setPointerCapture(e.pointerId); });
  renderer.domElement.addEventListener('pointermove', (e) => {
    if (!drag) return;
    dragYaw = drag.yaw + (e.clientX - drag.x) * 0.008;
    pitch = THREE.MathUtils.clamp(drag.pitch + (e.clientY - drag.y) * 0.004, -0.25, 0.5);
    apply();
  });
  const end = () => { drag = null; };
  renderer.domElement.addEventListener('pointerup', end);
  renderer.domElement.addEventListener('pointercancel', end);

  return {
    set: (v: number) => { manual = true; set(v); },
    play: () => { manual = false; playing = true; t0 = performance.now() - p * DUR * 1000; },
    pause: () => { playing = false; },
    get playing() { return playing && !manual; },
    onChange: (f: (p: number) => void) => listeners.push(f),
    turn: (v: number, tilt = 0) => { dragYaw = v; pitch = tilt; apply(); },
    render: () => { resize(); renderer.render(scene, camera); },
  };
}

// Montage automatique sur la page
const el = document.querySelector<HTMLElement>('[data-fold]');
if (el) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const f = mountFold(el, { texture: el.dataset.fold!, auto: !reduce });
  if (reduce) f.set(1);
  (window as any).__fold = f;
  const range = el.querySelector<HTMLInputElement>('[data-fold-range]');
  const btn = el.querySelector<HTMLButtonElement>('[data-fold-play]');
  const label = () => { if (btn) btn.setAttribute('aria-label', f.playing ? 'Pause' : 'Lecture'), btn.dataset.state = f.playing ? 'pause' : 'play'; };
  f.onChange((v) => { if (range && document.activeElement !== range) range.value = String(Math.round(v * 1000)); });
  range?.addEventListener('input', () => { f.set(Number(range.value) / 1000); label(); });
  btn?.addEventListener('click', () => { if (f.playing) f.pause(); else f.play(); label(); });
  label();
}
