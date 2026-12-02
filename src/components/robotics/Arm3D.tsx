import React, { useEffect, useRef, useState } from 'react';
import { Button } from '@heroui/react';
import * as THREE from 'three';
import { Hand, Play, Plus, RotateCcw, Square, Trash2 } from 'lucide-react';
import { Stage3D } from '../lab/Stage3D';
import type { PartInfo, ThreeStage } from '../../lib/three/ThreeStage';
import { RangeSlider } from '../ui/RangeSlider';
import { progress } from '../../lib/progress';
import { compile, fmtVal, PyError, run, Val, Yield } from './py';

type Lang = 'ru' | 'en';
type T2 = { ru: string; en: string };

/* ---------- the arm: four servos and a gripper ---------- */

/** shoulder height, link lengths and the gripper reach, cm */
export const ARM = { H: 7, L1: 12, L2: 11, L3: 6 };
const LIM = { base: [-150, 150], sh: [0, 160], el: [-160, 0], wr: [-135, 135] } as const;
const SERVO_SPEED = 90; // °/s, like a hobby servo under load
const D2R = Math.PI / 180;
const CUBE = 3;

export type Pose = { base: number; sh: number; el: number; wr: number; grip: boolean };

/** where the joints are, in the arm's vertical plane: r = distance from the axis, y = height */
export function fk(p: Pose) {
  const a1 = p.sh * D2R;
  const a2 = (p.sh + p.el) * D2R;
  const a3 = (p.sh + p.el + p.wr) * D2R;
  const elbow = { r: ARM.L1 * Math.cos(a1), y: ARM.H + ARM.L1 * Math.sin(a1) };
  const wrist = { r: elbow.r + ARM.L2 * Math.cos(a2), y: elbow.y + ARM.L2 * Math.sin(a2) };
  const tip = { r: wrist.r + ARM.L3 * Math.cos(a3), y: wrist.y + ARM.L3 * Math.sin(a3) };
  const b = p.base * D2R;
  const to3 = (q: { r: number; y: number }) => new THREE.Vector3(q.r * Math.cos(b), q.y, -q.r * Math.sin(b));
  return { elbow, wrist, tip, tip3: to3(tip), wrist3: to3(wrist), elbow3: to3(elbow) };
}

/** inverse kinematics with the gripper pointing straight down at the point (r, y) on the bearing `base` */
export function ik(base: number, r: number, y: number): Omit<Pose, 'grip'> | null {
  const wr0 = r;
  const wy = y + ARM.L3 - ARM.H;
  const d = Math.hypot(wr0, wy);
  if (d > ARM.L1 + ARM.L2 - 1e-6 || d < Math.abs(ARM.L1 - ARM.L2) + 1e-6) return null;
  const c2 = (d * d - ARM.L1 * ARM.L1 - ARM.L2 * ARM.L2) / (2 * ARM.L1 * ARM.L2);
  const el = -Math.acos(Math.max(-1, Math.min(1, c2))) / D2R; // elbow up
  const sh = (Math.atan2(wy, wr0) - Math.atan2(ARM.L2 * Math.sin(el * D2R), ARM.L1 + ARM.L2 * Math.cos(el * D2R))) / D2R;
  const wr = -90 - sh - el;
  const ok = sh >= LIM.sh[0] && sh <= LIM.sh[1] && el >= LIM.el[0] && wr >= LIM.wr[0] && wr <= LIM.wr[1] && base >= LIM.base[0] && base <= LIM.base[1];
  return ok ? { base, sh, el, wr } : null;
}

const std = (color: number, roughness = 0.5, metalness = 0.1) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const t = (ru: string, en: string): T2 => ({ ru, en });
const JOINT_INFO: Record<string, PartInfo> = {
  base: { title: t('Основание — поворот (1-я степень свободы)', 'Base: turning (1st degree of freedom)'), text: t('Сервопривод поворачивает всю руку вокруг вертикальной оси. Угол φ задаёт направление, в которое смотрит рука.', 'A servo turns the whole arm about the vertical axis. The angle φ sets the direction the arm faces.') },
  sh: { title: t('Плечо (2-я степень свободы)', 'Shoulder (2nd degree of freedom)'), text: t('Самый нагруженный сустав: он держит всю руку и груз. Поэтому у промышленных роботов здесь самый мощный мотор.', 'The most loaded joint: it holds the whole arm and the load, so industrial robots put their strongest motor here.') },
  el: { title: t('Локоть (3-я степень свободы)', 'Elbow (3rd degree of freedom)'), text: t('Сгибает руку. Вместе с плечом решает, как далеко и как высоко окажется кисть.', 'Bends the arm. Together with the shoulder it decides how far and how high the wrist goes.') },
  wr: { title: t('Кисть (4-я степень свободы)', 'Wrist (4th degree of freedom)'), text: t('Наклоняет захват. Чтобы брать сверху, кисть держат вертикально: θ₁ + θ₂ + θ₃ = −90°.', 'Tilts the gripper. To pick from above the wrist is kept vertical: θ₁ + θ₂ + θ₃ = −90°.') },
  grip: { title: t('Захват', 'Gripper'), text: t('Два пальца сходятся, когда сервопривод поворачивает шестерёнки. Это не степень свободы положения — это «рабочий орган» робота.', 'Two fingers close as a servo turns the gears. It is not a degree of freedom of position but the robot’s tool.') },
};

