/* 3D versions of the process simulations. They use the same time, parameters and formulas as the flat drawings;
   one unit is 100 px of the 960 × 540 stage. Models come from scripts/blender/props.py --3d. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { PartInfo, ThreeStage } from '../../../lib/three/ThreeStage';
import { cabPos, cabRange, elevatorAcc, incline, inertiaAt, MATERIALS } from '../engines/mechanics';
import { ART, PLANETS, REAL_A } from '../engines/space';
import { clamp, ease, hash, info, Lang, lerp, TAU } from '../kit';

const G = 9.8;
type P = Record<string, number>;
export interface World {
  stage: ThreeStage;
  root: THREE.Group;
  lang: Lang;
}
export interface Built {
  update: (t: number, p: P) => void;
  camera: [number, number, number];
  target: [number, number, number];
  /** dark scene lit only by its own sun */
  space?: boolean;
}

const gltf = new GLTFLoader();
const models = new Map<string, Promise<THREE.Group>>();
/** a Blender model; an empty group that fills in when the file arrives */
function model(name: string, scale = 1): THREE.Group {
  const holder = new THREE.Group();
  holder.scale.setScalar(scale);
  let job = models.get(name);
  if (!job) {
    job = gltf.loadAsync(`/props/3d/${name}.glb`).then((g) => g.scene);
    // a failed download may be tried again when the scene is opened next time
    job.catch(() => models.delete(name));
    models.set(name, job);
  }
  job
    .then((src) => {
      const copy = src.clone(true);
      copy.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        m.castShadow = true;
        m.receiveShadow = true;
        // own materials, so highlighting one copy does not light up the others
        m.material = Array.isArray(m.material) ? m.material.map((x) => x.clone()) : m.material.clone();
      });
      holder.add(copy);
    })
    .catch(() => undefined);
  return holder;
}

const std = (color: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, ...o });
const solid = (g: THREE.BufferGeometry, m: THREE.Material) => {
  const mesh = new THREE.Mesh(g, m);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
};

/** captions are bigger on small screens; set before a scene is built */
let labelScale = 1;
export const setLabelScale = (k: number) => {
  labelScale = k;
};

/** a caption that always faces the viewer and is drawn over the models */
class Label {
  readonly sprite: THREE.Sprite;
  private canvas = document.createElement('canvas');
  private tex = new THREE.CanvasTexture(this.canvas);
  private last = '';
  constructor(private size = 0.34) {
    this.size *= labelScale;
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex, depthTest: false, transparent: true, fog: false }));
    this.sprite.renderOrder = 10;
    this.sprite.visible = false;
  }
  set(text: string, x: number, y: number, z: number, color = '#EDEDED') {
    this.sprite.position.set(x, y, z);
    this.sprite.visible = !!text;
    if (text + color === this.last || !text) return;
    this.last = text + color;
    const ctx = this.canvas.getContext('2d')!;
    const font = '600 44px Inter, system-ui, sans-serif';
    ctx.font = font;
    const w = Math.ceil(ctx.measureText(text).width) + 36;
    if (this.canvas.width !== w) {
      this.canvas.width = w;
      this.canvas.height = 72;
      // the texture on the card has a fixed size, a new one is needed
      this.tex.dispose();
    }
    ctx.clearRect(0, 0, w, 72);
    ctx.font = font;
    ctx.fillStyle = 'rgba(20,22,27,0.88)';
    ctx.beginPath();
    ctx.roundRect(1, 1, w - 2, 70, 16);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 18, 38);
    this.tex.needsUpdate = true;
    this.sprite.scale.set((w / 72) * this.size, this.size, 1);
  }
}

/** a force arrow */
class Arrow {
  readonly group = new THREE.Group();
  private shaft: THREE.Mesh;
  private tip: THREE.Mesh;
  constructor(color: string) {
    const m = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.15, roughness: 0.4 });
    this.shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 16).translate(0, 0.5, 0), m);
    this.tip = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.24, 24).translate(0, 0.12, 0), m);
    this.group.add(this.shaft, this.tip);
  }
  set(x: number, y: number, z: number, dx: number, dy: number, dz = 0) {
    const len = Math.hypot(dx, dy, dz);
    this.group.visible = len > 0.03;
    if (!this.group.visible) return;
    this.group.position.set(x, y, z);
    this.group.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
    const head = Math.min(0.24, len * 0.6);
    this.shaft.scale.set(1, Math.max(0.001, len - head), 1);
    this.tip.position.y = len - head;
    this.tip.scale.setScalar(head / 0.24);
  }
}

