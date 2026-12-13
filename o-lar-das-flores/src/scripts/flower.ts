import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, PlaneGeometry, MeshStandardMaterial,
  DoubleSide, Color, BufferAttribute, HemisphereLight, DirectionalLight, PointLight,
  SphereGeometry, InstancedMesh, Object3D, MathUtils, Vector2,
} from 'three';
import type { BufferGeometry } from 'three';
import gsap from 'gsap';

const smooth = (a: number, b: number, x: number) => {
  const t = MathUtils.clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Pétalo con forma de copa: estrecho en la base, borde redondeado y punta que se curva hacia fuera. */
function petalGeometry(w: number, h: number, cup: number, curl: number, base: string, tip: string): BufferGeometry {
  const g = new PlaneGeometry(1, 1, 12, 16);
  const pos = g.attributes.position as BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const cBase = new Color(base);
  const cTip = new Color(tip);
  const c = new Color();
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) * 2;        // -1..1
    const v = pos.getY(i) + 0.5;      // 0 (base) .. 1 (punta)
    const grow = smooth(0, 0.5, v);
    const roundTip = v > 0.7 ? Math.sqrt(Math.max(0, 1 - Math.pow((v - 0.7) / 0.3, 2))) : 1;
    const widthAt = (0.14 + 0.86 * grow) * roundTip;
    pos.setXYZ(
      i,
      u * w * 0.5 * widthAt,
      v * h,
      -cup * u * u * v + curl * v * v * v,
    );
    c.copy(cBase).lerp(cTip, smooth(0, 0.85, v));
    c.lerp(new Color('#ffffff'), 0.12 * Math.abs(u) * v); // bordes algo más claros
    colors.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new BufferAttribute(colors, 3));
  g.computeVertexNormals();
  return g;
}

interface Ring { n: number; h: number; w: number; r: number; open: number; closed: number; base: string; tip: string }
const RINGS: Ring[] = [
  { n: 5, h: 1.55, w: 1.30, r: 0.30, open: 1.30, closed: 0.10, base: '#EFA9BD', tip: '#FDE9EF' },
  { n: 6, h: 1.38, w: 1.15, r: 0.26, open: 1.05, closed: 0.12, base: '#EB93AE', tip: '#F9D3DE' },
  { n: 7, h: 1.18, w: 1.00, r: 0.20, open: 0.80, closed: 0.14, base: '#E27A9C', tip: '#F6BCCB' },
  { n: 6, h: 0.95, w: 0.82, r: 0.14, open: 0.52, closed: 0.12, base: '#D45E86', tip: '#EE9DB5' },
  { n: 5, h: 0.72, w: 0.62, r: 0.08, open: 0.30, closed: 0.10, base: '#C2436F', tip: '#E27A9C' },
];
const GOLDEN = 2.399963;

export interface FlowerHandle { bloom: () => gsap.core.Tween | null }