function buildArm() {
  const root = new THREE.Group();
  const dark = std(0x23262e, 0.5, 0.3);
  const teal = std(0x12a594, 0.45, 0.1);
  const orange = std(0xf5a524, 0.45, 0.1);
  const servoM = std(0x2d6fe0, 0.4);
  const tag = (o: THREE.Object3D, k: string) => {
    o.userData.info = JOINT_INFO[k];
    return o;
  };
  const cyl = (r: number, h: number, m: THREE.Material) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 32), m);

  const base = tag(new THREE.Group(), 'base');
  const foot = cyl(5, 1.4, dark);
  foot.position.y = 0.7;
  base.add(foot);
  root.add(base);
  const turn = new THREE.Group();
  turn.position.y = 1.4;
  base.add(turn);
  const disc = cyl(4, 0.8, teal);
  disc.position.y = 0.4;
  turn.add(disc);
  const post = new THREE.Mesh(new THREE.BoxGeometry(3, ARM.H - 2.2, 3.4), dark);
  post.position.y = 0.8 + (ARM.H - 2.2) / 2;
  turn.add(post);

  // a joint: a servo housing with its axis along z
  const jointBody = (m: THREE.Material) => {
    const g = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 4.2, 28), m);
    g.rotation.x = Math.PI / 2;
    return g;
  };
  const shoulder = tag(new THREE.Group(), 'sh');
  shoulder.position.y = ARM.H - 1.4;
  turn.add(shoulder);
  shoulder.add(jointBody(servoM));
  const link = (len: number, m: THREE.Material, w = 1.6) => {
    const l = new THREE.Mesh(new THREE.BoxGeometry(len, w, 2.4), m);
    l.position.x = len / 2;
    return l;
  };
  shoulder.add(link(ARM.L1, orange, 2));
  const elbow = tag(new THREE.Group(), 'el');
  elbow.position.x = ARM.L1;
  shoulder.add(elbow);
  elbow.add(jointBody(servoM));
  elbow.add(link(ARM.L2, teal, 1.6));
  const wrist = tag(new THREE.Group(), 'wr');
  wrist.position.x = ARM.L2;
  elbow.add(wrist);
  const wj = jointBody(servoM);
  wj.scale.set(0.75, 0.8, 0.75);
  wrist.add(wj);
  const grip = tag(new THREE.Group(), 'grip');
  wrist.add(grip);
  const palm = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.6, 4.4), dark);
  palm.position.x = 1.8;
  grip.add(palm);
  const fingers: THREE.Mesh[] = [];
  for (const s of [-1, 1]) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(ARM.L3 - 2.6, 1.2, 0.5), std(0xdfe3ea, 0.3, 0.7));
    f.position.set(3 + (ARM.L3 - 2.6) / 2, 0, s * 1.9);
    grip.add(f);
    fingers.push(f);
  }
  // a tiny marker at the gripper tip
  const tipMark = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 8), new THREE.MeshBasicMaterial({ color: 0xf5a524 }));
  tipMark.position.x = ARM.L3;
  grip.add(tipMark);

  const pose = (p: Pose, open: number) => {
    turn.rotation.y = p.base * D2R;
    shoulder.rotation.z = p.sh * D2R;
    elbow.rotation.z = p.el * D2R;
    wrist.rotation.z = p.wr * D2R;
    fingers.forEach((f, i) => (f.position.z = (i ? 1 : -1) * (CUBE / 2 + 0.25 + open * 1.4)));
  };
  return { root, pose, grip, pickables: [base, shoulder, elbow, wrist, grip] };
}

const BOX_AT = new THREE.Vector3(-4, 0, 17);
const BOX_IN = 3.6; // inner half-size of the tray

/** a random spot for a cube within reach, away from the others */
function randomCube(others: THREE.Vector3[] = []) {
  for (let i = 0; i < 300; i++) {
    const r = 11 + Math.random() * 10;
    const b = -70 + Math.random() * 140;
    const p = new THREE.Vector3(r * Math.cos(b * D2R), CUBE / 2, -r * Math.sin(b * D2R));
    if (ik(b, r, CUBE / 2) && others.every((o) => Math.hypot(o.x - p.x, o.z - p.z) > 6)) return p;
  }
  return new THREE.Vector3(16, CUBE / 2, others.length * 6 - 6);
}
type Cube = { p: THREE.Vector3; vy: number; held: boolean; c: 'red' | 'green' | 'blue'; tray: boolean };
const CUBE_COL = { red: 0xe5484d, green: 0x30a46c, blue: 0x3e63dd };
const makeCubes = (n: number): Cube[] => {
  const out: Cube[] = [];
  (['red', 'green', 'blue'] as const).slice(0, n).forEach((c) => out.push({ p: randomCube(out.map((q) => q.p)), vy: 0, held: false, c, tray: false }));
  return out;
};