const tagInfo = (o: THREE.Object3D, i: PartInfo) => {
  o.userData.info = i;
  return o;
};

function floor(w: World, y = 0) {
  const g = new THREE.Mesh(new THREE.CircleGeometry(14, 64), std('#171A21', { roughness: 0.95, envMapIntensity: 0.5 }));
  g.rotation.x = -Math.PI / 2;
  g.position.y = y;
  g.receiveShadow = true;
  const grid = new THREE.GridHelper(28, 28, 0x3a414d, 0x2b303a);
  grid.position.y = y + 0.004;
  w.root.add(g, grid);
}

const unit = (w: World, ru: string, en: string) => (w.lang === 'ru' ? ru : en);

/* ---------- mechanics ---------- */

function inclineScene(w: World): Built {
  floor(w);
  const H = 2.3;
  const wedge = solid(new THREE.BufferGeometry(), std('#5E5148', { roughness: 0.8 }));
  tagInfo(wedge, info('Наклонная плоскость', 'Inclined plane', 'Простой механизм: даёт выигрыш в силе во столько раз, во сколько длина больше высоты (без трения).', 'A simple machine: cuts the force by the ratio of length to height (without friction).'));
  const load = tagInfo(model('crate_blue', 0.7), info('Груз', 'Load', 'Сила тяги F = mg·sinα + μmg·cosα при равномерном движении.', 'At steady speed the pull is F = mg·sinα + μmg·cosα.'));
  const pull = new Arrow('#30A46C');
  const rub = new Arrow('#E5484D');
  const grav = new Arrow('#F5A524');
  const [lf, lr, lg, lh, le] = [new Label(), new Label(), new Label(), new Label(), new Label(0.42)];
  w.root.add(wedge, load, pull.group, rub.group, grav.group, lf.sprite, lr.sprite, lg.sprite, lh.sprite, le.sprite);
  w.stage.setPickable([wedge, load]);
  let shape = 0;
  return {
    camera: [1.3, 3.2, 8.2],
    target: [0, 1.35, 0],
    update(t, p) {
      const a = (p.angle * Math.PI) / 180;
      const r = incline(p);
      const L = Math.min(H / Math.tan(a), 8.4);
      const top = L * Math.tan(a);
      const x0 = -L / 2;
      if (shape !== p.angle) {
        shape = p.angle;
        const s = new THREE.Shape([new THREE.Vector2(x0, 0), new THREE.Vector2(x0 + L, 0), new THREE.Vector2(x0 + L, top)]);
        wedge.geometry.dispose();
        wedge.geometry = new THREE.ExtrudeGeometry(s, { depth: 1.6, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }).translate(0, 0, -0.8);
      }
      const k = ease(t, 1, 8);
      const d = lerp(0.45, L / Math.cos(a) - 0.45, k);
      const nx = -Math.sin(a);
      const ny = Math.cos(a);
      const x = x0 + d * Math.cos(a) + nx * 0.345;
      const y = d * Math.sin(a) + ny * 0.345;
      load.position.set(x, y, 0);
      load.rotation.z = a;
      const f = r.F * 0.016;
      pull.set(x + 0.42 * Math.cos(a), y + 0.42 * Math.sin(a), 0, f * Math.cos(a), f * Math.sin(a));
      const g = r.Ff * 0.016;
      rub.set(x - 0.42 * Math.cos(a) - nx * 0.2, y - 0.42 * Math.sin(a) - ny * 0.2, 0.2, -g * Math.cos(a), -g * Math.sin(a));
      grav.set(x, y, 0.95, 0, -1.1);
      const N = unit(w, 'Н', 'N');
      lf.set(`F = ${r.F.toFixed(0)} ${N}`, x + (0.7 + f) * Math.cos(a), y + (0.7 + f) * Math.sin(a) + 0.3, 0, '#5FD39B');
      lr.set(p.mu > 0 ? `${unit(w, 'трение', 'friction')} ${r.Ff.toFixed(0)} ${N}` : '', x - (0.8 + g) * Math.cos(a), y - (0.7 + g) * Math.sin(a) + 0.35, 0.3, '#FF8A8C');
      lg.set(`mg = ${(10 * G).toFixed(0)} ${N}`, x + 0.7, y - 0.95, 0.95, '#FFC861');
      lh.set(`h = 1 ${unit(w, 'м', 'm')}`, x0 + L + 0.6, top / 2, 0, '#8FA4FF');
      le.set(`η = ${(r.eta * 100).toFixed(0)}%`, 0, 3.6, 0, r.eta > 0.7 ? '#5FD39B' : '#FF8A8C');
    },
  };
}