export function initFlower(stage: HTMLElement, reduced: boolean): FlowerHandle | null {
  const canvas = stage.querySelector('canvas');
  if (!canvas) return null;

  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  const small = window.matchMedia('(max-width: 700px)').matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75));
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 50);

  scene.add(new HemisphereLight(0xffffff, 0xcbbcf2, 2.1));
  const key = new DirectionalLight(0xfff4ee, 2.4);
  key.position.set(2.5, 4, 5);
  scene.add(key);
  const rim = new PointLight(0x8f86ff, 18, 0, 1.4);
  rim.position.set(-4, 1.5, -2.5);
  scene.add(rim);

  /* ---------- Flor ---------- */
  const flower = new Group();
  const pivot = new Group();
  pivot.add(flower);
  pivot.position.y = 0.3;
  scene.add(pivot);

  type PetalRef = { mesh: Mesh; ring: number; jitter: number; closed: number; open: number };
  const petals: PetalRef[] = [];
  const material = new MeshStandardMaterial({
    vertexColors: true, side: DoubleSide, roughness: 0.62, metalness: 0, emissive: new Color('#8a2b50'), emissiveIntensity: 0.08,
  });

  RINGS.forEach((ring, ri) => {
    const geo = petalGeometry(ring.w, ring.h, 0.34, 0.22, ring.base, ring.tip);
    for (let i = 0; i < ring.n; i++) {
      const arm = new Group();
      arm.rotation.y = (i / ring.n) * Math.PI * 2 + ri * GOLDEN;
      const mesh = new Mesh(geo, material);
      mesh.position.set(0, ri * 0.045, ring.r);
      const jitter = (Math.sin(i * 12.9898 + ri * 78.233) * 43758.5453) % 1;
      mesh.rotation.x = ring.closed;
      arm.add(mesh);
      flower.add(arm);
      petals.push({ mesh, ring: ri, jitter: jitter * 0.09, closed: ring.closed, open: ring.open });
    }
  });

  // Estambres
  const stamenCount = 46;
  const stamens = new InstancedMesh(new SphereGeometry(0.032, 8, 6), new MeshStandardMaterial({ color: '#F4C95D', roughness: 0.5 }), stamenCount);
  const dummy = new Object3D();
  for (let i = 0; i < stamenCount; i++) {
    const a = i * GOLDEN;
    const rr = 0.04 + 0.2 * Math.sqrt(i / stamenCount);
    dummy.position.set(Math.cos(a) * rr, 0.42 + 0.14 * (1 - rr / 0.24), Math.sin(a) * rr);
    dummy.scale.setScalar(0.8 + 0.5 * ((i * 7) % 5) / 5);
    dummy.updateMatrix();
    stamens.setMatrixAt(i, dummy.matrix);
  }
  flower.add(stamens);
  flower.position.y = -0.55;

  /* ---------- Pétalos que caen ---------- */
  const fallCount = small ? 10 : 18;
  const fallGeos = [
    petalGeometry(0.26, 0.34, 0.1, 0.06, '#F0A0B5', '#FDE9EF'),
    petalGeometry(0.22, 0.3, 0.1, 0.06, '#C9BEF5', '#F1ECFF'),
    petalGeometry(0.24, 0.32, 0.1, 0.06, '#FFFFFF', '#F6DDE5'),
  ];
  const fallMat = new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: 0.7, transparent: true, opacity: 0.92 });
  const falling = Array.from({ length: fallCount }, (_, i) => {
    const mesh = new Mesh(fallGeos[i % fallGeos.length], fallMat);
    const p = {
      mesh,
      x: (Math.random() - 0.5) * 8,
      y: (Math.random() - 0.5) * 8,
      z: -1.5 + Math.random() * 3.5,
      speed: 0.12 + Math.random() * 0.22,
      sway: 0.3 + Math.random() * 0.5,
      phase: Math.random() * 6.28,
      spin: new Vector2((Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 1.6),
    };
    scene.add(mesh);
    return p;
  });

  /* ---------- Estado y animación ---------- */
  const state = { bloom: reduced ? 1 : 0, intro: reduced ? 1 : 0 };
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const maxDelay = (RINGS.length - 1) * 0.12;

  const applyBloom = () => {
    petals.forEach((p) => {
      const k = MathUtils.clamp((state.bloom - p.ring * 0.12) / (1 - maxDelay), 0, 1);
      const eased = 1 - Math.pow(1 - k, 3);
      p.mesh.rotation.x = MathUtils.lerp(p.closed, p.open + p.jitter, eased);
    });
    stamens.scale.setScalar(0.4 + 0.6 * state.bloom);
  };

  const resize = () => {
    const w = stage.clientWidth || 1;
    const h = stage.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const fovTan = Math.tan(MathUtils.degToRad(camera.fov / 2));
    const z = 6.1 / (2 * fovTan * Math.min(1, camera.aspect * 1.05));
    camera.position.set(0, 0.2, z);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    if (reduced) render();
  };

  const baseTilt = 0.95;
  let spin = 0;
  const render = () => {
    pivot.rotation.x = baseTilt + pointer.y * 0.28 - (1 - state.intro) * 0.5;
    pivot.rotation.y = spin + pointer.x * 0.5 + (1 - state.intro) * -0.9;
    pivot.scale.setScalar(0.82 + 0.18 * state.intro);
    renderer.render(scene, camera);
  };

  applyBloom();
  const ro = new ResizeObserver(resize);
  ro.observe(stage);
  resize();

  if (reduced) {
    falling.forEach((f, i) => { f.mesh.position.set(f.x, f.y, f.z); f.mesh.rotation.set(i, i * 0.7, i * 0.3); });
    render();
    stage.parentElement?.classList.add('has-webgl');
    document.documentElement.classList.add('has-webgl');
    return { bloom: () => null };
  }

  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 }).observe(stage);

  stage.addEventListener('pointermove', (e) => {
    const r = stage.getBoundingClientRect();
    pointer.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    pointer.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
  });
  stage.addEventListener('pointerleave', () => { pointer.tx = 0; pointer.ty = 0; });

  let last = performance.now();
  const loop = (now: number) => {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!visible || document.hidden) return;
    const t = now / 1000;

    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 3);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 3);
    spin += dt * 0.14;

    // respiración suave de la flor abierta
    const breathe = Math.sin(t * 0.9) * 0.012 * state.bloom;
    petals.forEach((p, i) => { p.mesh.rotation.x += breathe * Math.sin(i + t * 0.3); });

    falling.forEach((f) => {
      f.y -= f.speed * dt;
      if (f.y < -4.2) { f.y = 4.2; f.x = (Math.random() - 0.5) * 8; }
      f.mesh.position.set(f.x + Math.sin(t * f.sway + f.phase) * 0.5, f.y, f.z);
      f.mesh.rotation.x += f.spin.x * dt;
      f.mesh.rotation.y += f.spin.y * dt;
    });

    render();
    applyBloom(); // restituye la apertura tras la respiración
  };
  requestAnimationFrame(loop);

  document.documentElement.classList.add('has-webgl');

  return {
    bloom: () => {
      const tl = gsap.timeline();
      tl.to(state, { intro: 1, duration: 2.2, ease: 'power3.out' }, 0);
      tl.to(state, { bloom: 1, duration: 3.2, ease: 'power2.out', onUpdate: applyBloom }, 0.15);
      return tl as unknown as gsap.core.Tween;
    },
  };
}