/* ---------- the arm programmed in Python ---------- */
const ARM_STARTER = `# Перенеси красный кубик в лоток
x = cube_x("red")
z = cube_z("red")
move_to(x, z, 8)        # над кубиком
move_to(x, z, 1.5)      # опуститься
grip()
move_to(x, z, 10)       # поднять
move_to(tray_x(), tray_z(), 10)
release()
home()
`;
const ARM_EXAMPLE = `# Три кубика в лоток по порядку: красный, зелёный, синий
def carry(color, level):
    x = cube_x(color)
    z = cube_z(color)
    move_to(x, z, 8)
    move_to(x, z, 1.5)
    grip()
    move_to(x, z, 12)
    move_to(tray_x(), tray_z(), 12)
    move_to(tray_x(), tray_z(), 1.8 + level * 3)
    release()
    move_to(tray_x(), tray_z(), 12)

level = 0
for c in ["red", "green", "blue"]:
    carry(c, level)
    level += 1
home()
print("Готово!")
`;
const ARM_API: [string, string, string][] = [
  ['move_to(x, z, h)', 'захват в точку стола x, z на высоту h, см (обратная задача)', 'the gripper to table point x, z at height h, cm (inverse kinematics)'],
  ['grip() / release()', 'сжать и разжать захват', 'close and open the gripper'],
  ['cube_x("red"), cube_z("red")', 'где лежит кубик: "red", "green", "blue"', 'where a cube is: "red", "green", "blue"'],
  ['tray_x(), tray_z()', 'центр лотка', 'the centre of the tray'],
  ['base(90), shoulder(60), elbow(-90), wrist(-60)', 'повернуть один сустав, градусы', 'turn one joint, degrees'],
  ['home(), wait(1), print(x)', 'исходная поза, пауза в секундах, вывод', 'the home pose, a pause in seconds, output'],
];

const HOME: Pose = { base: 0, sh: 70, el: -100, wr: -60, grip: false };