function liftScene(w: World): Built {
  floor(w);
  const rail = std('#5A6372', { metalness: 0.7, roughness: 0.4 });
  for (const x of [-1.15, 1.15]) for (const z of [-0.9, 0.7]) {
    const post = solid(new THREE.BoxGeometry(0.08, 5.4, 0.08), rail);
    post.position.set(x, 2.7, z);
    w.root.add(post);
  }
  const cab = new THREE.Group();
  const box = tagInfo(model('lift_cab'), info('Кабина лифта', 'Lift cab', 'Движется с ускорением a. Вес зависит от ускорения, а не от скорости.', 'Moves with acceleration a. Weight depends on acceleration, not speed.'));
  const man = tagInfo(model('person'), info('Человек', 'Person', 'Масса не меняется никогда. Меняется вес — сила давления на опору.', 'Mass never changes. What changes is weight, the force on the support.'));
  const plate = tagInfo(solid(new THREE.BoxGeometry(0.8, 0.08, 0.6), std('#C9CFDA', { metalness: 0.3 })), info('Весы', 'Scale', 'Показывают вес — силу, с которой тело давит на них.', 'They show weight, the force the body presses on them with.'));
  plate.position.y = -0.9;
  cab.add(box, man, plate);
  const rope = solid(new THREE.CylinderGeometry(0.03, 0.03, 1, 12).translate(0, 0.5, 0), std('#AEB6C4', { metalness: 0.8, roughness: 0.3 }));
  const press = new Arrow('#F5A524');
  const acc = new Arrow('#AB8AFF');
  const [lp, la, ls] = [new Label(0.4), new Label(), new Label()];
  w.root.add(cab, rope, press.group, acc.group, lp.sprite, la.sprite, ls.sprite);
  w.stage.setPickable([box, man, plate]);
  const [lo, hi] = cabRange();
  return {
    camera: [3.4, 3.4, 9],
    target: [0, 2.5, 0],
    update(t, p) {
      const a = elevatorAcc(t);
      const force = p.m * (G + a);
      const y = 1.15 + ((cabPos(t) - lo) / (hi - lo)) * 2.85;
      const float = t > 10 && t < 13 ? Math.sin((t - 10) * 1.2) * 0.14 + 0.12 : 0;
      cab.position.y = y;
      man.position.set(0, -0.86 + 0.68 + float, 0);
      man.scale.set(1, 1 - clamp((force - p.m * G) / (p.m * G)) * 0.06, 1);
      rope.visible = t < 10;
      rope.position.set(0, y + 1.05, 0);
      rope.scale.y = Math.max(0.01, 5.5 - y - 1.05);
      press.set(0.72, y - 0.1, 0.4, 0, -Math.min(1.4, force * 0.0011));
      acc.set(1.7, y, 0, 0, clamp(a * 0.12, -1.2, 1.2));
      lp.set(`P = ${force.toFixed(0)} ${unit(w, 'Н', 'N')}`, 0, y - 1.35, 0.9, force < 1 ? '#3DD6F5' : '#EDEDED');
      la.set(`a = ${a.toFixed(1)}`, 2.3, y, 0, '#C4ABFF');
      ls.set(force < 1 ? unit(w, 'невесомость', 'weightless') : '', 0, y + 1.4, 0.5, '#3DD6F5');
    },
  };
}

