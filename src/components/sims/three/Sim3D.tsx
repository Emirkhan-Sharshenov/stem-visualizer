import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { PartInfo, ThreeStage } from '../../../lib/three/ThreeStage';
import type { Lang } from '../kit';
import { BUILD, setLabelScale } from './scenes';

/** the 3D view of a process simulation; it follows the clock and the sliders of its host */
const Sim3D: React.FC<{ id: string; lang: Lang; p: Record<string, number>; timeRef: React.MutableRefObject<number>; onPick?: (i: PartInfo | null) => void }> = ({ id, lang, p, timeRef, onPick }) => {
  const box = useRef<HTMLDivElement>(null);
  const live = useRef({ p, onPick });
  live.current = { p, onPick };
  useEffect(() => {
    if (!box.current || !BUILD[id]) return;
    const stage = new ThreeStage(box.current, { onPick: (i) => live.current.onPick?.(i), minDistance: 3, maxDistance: 24, fov: 40 });
    const root = new THREE.Group();
    stage.scene.add(root);
    setLabelScale(box.current.clientWidth < 480 ? 1.7 : 1);
    const built = BUILD[id]({ stage, root, lang });
    let env: THREE.Texture | null = null;
    if (built.space) {
      // only the scene's own sun may light the planets
      stage.scene.background = new THREE.Color('#05070D');
      stage.scene.fog = null;
      stage.scene.children.forEach((o) => {
        const l = o as THREE.Light;
        if (l.isLight) l.intensity = (o as THREE.HemisphereLight).isHemisphereLight ? 0.12 : 0;
      });
    } else {
      const pm = new THREE.PMREMGenerator(stage.renderer);
      env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
      pm.dispose();
      stage.scene.environment = env;
      stage.scene.environmentIntensity = 0.4;
      // the room already lights everything softly: leave the key light to draw the shapes
      stage.scene.children.forEach((o) => {
        const l = o as THREE.Light;
        if (l.isLight) l.intensity *= (o as THREE.HemisphereLight).isHemisphereLight ? 0.2 : 0.7;
      });
      stage.renderer.shadowMap.enabled = true;
      stage.renderer.shadowMap.type = THREE.PCFShadowMap;
      const key = stage.scene.children.find((o) => (o as THREE.DirectionalLight).isDirectionalLight) as THREE.DirectionalLight | undefined;
      if (key) {
        key.castShadow = true;
        key.shadow.mapSize.set(1024, 1024);
        key.shadow.bias = -0.0005;
        key.shadow.normalBias = 0.03;
        Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 });
      }
    }
    stage.camera.position.set(...built.camera);
    stage.controls.target.set(...built.target);
    // a narrow screen needs the camera further away to fit the same width
    const wide = box.current.clientWidth / Math.max(1, box.current.clientHeight);
    if (wide < 1.6) stage.camera.position.sub(stage.controls.target).multiplyScalar(Math.min(1.7, 1.6 / wide)).add(stage.controls.target);
    stage.controls.update();
    const off = stage.onUpdate(() => built.update(timeRef.current, live.current.p));
    return () => {
      off();
      env?.dispose();
      stage.dispose();
    };
  }, [id, lang, timeRef]);
  return <div ref={box} className="w-full aspect-square sm:aspect-video overflow-hidden" />;
};

export default Sim3D;