export const Arm3D: React.FC<{ lang: Lang }> = ({ lang }) => {
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  const [mode, setMode] = useState<'fk' | 'ik' | 'py'>('fk');
  const [code, setCode] = useState(() => {
    try {
      return localStorage.getItem('arm-py') ?? ARM_STARTER;
    } catch {
      return ARM_STARTER;
    }
  });
  const [py, setPy] = useState({ run: false, line: 0, out: [] as string[], err: null as { msg: string; line: number } | null, order: [] as string[] });
  const pyRun = useRef<{ gen: Generator<Yield, void, void> | null; target: Pose; waitUntil: number; t: number; settle: number; out: string[]; err: { msg: string; line: number } | null; line: number; busy: number }>({ gen: null, target: HOME, waitUntil: 0, t: 0, settle: 0, out: [], err: null, line: 0, busy: 0 });
  const [target, setTarget] = useState<Pose>(HOME);
  const [goal, setGoal] = useState({ base: 0, r: 16, y: 6 });
  const [poses, setPoses] = useState<Pose[]>([]);
  const [playing, setPlaying] = useState(false);
  const [selected, setSelected] = useState<PartInfo | null>(null);
  const [ui, setUi] = useState({ pose: HOME, held: false, done: false, table: false, reach: true });
  const stageRef = useRef<ThreeStage | null>(null);
  const sim = useRef({ pose: { ...HOME }, open: 1, cubes: makeCubes(1), order: [] as string[], done: false, table: false, play: -1, hold: 0, uiAt: 0 });
  const live = useRef({ target, poses, playing, mode });
  live.current = { target, poses, playing, mode };
  const scene = useRef<{ arm: ReturnType<typeof buildArm>; cubes: THREE.Mesh[]; ghost: THREE.Mesh } | null>(null);

  useEffect(() => progress.recordLab('robot-arm'), []);

  // IK mode: the goal point drives the target angles
  const solved = mode === 'ik' ? ik(goal.base, goal.r, goal.y) : null;
  useEffect(() => {
    if (mode === 'ik' && solved && !playing) setTarget((p) => ({ ...p, ...solved }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, goal.base, goal.r, goal.y]);

  const onReady = (stage: ThreeStage) => {
    stageRef.current = stage;
    const table = new THREE.Mesh(new THREE.CircleGeometry(34, 64), std(0x1a1d26, 0.9, 0));
    table.rotation.x = -Math.PI / 2;
    stage.scene.add(table);
    const grid = new THREE.PolarGridHelper(30, 12, 6, 64, 0x2a3550, 0x222a3c);
    grid.position.y = 0.01;
    stage.scene.add(grid);
    // the reachable ring at table height, found by trying the inverse kinematics
    let rin = 0;
    let rout = 0;
    for (let r = 0; r < 32; r += 0.25)
      if (ik(0, r, CUBE / 2)) {
        if (!rin) rin = r;
        rout = r;
      }
    const ring = new THREE.Mesh(new THREE.RingGeometry(rin, rout, 96, 1, (-150 - 90) * D2R + Math.PI / 2, 300 * D2R), new THREE.MeshBasicMaterial({ color: 0x12a594, transparent: true, opacity: 0.08, side: THREE.DoubleSide, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.02;
    stage.scene.add(ring);
    // the tray
    const tray = new THREE.Group();
    const trayM = std(0x3b4252, 0.7, 0);
    const wall = (w: number, d: number, x: number, z: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 2.4, d), trayM);
      m.position.set(x, 1.2, z);
      tray.add(m);
    };
    const S = BOX_IN + 0.3;
    wall(2 * S + 0.6, 0.6, 0, -S);
    wall(2 * S + 0.6, 0.6, 0, S);
    wall(0.6, 2 * S, -S, 0);
    wall(0.6, 2 * S, S, 0);
    const floor = new THREE.Mesh(new THREE.BoxGeometry(2 * S, 0.3, 2 * S), std(0x12a594, 0.8, 0));
    floor.position.y = 0.15;
    tray.add(floor);
    tray.position.copy(BOX_AT);
    stage.scene.add(tray);
    const arm = buildArm();
    stage.scene.add(arm.root);
    const cubes = (['red', 'green', 'blue'] as const).map((c) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(CUBE, CUBE, CUBE), std(CUBE_COL[c], 0.4, 0));
      m.userData.info = { title: t('Кубик 3 см', 'A 3 cm cube'), text: t('Перенеси его в зелёный лоток: подведи захват сверху, закрой, подними и отпусти над лотком.', 'Move it into the green tray: bring the gripper down from above, close it, lift and let go over the tray.') };
      stage.scene.add(m);
      return m;
    });
    const ghost = new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 12), new THREE.MeshBasicMaterial({ color: 0xf5a524, transparent: true, opacity: 0.7 }));
    stage.scene.add(ghost);
    scene.current = { arm, cubes, ghost };
    stage.setPickable([...arm.pickables, ...cubes]);

    return stage.onUpdate((dt) => {
      const st = sim.current;
      const sc = scene.current!;
      const lv = live.current;
      // playback walks through the recorded poses
      let tgt = lv.target;
      const pr = pyRun.current;
      if (lv.mode === 'py') {
        tgt = pr.target;
        if (pr.gen) {
          pr.t += dt;
          pyAdvance(st.pose, st.open);
        }
      } else if (lv.playing && lv.poses.length) {
        if (st.play < 0) st.play = 0;
        tgt = lv.poses[Math.min(st.play, lv.poses.length - 1)];
      }
      // servos turn towards their targets at a limited speed
      const step = SERVO_SPEED * dt;
      const prev = { ...st.pose };
      let err = 0;
      (['base', 'sh', 'el', 'wr'] as const).forEach((k) => {
        const e = tgt[k] - st.pose[k];
        err = Math.max(err, Math.abs(e));
        st.pose[k] += Math.max(-step, Math.min(step, e));
      });
      // the arm cannot go through the table: such a move is refused
      const f = fk(st.pose);
      st.table = f.tip.y < 0.1 || f.wrist.y < 0.8 || f.elbow.y < 0.8;
      if (st.table) st.pose = prev;
      const openT = tgt.grip ? 0 : 1;
      const wasOpen = st.open;
      st.open += Math.max(-dt * 2.5, Math.min(dt * 2.5, openT - st.open));
      if (lv.playing && err < 0.5 && Math.abs(st.open - openT) < 0.02) {
        st.hold += dt;
        if (st.hold > 0.35) {
          st.hold = 0;
          st.play++;
          if (st.play >= lv.poses.length) {
            st.play = -1;
            setPlaying(false);
          }
        }
      }
      // the point between the fingers, where a held cube sits
      const fp = fk(st.pose);
      const mid = fp.wrist3.clone().lerp(fp.tip3, (ARM.L3 - 1.3) / ARM.L3);
      // grabbing: the fingers close around the nearest cube
      const holding = st.cubes.find((q) => q.held);
      if (!holding && st.open < wasOpen && st.open < 0.25) {
        const q = st.cubes.find((c) => {
          const d = mid.clone().sub(c.p);
          return Math.hypot(d.x, d.z) < 1.3 && Math.abs(d.y) < 1.6;
        });
        if (q) {
          q.held = true;
          if (q.tray) {
            q.tray = false;
            st.order = st.order.filter((c) => c !== q.c);
          }
        }
      }
      st.cubes.forEach((q, i) => {
        if (q.held && st.open > 0.3) {
          q.held = false;
          q.vy = 0;
        }
        if (q.held) {
          q.p.copy(mid);
          q.vy = 0;
        } else {
          // fall to the table, into the tray or onto another cube
          const inTray = Math.abs(q.p.x - BOX_AT.x) < BOX_IN && Math.abs(q.p.z - BOX_AT.z) < BOX_IN;
          let floorY = (inTray ? 0.3 : 0) + CUBE / 2;
          st.cubes.forEach((o, k) => {
            if (k !== i && !o.held && o.p.y < q.p.y && Math.abs(o.p.x - q.p.x) < CUBE * 0.9 && Math.abs(o.p.z - q.p.z) < CUBE * 0.9) floorY = Math.max(floorY, o.p.y + CUBE);
          });
          if (q.p.y > floorY) {
            q.vy -= 981 * dt;
            q.p.y = Math.max(floorY, q.p.y + q.vy * dt);
          }
          if (q.p.y <= floorY + 1e-3) {
            q.vy = 0;
            if (inTray && !q.tray) {
              q.tray = true;
              st.order = [...st.order, q.c];
            }
          }
        }
        const m = sc.cubes[i];
        m.position.copy(q.p);
        if (q.held) m.rotation.y = st.pose.base * D2R;
      });
      sc.cubes.forEach((m, i) => (m.visible = i < st.cubes.length));
      st.done = st.cubes.length === 1 ? st.cubes[0].tray : st.order.join(',') === 'red,green,blue';
      sc.arm.pose(st.pose, st.open);
      const g = fk({ ...tgt });
      sc.ghost.position.copy(g.tip3);
      sc.ghost.visible = !lv.playing;
      st.uiAt += dt;
      if (st.uiAt > 0.08) {
        st.uiAt = 0;
        setUi({ pose: { ...st.pose, grip: tgt.grip }, held: st.cubes.some((q) => q.held), done: st.done, table: st.table, reach: true });
        if (lv.mode === 'py') setPy({ run: !!pr.gen, line: pr.line, out: pr.out.slice(-40), err: pr.err, order: st.order });
      }
    });
  };

  useEffect(() => {
    if (ui.done) progress.recordLab(mode === 'py' ? 'robot-arm-py' : 'robot-arm-cube');
  }, [ui.done, mode]);

  const newCube = (n = mode === 'py' ? 3 : 1) => {
    const s = sim.current;
    s.cubes = makeCubes(n);
    s.order = [];
    s.done = false;
  };

  /* the Python program: commands that take time set a target pose and wait until the servos get there */
  const L2 = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  function pyHost() {
    const pr = pyRun.current;
    const where = (a: Val[], line: number) => {
      const c = String(a[0] ?? 'red');
      const q = sim.current.cubes.find((x) => x.c === c);
      if (!q) throw new PyError(L2(`Нет кубика «${c}»: есть "red", "green", "blue"`, `No “${c}” cube: there are "red", "green", "blue"`), line);
      return q.p;
    };
    return {
      acts: new Set(['move_to', 'grip', 'release', 'wait', 'home', 'base', 'shoulder', 'elbow', 'wrist']),
      fns: {
        cube_x: (a: Val[], line: number) => Math.round(where(a, line).x * 10) / 10,
        cube_z: (a: Val[], line: number) => Math.round(where(a, line).z * 10) / 10,
        tray_x: () => BOX_AT.x,
        tray_z: () => BOX_AT.z,
        print: (a: Val[]) => {
          pr.out.push(a.map(fmtVal).join(' '));
          return null;
        },
      },
    };
  }
  function pyAct(y: Extract<Yield, { t: 'act' }>) {
    const pr = pyRun.current;
    const [a = 0, b = 0, c = 0] = y.args;
    const T = pr.target;
    const lim = (k: keyof typeof LIM, v: number) => Math.max(LIM[k][0], Math.min(LIM[k][1], v));
    switch (y.name) {
      case 'move_to': {
        const bearing = Math.atan2(-b, a) / D2R;
        const sol = ik(bearing, Math.hypot(a, b), c);
        if (!sol) throw new PyError(L2(`Рука не дотянется до точки (${fmtVal(a)}, ${fmtVal(b)}) на высоте ${fmtVal(c)} см`, `The arm cannot reach (${fmtVal(a)}, ${fmtVal(b)}) at a height of ${fmtVal(c)} cm`), y.line);
        pr.target = { ...T, ...sol };
        break;
      }
      case 'grip':
        pr.target = { ...T, grip: true };
        break;
      case 'release':
        pr.target = { ...T, grip: false };
        break;
      case 'home':
        pr.target = { ...HOME, grip: T.grip };
        break;
      case 'wait':
        pr.waitUntil = pr.t + Math.max(0, a);
        break;
      case 'base':
        pr.target = { ...T, base: lim('base', a) };
        break;
      case 'shoulder':
        pr.target = { ...T, sh: lim('sh', a) };
        break;
      case 'elbow':
        pr.target = { ...T, el: lim('el', a) };
        break;
      case 'wrist':
        pr.target = { ...T, wr: lim('wr', a) };
        break;
    }
    pr.settle = 0;
  }
  /** runs the program on until the next command that takes time, once the last one has finished */
  function pyAdvance(pose: Pose, open: number) {
    const pr = pyRun.current;
    const T = pr.target;
    const err = Math.max(...(['base', 'sh', 'el', 'wr'] as const).map((k) => Math.abs(T[k] - pose[k])));
    const busy = err > 0.5 || Math.abs(open - (T.grip ? 0 : 1)) > 0.02 || pr.t < pr.waitUntil;
    if (busy) {
      pr.busy += 1 / 60;
      if (pr.busy > 6 && pr.t >= pr.waitUntil) {
        pr.err = { msg: L2('Рука не может дойти до этой позы — она упирается в стол. Подними точку повыше.', 'The arm cannot reach this pose: it presses into the table. Lift the point higher.'), line: pr.line };
        pr.gen = null;
      }
      return;
    }
    pr.busy = 0;
    pr.settle += 1;
    if (pr.settle < 3) return;
    try {
      for (let g = 0; g < 500; g++) {
        const y = pr.gen!.next();
        if (y.done) {
          pr.gen = null;
          return;
        }
        if (y.value.t === 'line') continue;
        if (y.value.t === 'act') {
          pr.line = y.value.line;
          pyAct(y.value);
          return;
        }
      }
    } catch (e) {
      pr.err = e instanceof PyError ? { msg: e.message, line: e.line } : { msg: String((e as Error)?.message ?? e), line: pr.line };
      pr.gen = null;
    }
  }
  const runPy = () => {
    const pr = pyRun.current;
    newCube(3);
    sim.current.pose = { ...HOME };
    sim.current.open = 1;
    Object.assign(pr, { gen: null, target: { ...HOME }, waitUntil: 0, t: 0, settle: 0, out: [], err: null, line: 0, busy: 0 });
    try {
      pr.gen = run(compile(code, lang), pyHost(), lang);
    } catch (e) {
      pr.err = e instanceof PyError ? { msg: e.message, line: e.line } : { msg: String((e as Error)?.message ?? e), line: 0 };
    }
    setPy((p) => ({ ...p, run: !!pr.gen, err: pr.err, out: [] }));
  };
  // leaving the Python mode: one cube again and no program running
  useEffect(() => {
    if (mode === 'py') return;
    pyRun.current.gen = null;
    if (sim.current.cubes.length !== 1) newCube(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);
  const stopPy = () => {
    pyRun.current.gen = null;
    setPy((p) => ({ ...p, run: false }));
  };

  const f = fk(ui.pose);
  const fmt = (x: number, d = 1) => x.toFixed(d).replace('.', ',');
  const sl = (label: string, k: 'base' | 'sh' | 'el' | 'wr', sym: string) => (
    <label className="flex flex-col gap-1" key={k}>
      <span className="flex justify-between text-xs text-ink-2">
        <span>
          {label} <span className="font-mono">{sym}</span>
        </span>
        <span className="font-mono text-ink">{Math.round(target[k])}°</span>
      </span>
      <RangeSlider value={target[k]} onChange={(v) => setTarget((p) => ({ ...p, [k]: v }))} min={LIM[k][0]} max={LIM[k][1]} step={1} color="#12A594" isDisabled={playing} />
    </label>
  );
  const gl = (label: string, k: 'base' | 'r' | 'y', min: number, max: number, unit: string) => (
    <label className="flex flex-col gap-1" key={k}>
      <span className="flex justify-between text-xs text-ink-2">
        <span>{label}</span>
        <span className="font-mono text-ink">
          {Math.round(goal[k] * 2) / 2} {unit}
        </span>
      </span>
      <RangeSlider value={goal[k]} onChange={(v) => setGoal((p) => ({ ...p, [k]: v }))} min={min} max={max} step={k === 'base' ? 1 : 0.5} color="#F5A524" isDisabled={playing} />
    </label>
  );

  return (
    <div className="grid lg:grid-cols-[1fr_380px] gap-5 items-start">
      <div className="flex flex-col gap-3 min-w-0">
        <Stage3D
          lang={lang}
          className="h-[400px] sm:h-[500px] rounded-xl"
          options={{ cameraPosition: [34, 30, 34], target: [2, 6, 4], minDistance: 12, maxDistance: 90 }}
          onReady={onReady}
          onReset={(s) => s.flyTo([34, 30, 34], [2, 6, 4])}
          selected={selected}
          onSelect={setSelected}
        >
          {(ui.done || ui.table || (mode === 'ik' && !solved)) && (
            <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-10 px-4 py-2 rounded-full bg-[#1A1C21]/95 border border-[#2c2f36] text-[13px] font-medium text-[#EDEDED] text-center max-w-[90%]">
              {ui.done ? (mode === 'py' ? L('Все три кубика в лотке по порядку! ★', 'All three cubes are in the tray in order! ★') : L('Кубик в лотке! ★', 'The cube is in the tray! ★')) : ui.table ? L('Рука упирается в стол', 'The arm is pressing into the table') : L('Точка вне рабочей зоны — рука не дотянется', 'The point is out of reach')}
            </div>
          )}
        </Stage3D>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            ['x', f.tip3.x],
            ['y', f.tip3.y],
            ['z', f.tip3.z],
            [L('вылет r', 'reach r'), f.tip.r],
          ].map(([k, v]) => (
            <div key={k as string} className="rounded-xl border border-line bg-surface p-3 min-w-0">
              <div className="text-xs text-ink-2 truncate">{L('Захват', 'Gripper')}: {k}</div>
              <div className="font-mono text-lg text-ink">{fmt(v as number)} {L('см', 'cm')}</div>
            </div>
          ))}
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <div className="text-xs font-medium text-accent">{mode !== 'ik' ? L('Прямая задача: углы → точка', 'Forward kinematics: angles → point') : L('Обратная задача: точка → углы', 'Inverse kinematics: point → angles')}</div>
          {mode !== 'ik' ? (
            <p className="mt-1 font-mono text-[13px] leading-relaxed text-ink break-words">
              r = L₁·cos θ₁ + L₂·cos(θ₁+θ₂) + L₃·cos(θ₁+θ₂+θ₃) = {fmt(ARM.L1 * Math.cos(ui.pose.sh * D2R))} + {fmt(ARM.L2 * Math.cos((ui.pose.sh + ui.pose.el) * D2R))} + {fmt(ARM.L3 * Math.cos((ui.pose.sh + ui.pose.el + ui.pose.wr) * D2R))} = {fmt(f.tip.r)} {L('см', 'cm')}
              <br />
              x = r·cos φ = {fmt(f.tip3.x)}, z = −r·sin φ = {fmt(f.tip3.z)}
            </p>
          ) : (
            <p className="mt-1 font-mono text-[13px] leading-relaxed text-ink break-words">
              {L('до кисти', 'to the wrist')} d = √(r² + (y + L₃ − H)²) = {fmt(Math.hypot(goal.r, goal.y + ARM.L3 - ARM.H))} {L('см', 'cm')} {L('(не больше', '(at most')} L₁ + L₂ = {ARM.L1 + ARM.L2})
              <br />
              cos θ₂ = (d² − L₁² − L₂²) / (2·L₁·L₂) → θ₂ = {solved ? `${Math.round(solved.el)}°` : '—'}, θ₁ = {solved ? `${Math.round(solved.sh)}°` : '—'}, θ₃ = −90° − θ₁ − θ₂ = {solved ? `${Math.round(solved.wr)}°` : '—'}
            </p>
          )}
          <p className="mt-2 text-xs leading-relaxed text-ink-2">
            {L(`Звенья: H = ${ARM.H} см (высота плеча), L₁ = ${ARM.L1} см, L₂ = ${ARM.L2} см, захват L₃ = ${ARM.L3} см. Каждый сустав — сервопривод, он поворачивается со скоростью около ${SERVO_SPEED}°/с.`, `Links: H = ${ARM.H} cm (shoulder height), L₁ = ${ARM.L1} cm, L₂ = ${ARM.L2} cm, gripper L₃ = ${ARM.L3} cm. Every joint is a servo turning at about ${SERVO_SPEED}°/s.`)}
          </p>
        </div>
      </div>
      <aside className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4">
        <div className="flex gap-1.5">
          <Button size="sm" variant={mode === 'fk' ? 'primary' : 'outline'} className="text-xs flex-1" onPress={() => setMode('fk')}>
            {L('Углы суставов', 'Joint angles')}
          </Button>
          <Button
            size="sm"
            variant={mode === 'ik' ? 'primary' : 'outline'}
            className="text-xs flex-1"
            onPress={() => {
              // start the goal at where the gripper is now
              const p = fk(target);
              setGoal({ base: Math.round(target.base), r: Math.round(p.tip.r * 2) / 2, y: Math.max(1.5, Math.round(p.tip.y * 2) / 2) });
              setMode('ik');
            }}
          >
            {L('Точка (обратная задача)', 'A point (IK)')}
          </Button>
          <Button
            size="sm"
            variant={mode === 'py' ? 'primary' : 'outline'}
            className="text-xs flex-1"
            onPress={() => {
              setMode('py');
              pyRun.current.target = { ...sim.current.pose, grip: false };
              newCube(3);
            }}
          >
            🐍 Python
          </Button>
        </div>
        <p className="text-xs leading-relaxed text-ink-2">{L('Задание: перенеси красный кубик в зелёный лоток. Подведи захват к кубику сверху, сожми, подними и отпусти над лотком.', 'Task: move the red cube into the green tray. Bring the gripper down onto the cube, close, lift and let go over the tray.')}</p>
        {mode === 'py' ? (
          <div className="flex flex-col gap-2">
            <p className="text-xs leading-relaxed text-ink-2">{L('Миссия: перенеси три кубика в лоток по порядку — красный, зелёный, синий (можно ставить друг на друга). Кубики каждый раз лежат по-новому, поэтому координаты бери из cube_x() и cube_z().', 'Mission: move the three cubes into the tray in order: red, green, blue (stacking is fine). The cubes lie somewhere new every time, so take the coordinates from cube_x() and cube_z().')}</p>
            <div className="flex gap-1 text-xs">
              {(['red', 'green', 'blue'] as const).map((c, i) => (
                <span key={c} className="flex-1 text-center rounded-md py-1 border" style={{ borderColor: py.order[i] ? (py.order[i] === c ? '#12A594' : '#E5484D') : 'var(--color-line, #333)', color: py.order[i] === c ? '#12A594' : undefined }}>
                  {i + 1}. {c === 'red' ? L('красный', 'red') : c === 'green' ? L('зелёный', 'green') : L('синий', 'blue')} {py.order[i] === c ? '✓' : py.order[i] ? '✗' : ''}
                </span>
              ))}
            </div>
            <textarea
              data-no-ky
              value={code}
              spellCheck={false}
              translate="no"
              aria-label={L('Программа руки на Python', 'The arm program in Python')}
              onChange={(e) => {
                setCode(e.target.value);
                try {
                  localStorage.setItem('arm-py', e.target.value);
                } catch {
                  /* private mode */
                }
              }}
              className="h-[260px] resize-none rounded-lg border border-line bg-[#0E1016] p-3 font-mono text-[12.5px] leading-[19px] text-[#E6E9F2] outline-none whitespace-pre overflow-auto caret-[#2BC4AE]"
            />
            <div className="flex gap-2">
              <Button className="flex-1 text-sm font-medium" onPress={() => (py.run ? stopPy() : runPy())}>
                {py.run ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />} {py.run ? L('Стоп', 'Stop') : L('Запустить', 'Run')}
              </Button>
              <Button size="sm" variant="ghost" className="text-xs" onPress={() => setCode(ARM_EXAMPLE)}>
                {L('Решение', 'Solution')}
              </Button>
              <Button size="sm" variant="ghost" className="text-xs" onPress={() => setCode(ARM_STARTER)}>
                {L('Заготовка', 'Starter')}
              </Button>
            </div>
            <div data-no-ky className="h-[90px] overflow-y-auto rounded-lg border border-line bg-[#0A0C11] px-3 py-2 font-mono text-[12px] leading-[18px]">
              {py.run && <div className="text-[#4A5060]">{L(`строка ${py.line}`, `line ${py.line}`)}</div>}
              {py.out.map((l, i) => (
                <div key={i} className="text-[#C9CED6]">
                  {l}
                </div>
              ))}
              {py.err && (
                <div className="text-[#FF8F93]">
                  {py.err.line ? L(`Строка ${py.err.line}: `, `Line ${py.err.line}: `) : ''}
                  {py.err.msg}
                </div>
              )}
            </div>
            <div className="grid gap-1">
              {ARM_API.map(([sig, ru, en]) => (
                <div key={sig} className="text-xs leading-relaxed">
                  <code data-no-ky className="font-mono text-[#12A594]">{sig}</code> <span className="text-ink-2">— {lang === 'ru' ? ru : en}</span>
                </div>
              ))}
            </div>
          </div>
        ) : mode === 'fk' ? (
          <div className="flex flex-col gap-3">
            {sl(L('Основание', 'Base'), 'base', 'φ')}
            {sl(L('Плечо', 'Shoulder'), 'sh', 'θ₁')}
            {sl(L('Локоть', 'Elbow'), 'el', 'θ₂')}
            {sl(L('Кисть', 'Wrist'), 'wr', 'θ₃')}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {gl(L('Поворот φ', 'Bearing φ'), 'base', -150, 150, '°')}
            {gl(L('Вылет r', 'Reach r'), 'r', 0, 30, L('см', 'cm'))}
            {gl(L('Высота y', 'Height y'), 'y', 0, 30, L('см', 'cm'))}
            <p className="text-xs text-ink-2">{L('Ты задаёшь точку — компьютер сам считает углы суставов. Захват смотрит вниз. Жёлтая точка — цель.', 'You set the point and the computer works out the joint angles. The gripper points down. The yellow dot is the goal.')}</p>
          </div>
        )}
        <div className="flex gap-2">
          <Button className="flex-1 text-sm font-medium" isDisabled={playing} onPress={() => setTarget((p) => ({ ...p, grip: !p.grip }))}>
            <Hand className="w-4 h-4" /> {target.grip ? L('Отпустить', 'Let go') : L('Сжать захват', 'Close the gripper')}
          </Button>
          <Button variant="outline" className="text-sm" aria-label={L('Новый кубик', 'A new cube')} onPress={() => newCube()}>
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>
        <div className="border-t border-line pt-3 flex flex-col gap-2">
          <div className="text-xs font-medium text-ink-2">{L('Обучение показом: запомни позы и проиграй', 'Teach by showing: record poses and play them back')}</div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" className="text-xs flex-1" isDisabled={playing} onPress={() => setPoses((p) => [...p, { ...target }].slice(-12))}>
              <Plus className="w-3.5 h-3.5" /> {L('Запомнить позу', 'Record the pose')}
            </Button>
            <Button size="sm" className="text-xs flex-1" isDisabled={!poses.length} onPress={() => (playing ? setPlaying(false) : ((sim.current.play = -1), setPlaying(true)))}>
              {playing ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />} {playing ? L('Стоп', 'Stop') : L('Проиграть', 'Play')}
            </Button>
          </div>
          {poses.length > 0 && (
            <ol className="flex flex-col gap-1 max-h-[180px] overflow-y-auto">
              {poses.map((p, i) => (
                <li key={i} className={`flex items-center gap-2 rounded-md border px-2 py-1 font-mono text-[12px] ${playing && sim.current.play === i ? 'border-[#12A594] bg-[#12A594]/15' : 'border-line'}`}>
                  <span className="text-ink-3 w-4">{i + 1}</span>
                  <span className="flex-1 text-ink truncate">
                    {Math.round(p.base)}° {Math.round(p.sh)}° {Math.round(p.el)}° {Math.round(p.wr)}° · {p.grip ? L('сжат', 'closed') : L('открыт', 'open')}
                  </span>
                  <Button size="sm" variant="ghost" isIconOnly aria-label={L('Удалить', 'Delete')} className="w-6 min-w-6 h-6" isDisabled={playing} onPress={() => setPoses((ps) => ps.filter((_, k) => k !== i))}>
                    <Trash2 className="w-3 h-3 text-ink-3" />
                  </Button>
                </li>
              ))}
            </ol>
          )}
          <p className="text-xs text-ink-2 leading-relaxed">{L('Так программируют промышленных роботов: оператор ставит руку в нужные позы пультом, робот запоминает углы и повторяет движение тысячи раз.', 'Industrial robots are programmed this way: an operator jogs the arm into poses with a pendant, the robot stores the angles and repeats the motion thousands of times.')}</p>
        </div>
      </aside>
    </div>
  );
};

export default Arm3D;