function inertiaScene(w: World, stop: boolean): Built {
  floor(w);
  const cart = tagInfo(model('cart'), info('Тележка', 'Cart', 'Её скорость меняют внешние тела: стена или рука.', 'Outside bodies, a wall or a hand, change its speed.'));
  const wheels = [-0.65, 0.65].flatMap((x) => [-0.35, 0.35].map((z) => ({ x, z, o: model('wheel', 0.42) })));
  const block = tagInfo(model('cube_pine', 0.5), info('Кубик', 'Block', 'Сохраняет свою скорость по инерции; изменить её может только сила трения о тележку.', 'Keeps its velocity by inertia; only friction with the cart can change it.'));
  w.root.add(cart, block, ...wheels.map((q) => q.o));
  const speed = new Arrow('#8FA4FF');
  const rub = new Arrow('#E5484D');
  const lab = new Label();
  w.root.add(speed.group, rub.group, lab.sprite);
  const pick: THREE.Object3D[] = [cart, block];
  if (stop) {
    const wall = tagInfo(new THREE.Group(), info('Стена', 'Wall', 'Действует только на тележку — останавливает её.', 'Acts only on the cart and stops it.'));
    // a low wall, level with the cart: the rest of the model is below the floor
    wall.position.set((60 + 480 + 210 + 15 - 480) / 100, -0.1, 0);
    for (const z of [-0.53, 0, 0.53]) {
      const part = model('wall');
      part.position.z = z;
      wall.add(part);
    }
    w.root.add(wall);
    pick.push(wall);
  }
  w.stage.setPickable(pick);
  return {
    camera: [1.2, 2.8, 7.4],
    target: [0, 0.8, 0],
    update(t, p) {
      const q = inertiaAt(stop, t, p.mu);
      const x = (q.cart + 105 - 480) / 100;
      cart.position.set(x, 0.5, 0);
      wheels.forEach((o) => {
        o.o.position.set(x + o.x, 0.21, o.z);
        o.o.rotation.z = -q.cart / 21;
      });
      const X = (q.cart + q.rel + 105 - 480) / 100;
      const y = 0.95 - q.drop / 100;
      block.position.set(X, y, 0);
      speed.set(X, y + 0.45, 0, clamp(q.v / 160, -1.6, 1.6), 0);
      const slides = Math.abs(q.slip) > 4;
      rub.set(X, y - 0.2, 0.35, slides ? -Math.sign(q.slip) * (0.3 + p.mu) : 0, 0);
      lab.set(slides ? (stop ? unit(w, 'тормозит только трение', 'only friction slows it') : unit(w, 'вперёд тянет только трение', 'only friction pulls it along')) : '', Math.min(X, 2.4), y + 0.95, 0, '#FF8A8C');
    },
  };
}

function densityScene(w: World): Built {
  floor(w);
  const S = 0.7;
  const beam = solid(new THREE.BoxGeometry(8.4, 0.12, 0.3), std('#5A6372', { metalness: 0.6 }));
  beam.position.set(0, 4.45, 0);
  const water = new THREE.Mesh(new THREE.BoxGeometry(7.8, 1.7, 2.2), new THREE.MeshPhysicalMaterial({ color: '#2F7FD6', transparent: true, opacity: 0, roughness: 0.05, depthWrite: false }));
  water.position.set(0, 0.86, 0);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(7.9, 2.5, 2.3), new THREE.MeshPhysicalMaterial({ color: '#DCEBFF', transparent: true, opacity: 0, roughness: 0.02, depthWrite: false }));
  glass.position.set(0, 1.25, 0);
  const helix = new THREE.CatmullRomCurve3(Array.from({ length: 161 }, (_, i) => new THREE.Vector3(Math.cos((i / 160) * TAU * 10) * 0.08, -i / 160, Math.sin((i / 160) * TAU * 10) * 0.08)));
  const coil = new THREE.TubeGeometry(helix, 320, 0.014, 6);
  const wire = std('#C9D2DF', { metalness: 0.8, roughness: 0.3 });
  const rows = MATERIALS.map((m, i) => {
    const cube =
      m.id === 'cube_ice'
        ? (() => {
            const g = new THREE.Group();
            g.add(solid(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshPhysicalMaterial({ color: '#8FD0F2', roughness: 0.08, transparent: true, opacity: 0.8, clearcoat: 1 })));
            return g;
          })()
        : model(m.id);
    cube.scale.setScalar(S);
    tagInfo(
      cube,
      info(m.name.ru, m.name.en, `ρ = ${m.rho} кг/м³. Масса кубика 1 дм³ = ${(m.rho / 1000).toFixed(2)} кг. ${m.rho > 1000 ? 'Плотнее воды — тонет.' : 'Легче воды — плавает.'}`, `ρ = ${m.rho} kg/m³. A 1 dm³ cube has a mass of ${(m.rho / 1000).toFixed(2)} kg. ${m.rho > 1000 ? 'Denser than water, so it sinks.' : 'Less dense than water, so it floats.'}`),
    );
    const spring = solid(coil, wire);
    const a = new Label(0.26);
    const b = new Label(0.28);
    w.root.add(cube, spring, a.sprite, b.sprite);
    return { m, cube, spring, a, b, x: (i - 2) * 1.55 };
  });
  w.root.add(beam, glass, water);
  w.stage.setPickable(rows.map((r) => r.cube));
  return {
    camera: [1.6, 3.6, 9.4],
    target: [0, 2, 0],
    update(t) {
      const into = ease(t, 7, 9);
      (water.material as THREE.Material).opacity = 0.45 * into;
      (glass.material as THREE.Material).opacity = 0.12 * into;
      water.visible = glass.visible = into > 0;
      const weigh = ease(t, 2, 4);
      rows.forEach(({ m, cube, spring, a, b, x }, i) => {
        const mass = m.rho / 1000;
        const hang = 3.35 - weigh * Math.min(1, mass / 8) * 0.8;
        // floating bodies keep the share of the volume equal to the ratio of densities under water
        const rest = m.rho > 1000 ? S / 2 + 0.02 : 1.71 - S * Math.min(1, mass) + S / 2;
        const down = ease(t, 8, 11);
        const y = lerp(hang, rest, down) + (m.rho <= 1000 ? Math.sin(t * 2 + i) * 0.02 * ease(t, 10, 11) : 0);
        cube.position.set(x, y, 0);
        const free = 1 - into;
        spring.visible = free > 0.02;
        spring.position.set(x, 4.4, 0);
        spring.scale.y = Math.max(0.05, 4.4 - y - S / 2);
        a.set(m.name[w.lang], x, y + (down > 0.5 ? 0.62 : -0.6), 0.4);
        b.set(t > 2.5 ? (into < 0.5 ? `${mass.toFixed(2)} ${unit(w, 'кг', 'kg')}` : `${m.rho}`) : '', x, y + (down > 0.5 ? 0.95 : -0.92), 0.4, into < 0.5 ? '#FFC861' : m.rho > 1000 ? '#FF8A8C' : '#5FD39B');
      });
    },
  };
}

/* ---------- engine ---------- */

function engineScene(w: World): Built {
  floor(w, -0.02);
  const top = 4.3;
  const bore = 0.92;
  const steel = std('#9AA3B2', { metalness: 0.85, roughness: 0.35, side: THREE.DoubleSide });
  const cyl = tagInfo(new THREE.Group(), info('Цилиндр', 'Cylinder', 'Здесь сгорает топливо. Внутренняя энергия газов превращается в механическую.', 'Fuel burns here. The internal energy of the gases turns into mechanical energy.'));
  // the wall is cut open towards the viewer
  for (const r of [bore + 0.02, bore + 0.2]) cyl.add(solid(new THREE.CylinderGeometry(r, r, 2.3, 64, 1, true, Math.PI * 0.42, Math.PI * 1.16).translate(0, top - 1.15, 0), steel));
  for (let i = 0; i < 6; i++) {
    const fin = solid(new THREE.RingGeometry(bore + 0.18, bore + 0.36, 64, 1, -Math.PI * 0.08, Math.PI * 1.16).rotateX(-Math.PI / 2).translate(0, top - 0.25 - i * 0.36, 0), steel);
    cyl.add(fin);
  }
  const head = solid(new THREE.CylinderGeometry(bore + 0.2, bore + 0.2, 0.14, 64), steel);
  head.position.y = top + 0.07;
  cyl.add(head);
  const gas = new THREE.Mesh(new THREE.CylinderGeometry(bore - 0.02, bore - 0.02, 1, 48), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.3, depthWrite: false }));
  const piston = tagInfo(model('piston'), info('Поршень', 'Piston', 'Газы давят на него, и он движется вниз.', 'The gases push on it and it moves down.'));
  const rod = tagInfo(model('con_rod'), info('Шатун', 'Connecting rod', 'Передаёт движение поршня коленчатому валу.', 'Passes the piston’s motion to the crankshaft.'));
  const disc = tagInfo(model('crank_disc'), info('Коленчатый вал', 'Crankshaft', 'Превращает движение вверх-вниз во вращение.', 'Turns the up-and-down motion into rotation.'));
  const inV = tagInfo(model('valve', 0.84), info('Клапаны', 'Valves', 'Впускной открыт на впуске, выпускной — на выпуске.', 'The inlet opens on intake, the outlet on exhaust.'));
  const exV = tagInfo(model('valve', 0.84), inV.userData.info as PartInfo);
  const plug = tagInfo(model('spark_plug', 0.8), info('Свеча зажигания', 'Spark plug', 'Даёт искру в конце сжатия и поджигает смесь.', 'Sparks at the end of compression and ignites the mixture.'));
  plug.position.set(0, top + 0.28, 0);
  const flash = new THREE.PointLight('#FFB347', 0, 8);
  flash.position.set(0, top - 0.3, 0.5);
  const N = 70;
  const pts = new THREE.BufferGeometry();
  pts.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  const dots = new THREE.Points(pts, new THREE.PointsMaterial({ size: 0.075, transparent: true, opacity: 0.95 }));
  dots.frustumCulled = false;
  const [ls, li, le] = [new Label(0.42), new Label(0.28), new Label(0.28)];
  w.root.add(cyl, gas, piston, rod, disc, inV, exV, plug, flash, dots, ls.sprite, li.sprite, le.sprite);
  w.stage.setPickable([cyl, piston, rod, disc, inV, exV, plug]);
  const names = [unit(w, '1. Впуск', '1. Intake'), unit(w, '2. Сжатие', '2. Compression'), unit(w, '3. Рабочий ход', '3. Power'), unit(w, '4. Выпуск', '4. Exhaust')];
  const cols = ['#5B8CFF', '#8E4EC6', '#F76B15', '#8C8F98'];
  return {
    camera: [2.6, 3.6, 8.4],
    target: [0, 2.7, 0],
    update(t) {
      const phase = (Math.min(t, 11.999) / 12) * 4;
      const stroke = Math.min(3, Math.floor(phase));
      const sp = phase - stroke;
      const crank = (phase * Math.PI) % TAU;
      const R = 0.6;
      const long = 2.2;
      const crankY = top - 3.4;
      const pinX = Math.sin(crank) * R;
      const pinY = crankY + Math.cos(crank) * R;
      const pisY = pinY + Math.sqrt(long * long - pinX * pinX);
      disc.position.set(0, crankY, -0.28);
      disc.rotation.z = -crank;
      rod.position.set(pinX / 2, (pinY + pisY) / 2, 0.05);
      rod.rotation.z = Math.atan2(pinX, pisY - pinY);
      piston.position.set(0, pisY, 0);
      const h = Math.max(0.05, top - pisY - 0.33);
      gas.scale.y = h;
      gas.position.y = top - h / 2;
      const m = gas.material as THREE.MeshBasicMaterial;
      m.color.set(cols[stroke]);
      m.opacity = [0.18, 0.22 + 0.2 * sp, 0.55 - 0.35 * sp, 0.35 - 0.2 * sp][stroke];
      (dots.material as THREE.PointsMaterial).color.set(['#8FA4FF', '#C09BFF', '#FFB060', '#B5B8C0'][stroke]);
      const pos = pts.getAttribute('position') as THREE.BufferAttribute;
      const fast = stroke === 2 ? 12 : 4;
      for (let i = 0; i < N; i++) {
        const a = hash(i) * TAU + Math.sin(t * fast * 0.3 + i) * 0.4;
        const r = Math.sqrt(hash(i, 1)) * (bore - 0.12);
        pos.setXYZ(i, Math.cos(a) * r, top - 0.06 - (0.5 + 0.48 * Math.sin(t * fast * (0.4 + hash(i, 2)) + i)) * (h - 0.1), Math.sin(a) * r);
      }
      pos.needsUpdate = true;
      flash.intensity = stroke === 2 ? 40 * Math.max(0, 1 - sp * 4) : 0;
      const open = (s: number) => (stroke === s ? Math.sin(sp * Math.PI) : 0) * 0.22;
      inV.position.set(-0.5, top + 0.4 - open(0), 0);
      exV.position.set(0.5, top + 0.4 - open(3), 0);
      ls.set(names[stroke], 0, top + 1.25, 0, ['#9DB9FF', '#C9A2EF', '#FFA469', '#C6CAD2'][stroke]);
      li.set(unit(w, 'впуск', 'inlet'), -1.05, top + 0.75, 0, stroke === 0 ? '#9DB9FF' : '#8C8F98');
      le.set(unit(w, 'выпуск', 'exhaust'), 1.1, top + 0.75, 0, stroke === 3 ? '#EDEDED' : '#8C8F98');
    },
  };
}

/* ---------- space ---------- */

const texLoader = new THREE.TextureLoader();
const planetMat = (name: string, basic = false) => {
  const map = texLoader.load(`/props/tex/${name}.webp`);
  map.colorSpace = THREE.SRGBColorSpace;
  return basic ? new THREE.MeshBasicMaterial({ map, toneMapped: false }) : new THREE.MeshStandardMaterial({ map, roughness: 0.95 });
};
const globe = (name: string, r: number, basic = false) => new THREE.Mesh(new THREE.SphereGeometry(r, 64, 48), planetMat(name, basic));

function stars(w: World) {
  const n = 1800;
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const z = hash(i) * 2 - 1;
    const f = hash(i, 1) * TAU;
    const r = 55 + hash(i, 2) * 20;
    a.set([Math.sqrt(1 - z * z) * Math.cos(f) * r, z * r, Math.sqrt(1 - z * z) * Math.sin(f) * r], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(a, 3));
  w.root.add(new THREE.Points(g, new THREE.PointsMaterial({ color: '#DCE6FF', size: 0.16, transparent: true, opacity: 0.8, fog: false })));
}
function sun(w: World, r: number) {
  const s = globe('sun', r, true);
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 20, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,190,80,0.75)');
  g.addColorStop(1, 'rgba(255,140,30,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const glow = new THREE.CanvasTexture(c);
  glow.colorSpace = THREE.SRGBColorSpace;
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, toneMapped: false, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  halo.scale.setScalar(r * 5);
  s.add(halo);
  tagInfo(s, info('Солнце', 'Sun', 'Звезда — жёлтый карлик. В нём 99,86% массы всей Солнечной системы.', 'A yellow dwarf star holding 99.86% of the Solar System’s mass.'));
  const light = new THREE.PointLight('#FFF1DC', 3.4, 0, 0);
  w.root.add(s, light);
  return s;
}
function ring(w: World, r: number) {
  const g = new THREE.BufferGeometry().setFromPoints(Array.from({ length: 129 }, (_, i) => new THREE.Vector3(Math.cos((i / 128) * TAU) * r, 0, Math.sin((i / 128) * TAU) * r)));
  w.root.add(new THREE.Line(g, new THREE.LineBasicMaterial({ color: '#6B7AA8', transparent: true, opacity: 0.45 })));
}

function orbitsScene(w: World): Built {
  stars(w);
  const s = sun(w, 0.6);
  const list = PLANETS.map((pl, i) => {
    const R = (40 + pl.a * 48) / 34;
    ring(w, R);
    const g = new THREE.Group();
    const ball = globe(ART[i], pl.r / 40);
    g.add(ball);
    g.rotation.z = -[0, 0.05, 0.41, 0.44, 0.05, 0.47, 1.71, 0.49][i];
    if (i === 5) {
      const r = new THREE.Mesh(new THREE.RingGeometry(pl.r / 40 * 1.3, pl.r / 40 * 2.25, 96), new THREE.MeshStandardMaterial({ color: '#D9C79C', side: THREE.DoubleSide, transparent: true, opacity: 0.8, roughness: 1 }));
      r.rotation.x = -Math.PI / 2;
      g.add(r);
    }
    const period = Math.pow(REAL_A[i], 1.5);
    tagInfo(g, info(pl.n.ru, pl.n.en, `${pl.d.ru} Год = ${period.toFixed(period < 2 ? 2 : 0)} земных лет.`, `${pl.d.en} Year = ${period.toFixed(period < 2 ? 2 : 0)} Earth years.`));
    const lab = new Label(0.42);
    w.root.add(g, lab.sprite);
    return { g, ball, R, r: pl.r / 40, period, i, lab, name: pl.n };
  });
  w.stage.setPickable([s, ...list.map((x) => x.g)]);
  return {
    space: true,
    camera: [0, 7.5, 11],
    target: [0, -0.4, 0],
    update(t, p) {
      const years = t * p.speed;
      s.rotation.y = t * 0.1;
      for (const o of list) {
        const a = (years / o.period) * TAU + hash(o.i) * TAU;
        // seen from above the north all planets run counter-clockwise
        o.g.position.set(Math.cos(a) * o.R, 0, -Math.sin(a) * o.R);
        o.ball.rotation.y = t * 1.2;
        o.lab.set(o.name[w.lang], o.g.position.x, o.r + 0.36, o.g.position.z);
      }
    },
  };
}

function moonScene(w: World): Built {
  stars(w);
  const day = new THREE.DirectionalLight('#FFF4E2', 3.4);
  day.position.set(-10, 0, 0);
  const earth = tagInfo(globe('earth', 0.95), info('Земля', 'Earth', 'Мы смотрим на Луну отсюда и видим ту часть её освещённой половины, что повёрнута к нам.', 'We look at the Moon from here and see the part of its lit half that faces us.'));
  const moon = tagInfo(globe('moon', 0.45), info('Луна', 'Moon', 'Всегда освещена наполовину — со стороны Солнца. Меняется лишь то, сколько освещённого видно с Земли.', 'Always half lit, on the side facing the Sun. Only the share of the lit half seen from Earth changes.'));
  // the same Moon as an observer on Earth sees it: its own light direction turns with the phase
  const view = globe('moon', 1);
  const eye = new THREE.Group();
  eye.position.set(4.6, 1.2, 0);
  eye.add(view);
  ring(w, 3);
  const rays = Array.from({ length: 5 }, (_, i) => {
    const a = new Arrow('#FFD60A');
    a.set(-5.6, (i - 2) * 0.7, 0, 1.2, 0);
    return a.group;
  });
  const [ln, ls, le] = [new Label(0.4), new Label(0.3), new Label(0.28)];
  w.root.add(day, earth, moon, eye, ...rays, ln.sprite, ls.sprite, le.sprite);
  w.stage.setPickable([earth, moon]);
  // the inset disc is shaded in its own shader step, independent of the scene's sun
  const lit = { value: new THREE.Vector3(1, 0, 0) };
  const vm = new THREE.MeshBasicMaterial({ map: (view.material as THREE.MeshStandardMaterial).map });
  vm.onBeforeCompile = (s) => {
    s.uniforms.lit = lit;
    s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vN;\nvoid main() {\n vN = normalize(normalMatrix * normal);');
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec3 vN;\nuniform vec3 lit;\nvoid main() {').replace('#include <opaque_fragment>', 'outgoingLight *= 0.05 + 1.2 * smoothstep(-0.03, 0.25, dot(normalize(vN), lit));\n#include <opaque_fragment>');
  };
  view.material = vm;
  const names = w.lang === 'ru' ? ['новолуние', 'растущий серп', 'первая четверть', 'растущая', 'полнолуние', 'убывающая', 'последняя четверть', 'убывающий серп'] : ['new moon', 'waxing crescent', 'first quarter', 'waxing gibbous', 'full moon', 'waning gibbous', 'last quarter', 'waning crescent'];
  return {
    space: true,
    camera: [0.6, 5, 10.5],
    target: [0.6, 0, 0],
    update(t) {
      const phase = (t / 16) % 1;
      const a = Math.PI + phase * TAU;
      moon.position.set(Math.cos(a) * 3, 0, -Math.sin(a) * 3);
      // the same side always faces the Earth
      moon.rotation.y = a + Math.PI;
      earth.rotation.y = t * 1.5;
      // 0 new: light from behind; quarter: from the right; full: from the viewer
      lit.value.set(Math.sin(phase * TAU), 0, -Math.cos(phase * TAU));
      ln.set(names[Math.round(phase * 8) % 8], 4.6, -0.25, 0);
      ls.set(unit(w, 'вид с Земли', 'seen from Earth'), 4.6, 2.6, 0, '#8FA4FF');
      le.set(unit(w, 'свет Солнца', 'sunlight'), -4.9, 2.1, 0, '#FFD60A');
    },
  };
}

function seasonsScene(w: World): Built {
  stars(w);
  const s = sun(w, 0.75);
  const R = 4.6;
  ring(w, R);
  const earth = tagInfo(new THREE.Group(), info('Земля', 'Earth', 'Ось наклонена на 23,5° и сохраняет направление весь год.', 'The axis is tilted 23.5° and keeps its direction all year.'));
  const ball = globe('earth', 0.85);
  const axis = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.5, 12), new THREE.MeshBasicMaterial({ color: '#FFFFFF' }));
  const eq = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.008, 8, 96).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#FFD60A' }));
  earth.add(ball, axis, eq);
  earth.rotation.z = (-23.5 * Math.PI) / 180;
  const [ln, lt] = [new Label(0.3), new Label(0.4)];
  w.root.add(earth, ln.sprite, lt.sprite);
  w.stage.setPickable([s, earth]);
  return {
    space: true,
    camera: [0, 4.2, 11],
    target: [0, 0, 0],
    update(t) {
      const a = (t / 16) * TAU + Math.PI / 2;
      const x = Math.cos(a) * R;
      const z = -Math.sin(a) * R; // counter-clockwise, as seen from the north
      earth.position.set(x, 0, z);
      ball.rotation.y = t * 2;
      s.rotation.y = t * 0.1;
      ln.set('N', x + Math.sin(0.41) * 1.45, Math.cos(0.41) * 1.45, z);
      const lean = -x / R;
      lt.set(
        Math.abs(lean) < 0.25 ? unit(w, 'равноденствие', 'equinox') : lean > 0 ? unit(w, 'лето в Северном полушарии', 'northern summer') : unit(w, 'зима в Северном полушарии', 'northern winter'),
        0,
        2.9,
        0,
        Math.abs(lean) < 0.25 ? '#5FD39B' : lean > 0 ? '#FFC861' : '#8FA4FF',
      );
    },
  };
}

export const BUILD: Record<string, (w: World) => Built> = {
  'work_power:incline': inclineScene,
  'weight:default': liftScene,
  'inertia:stop': (w) => inertiaScene(w, true),
  'inertia:start': (w) => inertiaScene(w, false),
  'density:default': densityScene,
  'heat_engine:ice': engineScene,
  'solar_system:orbits': orbitsScene,
  'solar_system:moon': moonScene,
  'solar_system:seasons': seasonsScene,
};
