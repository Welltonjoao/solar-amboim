import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls, useGLTF, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import type { FlavorExperienceSpec, FlavorId } from '../data/catalog';

// Preload all 15 lightweight Blender 5.3 PBR hero assets (< 870 KB total!)
useGLTF.preload('/models/espresso-vessel.glb');
useGLTF.preload('/models/coldbrew-glass.glb');
useGLTF.preload('/models/goblet-ruby.glb');
useGLTF.preload('/models/pineapple-glass.glb');
useGLTF.preload('/models/blue-layered-glass.glb');
useGLTF.preload('/models/coffee-bean.glb');
useGLTF.preload('/models/cocoa-piece.glb');
useGLTF.preload('/models/cinnamon-stick.glb');
useGLTF.preload('/models/star-anise.glb');
useGLTF.preload('/models/citrus-slice.glb');
useGLTF.preload('/models/ice-cube.glb');
useGLTF.preload('/models/botanical-leaf.glb');
useGLTF.preload('/models/lime-slice.glb');
useGLTF.preload('/models/pineapple-wedge.glb');
useGLTF.preload('/models/berry-cluster.glb');

/* --------------------------------------------------------------------------
   Custom GLSL Two-Layer Effervescent Shader for "Brisa Azul & Ouro" (Photo 3!)
   Electric turquoise-blue soda with sparkling rising micro-bubbles blending
   organically into warm golden amber infusion at the upper layer.
   -------------------------------------------------------------------------- */
const BLUE_GOLD_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalView;
  void main() {
    vUv = uv;
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const BLUE_GOLD_FRAG = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormalView;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    // Flip V for glTF coordinate convention so bottom = electric turquoise-blue & top = golden amber!
    float h = 1.0 - clamp(vUv.y, 0.0, 1.0);
    vec3 deepBlue = vec3(0.01, 0.42, 0.98);
    vec3 cyanGlow = vec3(0.04, 0.78, 0.99);
    vec3 amberGold = vec3(0.86, 0.58, 0.14);
    vec3 topMint = vec3(0.18, 0.88, 0.72);

    vec3 col = mix(deepBlue, cyanGlow, smoothstep(0.06, 0.52, h));
    col = mix(col, amberGold, smoothstep(0.54, 0.72, h));
    col = mix(col, topMint, smoothstep(0.93, 1.0, h) * 0.48);

    // Rising effervescent micro-bubbles in the electric blue lower layer
    vec2 grid = vec2(vUv.x * 48.0, h * 38.0 - uTime * 1.35);
    vec2 cell = floor(grid);
    vec2 f = fract(grid) - 0.5;
    float rnd = hash(cell);
    float bubble = smoothstep(0.17, 0.04, length(f)) * step(0.75, rnd) * (1.0 - smoothstep(0.50, 0.74, h));
    col += vec3(0.72, 0.95, 1.0) * bubble * 0.72;

    // Subtle glass-edge Fresnel luminosity
    float fres = pow(1.0 - abs(vNormalView.z), 2.2);
    col += vec3(0.24, 0.68, 0.98) * fres * 0.28;

    gl_FragColor = vec4(col, 0.93);
  }
`;

/* --------------------------------------------------------------------------
   Back-Out Elastic Easing for Synergistic Spiral Bloom!
   -------------------------------------------------------------------------- */
function easeOutBack(x: number): number {
  const c1 = 1.65;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

/* --------------------------------------------------------------------------
   Zero-Cost Baked Radial Contact Shadow
   -------------------------------------------------------------------------- */
const SoftGroundShadow: React.FC<{ isLightBg?: boolean }> = ({ isLightBg }) => {
  const shadowTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
      grad.addColorStop(0, 'rgba(10, 4, 2, 0.52)');
      grad.addColorStop(0.45, 'rgba(10, 4, 2, 0.24)');
      grad.addColorStop(1, 'rgba(10, 4, 2, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);
    }
    const t = new THREE.CanvasTexture(c);
    t.needsUpdate = true;
    return t;
  }, []);

  useEffect(() => () => shadowTex.dispose(), [shadowTex]);

  return (
    <mesh position={[0, -0.44, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[3.4, 3.4]} />
      <meshBasicMaterial
        map={shadowTex}
        transparent
        opacity={isLightBg ? 0.50 : 0.85}
        depthWrite={false}
      />
    </mesh>
  );
};

function useScrollRef() {
  const ref = useRef({ progress: 0 });
  useEffect(() => {
    const onScroll = () => {
      ref.current.progress = Math.min(1.5, window.scrollY / Math.max(window.innerHeight, 1));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return ref;
}

/* --------------------------------------------------------------------------
   SYNERGISTIC STAGGERED SPIRAL INGREDIENT ORBIT (ALL 6 FLAVORS!)
   When flavor switches:
   - Outgoing ingredients spiral gently inward toward the turning vessel;
   - Incoming ingredients bloom sequentially (65ms stagger!) from the vessel
     center along a golden swirl curve with elastic easeOutBack overshoot!
   -------------------------------------------------------------------------- */
interface OrbitSpec {
  pos: [number, number, number];
  rot: [number, number, number];
  scale: number;
  phase: number;
  obj: THREE.Object3D;
}

const SynergisticFlavorOrbits: React.FC<{
  flavorId: FlavorId;
  direction: 1 | -1;
  reducedMotion: boolean;
  scrollRef: React.MutableRefObject<{ progress: number }>;
}> = ({ flavorId, direction, reducedMotion, scrollRef }) => {
  const bean = useGLTF('/models/coffee-bean.glb');
  const cocoa = useGLTF('/models/cocoa-piece.glb');
  const cinnamon = useGLTF('/models/cinnamon-stick.glb');
  const anise = useGLTF('/models/star-anise.glb');
  const citrus = useGLTF('/models/citrus-slice.glb');
  const ice = useGLTF('/models/ice-cube.glb');
  const leaf = useGLTF('/models/botanical-leaf.glb');
  const lime = useGLTF('/models/lime-slice.glb');
  const pineWedge = useGLTF('/models/pineapple-wedge.glb');
  const berry = useGLTF('/models/berry-cluster.glb');

  const switchStartRef = useRef<number>(0);
  useEffect(() => {
    switchStartRef.current = reducedMotion ? performance.now() - 4000 : performance.now();
  }, [flavorId, reducedMotion]);

  const makeIceClone = (tintHex: string) => {
    const clone = ice.scene.clone(true);
    const mat = new THREE.MeshStandardMaterial({
      color: tintHex,
      emissive: tintHex,
      emissiveIntensity: 0.14,
      roughness: 0.06,
      metalness: 0.12,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    });
    clone.traverse((ch) => {
      if ((ch as THREE.Mesh).isMesh) (ch as THREE.Mesh).material = mat;
    });
    return clone;
  };

  const orbitsByFlavor = useMemo<Record<FlavorId, OrbitSpec[]>>(() => {
    const pack = (
      specs: Array<{ pos: [number, number, number]; rot: [number, number, number]; scale: number; obj: THREE.Object3D }>
    ): OrbitSpec[] => specs.map((s, idx) => ({ ...s, phase: idx * 1.13 }));

    return {
      cacau: pack([
        { pos: [-1.92, 0.86, 0.12], rot: [0.6, 0.4, 0.2], scale: 0.20, obj: bean.scene.clone(true) },
        { pos: [1.94, 0.90, -0.14], rot: [1.1, 0.8, 0.4], scale: 0.19, obj: bean.scene.clone(true) },
        { pos: [-1.84, 0.40, -0.18], rot: [0.45, 0.6, 0.3], scale: 0.38, obj: cocoa.scene.clone(true) },
        { pos: [1.88, 0.46, 0.06], rot: [-0.4, 0.9, -0.35], scale: 0.40, obj: cocoa.scene.clone(true) },
        { pos: [-1.62, 0.08, 0.28], rot: [0.3, 1.5, 0.8], scale: 0.17, obj: bean.scene.clone(true) },
        { pos: [1.56, 0.06, -0.14], rot: [-0.35, 1.2, 0.25], scale: 0.32, obj: cocoa.scene.clone(true) },
        { pos: [-1.22, 1.22, 0.12], rot: [0.65, -0.5, 0.45], scale: 0.28, obj: cocoa.scene.clone(true) },
        { pos: [1.22, 1.24, -0.36], rot: [2.0, 0.6, 0.9], scale: 0.17, obj: bean.scene.clone(true) },
      ]),
      seda: pack([
        { pos: [-1.90, 0.74, 0.06], rot: [0.35, 0.4, 0.65], scale: 0.40, obj: cinnamon.scene.clone(true) },
        { pos: [1.92, 0.66, -0.08], rot: [-0.25, 0.8, -0.55], scale: 0.42, obj: cinnamon.scene.clone(true) },
        { pos: [-1.68, 0.16, 0.26], rot: [0.75, 0.2, 0.4], scale: 0.40, obj: anise.scene.clone(true) },
        { pos: [1.62, 1.14, 0.12], rot: [0.85, -0.35, 0.7], scale: 0.38, obj: anise.scene.clone(true) },
        { pos: [-1.32, 1.22, -0.32], rot: [-0.4, 1.1, 0.45], scale: 0.32, obj: cinnamon.scene.clone(true) },
        { pos: [1.96, 0.20, -0.26], rot: [0.9, 0.4, 0.2], scale: 0.36, obj: anise.scene.clone(true) },
        { pos: [1.46, 0.04, 0.22], rot: [0.55, 0.2, 0.88], scale: 0.32, obj: cinnamon.scene.clone(true) },
      ]),
      tangerina: pack([
        { pos: [-1.85, 0.74, 0.08], rot: [0.35, 0.45, -0.18], scale: 0.56, obj: citrus.scene.clone(true) },
        { pos: [1.84, 0.80, 0.04], rot: [0.42, -0.45, 0.22], scale: 0.52, obj: citrus.scene.clone(true) },
        { pos: [-1.96, 0.24, -0.18], rot: [0.35, 0.5, 0.32], scale: 0.48, obj: leaf.scene.clone(true) },
        { pos: [1.96, 0.28, -0.16], rot: [-0.32, -0.6, -0.35], scale: 0.46, obj: leaf.scene.clone(true) },
        { pos: [-1.46, 0.18, 0.24], rot: [0.5, 0.7, 0.3], scale: 0.32, obj: makeIceClone('#E8FAFF') },
        { pos: [1.52, 0.18, 0.24], rot: [0.55, -0.25, 0.35], scale: 0.40, obj: citrus.scene.clone(true) },
        { pos: [-1.20, 1.26, -0.22], rot: [0.8, 0.2, 0.6], scale: 0.30, obj: makeIceClone('#E8FAFF') },
        { pos: [1.22, 1.26, -0.26], rot: [0.3, 0.9, 0.2], scale: 0.28, obj: makeIceClone('#E8FAFF') },
      ]),
      rubi: pack([
        { pos: [-1.88, 0.78, 0.08], rot: [0.45, 0.4, -0.2], scale: 0.54, obj: lime.scene.clone(true) },
        { pos: [1.86, 0.82, 0.06], rot: [0.5, -0.5, 0.25], scale: 0.82, obj: berry.scene.clone(true) },
        { pos: [-1.62, 0.18, 0.22], rot: [0.3, 0.8, -0.4], scale: 0.76, obj: berry.scene.clone(true) },
        { pos: [1.74, 0.24, 0.16], rot: [0.42, -0.35, 0.2], scale: 0.46, obj: lime.scene.clone(true) },
        { pos: [-1.24, 1.24, -0.22], rot: [0.6, 0.3, 0.5], scale: 0.30, obj: makeIceClone('#FFEBF2') },
        { pos: [1.24, 1.26, -0.26], rot: [0.2, 0.8, 0.4], scale: 0.70, obj: berry.scene.clone(true) },
        { pos: [1.96, 0.52, -0.24], rot: [-0.3, -0.6, -0.3], scale: 0.42, obj: leaf.scene.clone(true) },
      ]),
      ananas: pack([
        { pos: [-1.88, 0.78, 0.10], rot: [0.35, 0.5, 0.25], scale: 0.52, obj: pineWedge.scene.clone(true) },
        { pos: [1.86, 0.82, 0.06], rot: [-0.3, -0.5, -0.35], scale: 0.48, obj: pineWedge.scene.clone(true) },
        { pos: [-1.92, 0.22, -0.14], rot: [0.4, 0.6, 0.4], scale: 0.46, obj: leaf.scene.clone(true) },
        { pos: [1.92, 0.26, -0.16], rot: [-0.35, -0.5, -0.4], scale: 0.44, obj: leaf.scene.clone(true) },
        { pos: [1.46, 0.18, 0.24], rot: [0.5, -0.4, 0.6], scale: 0.44, obj: pineWedge.scene.clone(true) },
        { pos: [-1.26, 1.24, -0.22], rot: [0.6, 0.4, 0.2], scale: 0.30, obj: makeIceClone('#FFF9E6') },
        { pos: [1.22, 1.24, -0.26], rot: [0.3, 0.7, 0.4], scale: 0.28, obj: makeIceClone('#FFF9E6') },
      ]),
      azul: pack([
        { pos: [-1.84, 0.80, 0.08], rot: [0.4, 0.6, 0.3], scale: 0.34, obj: makeIceClone('#DCF4FF') },
        { pos: [1.84, 0.82, 0.06], rot: [0.35, -0.45, 0.25], scale: 0.50, obj: lime.scene.clone(true) },
        { pos: [-1.62, 0.22, 0.22], rot: [0.45, 0.4, -0.2], scale: 0.44, obj: lime.scene.clone(true) },
        { pos: [1.66, 0.22, 0.20], rot: [0.7, 0.3, 0.5], scale: 0.32, obj: makeIceClone('#DCF4FF') },
        { pos: [-1.22, 1.26, -0.22], rot: [0.5, 0.8, 0.2], scale: 0.30, obj: makeIceClone('#DCF4FF') },
        { pos: [1.24, 1.26, -0.26], rot: [-0.3, -0.6, -0.35], scale: 0.42, obj: leaf.scene.clone(true) },
        { pos: [-1.96, 0.46, -0.24], rot: [0.35, 0.5, 0.3], scale: 0.40, obj: leaf.scene.clone(true) },
      ]),
    };
  }, [
    bean.scene, cocoa.scene, cinnamon.scene, anise.scene,
    citrus.scene, ice.scene, leaf.scene, lime.scene,
    pineWedge.scene, berry.scene,
  ]);

  const groupRefs = useRef<Record<FlavorId, THREE.Group | null>>({
    cacau: null, seda: null, tangerina: null, rubi: null, ananas: null, azul: null,
  });

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 0.5 : state.clock.elapsedTime;
    const sp = reducedMotion ? 0 : scrollRef.current.progress;
    const px = reducedMotion ? 0 : state.pointer.x * 0.22;
    const py = reducedMotion ? 0 : state.pointer.y * 0.14;

    const elapsedSinceSwitch = reducedMotion
      ? 4.0
      : Math.max(0, (performance.now() - switchStartRef.current) / 1000);

    (Object.keys(orbitsByFlavor) as FlavorId[]).forEach((fid) => {
      const grp = groupRefs.current[fid];
      if (!grp) return;
      const isActive = fid === flavorId;
      const specs = orbitsByFlavor[fid];

      if (isActive) {
        grp.visible = true;
        grp.position.x = THREE.MathUtils.lerp(grp.position.x, px, Math.min(1, dt * 4.5));
        grp.position.y = THREE.MathUtils.lerp(grp.position.y, py - sp * 0.52, Math.min(1, dt * 4.5));
        grp.rotation.y = (reducedMotion ? 0 : Math.sin(t * 0.45) * 0.22) + sp * 1.05;

        // Synergistic staggered spiral bloom synced to wall-clock time (identical fluidity on 30Hz mobile & 120Hz desktop!)
        grp.children.forEach((child, idx) => {
          const spec = specs[idx];
          if (!spec) return;
          const localElapsed = Math.max(0, elapsedSinceSwitch - 0.05 - idx * 0.055);
          const p = reducedMotion ? 1 : Math.min(1, localElapsed / 0.50);
          const e = p >= 1 ? 1 : easeOutBack(p);
          const swirlAngle = (1 - Math.min(1, p)) * direction * 1.45;

          const cosA = Math.cos(swirlAngle);
          const sinA = Math.sin(swirlAngle);
          const tx = spec.pos[0] * cosA - spec.pos[2] * sinA;
          const tz = spec.pos[0] * sinA + spec.pos[2] * cosA;
          const floatY = reducedMotion ? 0 : Math.sin(t * 1.2 + spec.phase) * 0.055;

          child.position.set(
            tx * Math.max(0.05, e),
            THREE.MathUtils.lerp(0.25, spec.pos[1] + floatY, Math.max(0, e)),
            tz * Math.max(0.05, e)
          );
          child.scale.setScalar(Math.max(0.001, spec.scale * Math.max(0, e)));
          child.rotation.set(
            spec.rot[0] + (reducedMotion ? 0 : t * (0.24 + (idx % 3) * 0.08)),
            spec.rot[1] + swirlAngle * 1.6,
            spec.rot[2] + (reducedMotion ? 0 : t * (0.18 + (idx % 2) * 0.09))
          );
        });
      } else {
        // Outgoing ingredients contract cleanly & vanish within 260ms so zero ghost fragments ever remain
        if (elapsedSinceSwitch > 0.26) {
          grp.visible = false;
          grp.children.forEach((child) => {
            child.scale.setScalar(0.001);
          });
        } else {
          const shrink = Math.max(0.001, 1 - elapsedSinceSwitch / 0.26);
          grp.children.forEach((child, idx) => {
            const spec = specs[idx];
            if (!spec) return;
            child.scale.setScalar(Math.max(0.001, spec.scale * shrink));
            child.position.set(
              spec.pos[0] * shrink,
              THREE.MathUtils.lerp(0.25, spec.pos[1], shrink),
              spec.pos[2] * shrink
            );
          });
        }
      }
    });
  });

  return (
    <>
      {(Object.keys(orbitsByFlavor) as FlavorId[]).map((fid) => (
        <group
          key={fid}
          ref={(el) => { groupRefs.current[fid] = el; }}
          visible={fid === flavorId}
        >
          {orbitsByFlavor[fid].map((item, i) => (
            <primitive key={`${fid}-${i}`} object={item.obj} scale={0.001} />
          ))}
        </group>
      ))}
    </>
  );
};

/* --------------------------------------------------------------------------
   Centered 6-Vessel Sculptural Rig (360° Synergistic Spin-Reveal!)
   -------------------------------------------------------------------------- */
const CenteredVesselRig: React.FC<{
  flavor: FlavorExperienceSpec;
  direction: 1 | -1;
  reducedMotion: boolean;
  scrollRef: React.MutableRefObject<{ progress: number }>;
  onReady?: () => void;
}> = ({ flavor, direction, reducedMotion, scrollRef, onReady }) => {
  const { scene: espressoScene } = useGLTF('/models/espresso-vessel.glb');
  const { scene: coldScene } = useGLTF('/models/coldbrew-glass.glb');
  const { scene: rubyScene } = useGLTF('/models/goblet-ruby.glb');
  const { scene: pineScene } = useGLTF('/models/pineapple-glass.glb');
  const { scene: blueScene } = useGLTF('/models/blue-layered-glass.glb');
  const cremaTex = useTexture('/textures/crema-espresso.png');
  const latteTex = useTexture('/textures/latte-rosetta.png');

  const espressoClone = useMemo(() => espressoScene.clone(true), [espressoScene]);
  const coldClone = useMemo(() => coldScene.clone(true), [coldScene]);
  const rubyClone = useMemo(() => rubyScene.clone(true), [rubyScene]);
  const pineClone = useMemo(() => pineScene.clone(true), [pineScene]);
  const blueClone = useMemo(() => blueScene.clone(true), [blueScene]);

  const rigRef = useRef<THREE.Group>(null);
  const vesselRefs = useRef<Record<string, THREE.Group | null>>({});
  const spinDelta = useRef(0);
  const readyFired = useRef(false);

  const blueShaderMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: BLUE_GOLD_VERT,
        fragmentShader: BLUE_GOLD_FRAG,
        uniforms: { uTime: { value: 0 } },
        transparent: true,
      }),
    []
  );

  useEffect(() => () => blueShaderMat.dispose(), [blueShaderMat]);

  useEffect(() => {
    cremaTex.colorSpace = THREE.SRGBColorSpace;
    latteTex.colorSpace = THREE.SRGBColorSpace;
    cremaTex.flipY = false;
    latteTex.flipY = false;
  }, [cremaTex, latteTex]);

  useEffect(() => {
    spinDelta.current = reducedMotion ? 0 : direction * Math.PI * 2;
  }, [flavor.id, direction, reducedMotion]);

  // Configure Espresso / Flat White glaze live
  useEffect(() => {
    const isPorcelain = flavor.id === 'seda';
    const ceramicColor = new THREE.Color(isPorcelain ? '#F2EAE0' : '#19100C');
    const activeTex = isPorcelain ? latteTex : cremaTex;

    espressoClone.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh) return;
      const mesh = child as THREE.Mesh;
      const n = mesh.name.toLowerCase();
      if (n.includes('cup') || n.includes('saucer_ceramic') || n.includes('handle')) {
        mesh.material = new THREE.MeshStandardMaterial({
          color: ceramicColor,
          roughness: isPorcelain ? 0.26 : 0.36,
          metalness: 0.02,
          envMapIntensity: isPorcelain ? 0.95 : 0.65,
        });
      } else if (n.includes('brass') || n.includes('spoon')) {
        mesh.material = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#E3AD5E'),
          metalness: 0.94,
          roughness: 0.20,
          envMapIntensity: 1.45,
        });
      } else if (n.includes('crema') || n.includes('liquid')) {
        mesh.material = new THREE.MeshStandardMaterial({
          map: activeTex,
          roughness: 0.52,
          metalness: 0.0,
          envMapIntensity: 0.32,
        });
      }
    });
  }, [espressoClone, flavor.id, cremaTex, latteTex]);

  // Helper for optical crystal glass shell across cold drinks
  const applyGlassMaterials = (root: THREE.Object3D, liquidHex: string, emissiveHex: string, useBlueShader = false) => {
    root.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh) return;
      const mesh = child as THREE.Mesh;
      const n = mesh.name.toLowerCase();
      if (n.includes('glass') || n.includes('goblet')) {
        mesh.material = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#FFFDF9'),
          transparent: true,
          opacity: 0.23,
          roughness: 0.04,
          metalness: 0.16,
          envMapIntensity: 2.2,
          depthWrite: false,
        });
        mesh.renderOrder = 3;
      } else if (n.includes('liquid')) {
        mesh.material = useBlueShader
          ? blueShaderMat
          : new THREE.MeshStandardMaterial({
              color: new THREE.Color(liquidHex),
              emissive: new THREE.Color(emissiveHex),
              emissiveIntensity: 0.44,
              roughness: 0.10,
              metalness: 0.05,
              envMapIntensity: 1.35,
            });
        mesh.renderOrder = 1;
      } else if (n.includes('ice')) {
        mesh.material = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#F0FAFF'),
          transparent: true,
          opacity: 0.34,
          roughness: 0.08,
          metalness: 0.12,
          envMapIntensity: 1.9,
          depthWrite: false,
        });
        mesh.renderOrder = 2;
      } else if (n.includes('brass')) {
        mesh.material = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#E3AD5E'),
          metalness: 0.94,
          roughness: 0.20,
          envMapIntensity: 1.45,
        });
      }
    });
  };

  useEffect(() => {
    applyGlassMaterials(coldClone, '#6E2808', '#7C2D07');
    applyGlassMaterials(rubyClone, '#D60F3E', '#9C062A');
    applyGlassMaterials(pineClone, '#F7B500', '#B87800');
    applyGlassMaterials(blueClone, '#0099FF', '#0055AA', true);
  }, [coldClone, rubyClone, pineClone, blueClone, blueShaderMat]);

  useFrame((state, delta) => {
    // Fire scene-ready signal on very first rendered WebGL frame so preloader lifts cleanly!
    if (!readyFired.current && onReady) {
      readyFired.current = true;
      onReady();
    }

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const sp = reducedMotion ? 0 : scrollRef.current.progress;
    blueShaderMat.uniforms.uTime.value = reducedMotion ? 1.0 : t;

    if (rigRef.current) {
      const step = spinDelta.current * Math.min(1, dt * 6.8);
      spinDelta.current -= step;
      rigRef.current.rotation.y += step + (reducedMotion ? 0 : dt * 0.18);

      const bob = reducedMotion ? 0 : Math.sin(t * 1.4) * 0.032;
      const lift = Math.sin(Math.min(1, Math.abs(spinDelta.current) / (Math.PI * 2)) * Math.PI) * 0.16;
      rigRef.current.position.y = bob + lift - sp * 0.16;
      rigRef.current.rotation.x = THREE.MathUtils.lerp(
        rigRef.current.rotation.x,
        reducedMotion ? 0 : state.pointer.y * -0.06 + sp * 0.20,
        Math.min(1, dt * 5)
      );
    }

    const targets: Record<string, number> = {
      espresso: flavor.modelType === 'espresso' ? 1.08 : 0.001,
      coldbrew: flavor.modelType === 'coldbrew' ? 0.94 : 0.001,
      'goblet-ruby': flavor.modelType === 'goblet-ruby' ? 0.88 : 0.001,
      pineapple: flavor.modelType === 'pineapple' ? 0.92 : 0.001,
      'blue-layered': flavor.modelType === 'blue-layered' ? 0.86 : 0.001,
    };

    Object.entries(targets).forEach(([key, targetS]) => {
      const g = vesselRefs.current[key];
      if (!g) return;
      const rate = targetS < 0.01 ? 22.0 : 11.5;
      const s = THREE.MathUtils.lerp(g.scale.x, targetS, Math.min(1, dt * rate));
      if (targetS < 0.01 && s < 0.12) {
        g.scale.setScalar(0.001);
        g.visible = false;
      } else {
        g.scale.setScalar(s);
        g.visible = s > 0.04;
      }
    });
  });

  return (
    <group ref={rigRef}>
      <group ref={(el) => { vesselRefs.current.espresso = el; }} position={[0, -0.24, 0]} rotation={[0, -0.45, 0]}>
        <primitive object={espressoClone} />
      </group>
      <group ref={(el) => { vesselRefs.current.coldbrew = el; }} position={[0, -0.42, 0]} rotation={[0, 0.35, 0]} scale={0.001} visible={false}>
        <primitive object={coldClone} />
      </group>
      <group ref={(el) => { vesselRefs.current['goblet-ruby'] = el; }} position={[0, -0.44, 0]} rotation={[0, 0.15, 0]} scale={0.001} visible={false}>
        <primitive object={rubyClone} />
      </group>
      <group ref={(el) => { vesselRefs.current.pineapple = el; }} position={[0, -0.42, 0]} rotation={[0, 0.20, 0]} scale={0.001} visible={false}>
        <primitive object={pineClone} />
      </group>
      <group ref={(el) => { vesselRefs.current['blue-layered'] = el; }} position={[0, -0.44, 0]} rotation={[0, 0.25, 0]} scale={0.001} visible={false}>
        <primitive object={blueClone} />
      </group>
    </group>
  );
};

/* Responsive Golden-Ratio Camera Framing (Desktop + Mobile 390x664!) */
const ResponsiveCameraRig: React.FC = () => {
  const { camera, size } = useThree();
  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1);
    if (aspect < 0.85) {
      camera.position.set(0, 2.25, 7.6);
      camera.lookAt(0, -0.45, 0);
    } else if (aspect < 1.25) {
      camera.position.set(0, 2.05, 6.2);
      camera.lookAt(0, -0.15, 0);
    } else {
      camera.position.set(0, 1.92, 5.45);
      camera.lookAt(0, 0.02, 0);
    }
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);
  return null;
};

const StudioStage: React.FC<{
  flavor: FlavorExperienceSpec;
  direction: 1 | -1;
  reducedMotion: boolean;
  onReady?: () => void;
}> = ({ flavor, direction, reducedMotion, onReady }) => {
  const scrollRef = useScrollRef();
  const rimRef = useRef<THREE.DirectionalLight>(null);
  const keyRef = useRef<THREE.DirectionalLight>(null);

  const rimTarget = useMemo(() => new THREE.Color(flavor.rimLightHex), [flavor.rimLightHex]);
  const keyTarget = useMemo(() => new THREE.Color(flavor.keyLightHex), [flavor.keyLightHex]);

  useFrame((_, delta) => {
    const k = Math.min(1, delta * 4.5);
    if (rimRef.current) rimRef.current.color.lerp(rimTarget, k);
    if (keyRef.current) keyRef.current.color.lerp(keyTarget, k);
  });

  return (
    <>
      <ResponsiveCameraRig />
      <ambientLight intensity={flavor.ambientIntensity} color="#fff4e6" />
      <directionalLight ref={keyRef} position={[4.5, 6.2, 4.8]} intensity={1.85} color="#ffe8cc" />
      <directionalLight ref={rimRef} position={[-5.0, 3.4, -3.5]} intensity={2.15} color="#e8a456" />
      <directionalLight position={[0, 2.0, -4.0]} intensity={0.95} color="#ffd8a8" />

      <Environment resolution={64} frames={1}>
        <group rotation={[-Math.PI / 3, 0, 0]}>
          <Lightformer form="rect" intensity={2.4} color="#fff2de" position={[3, 4, 2]} scale={[5, 2.2, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={2.0} color="#e8a456" position={[-4, 2, -3]} scale={[4, 3.5, 1]} target={[0, 0, 0]} />
        </group>
      </Environment>

      <CenteredVesselRig
        flavor={flavor}
        direction={direction}
        reducedMotion={reducedMotion}
        scrollRef={scrollRef}
        onReady={onReady}
      />

      <SynergisticFlavorOrbits
        flavorId={flavor.id}
        direction={direction}
        reducedMotion={reducedMotion}
        scrollRef={scrollRef}
      />

      <SoftGroundShadow isLightBg={flavor.isLightBg} />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.07}
        minPolarAngle={Math.PI / 4.2}
        maxPolarAngle={Math.PI / 2.08}
      />
    </>
  );
};

interface Hero3DSceneProps {
  flavor: FlavorExperienceSpec;
  direction: 1 | -1;
  reducedMotion: boolean;
  onSceneReady?: () => void;
}

export const Hero3DScene: React.FC<Hero3DSceneProps> = ({
  flavor,
  direction,
  reducedMotion,
  onSceneReady,
}) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={hostRef}
      className="sa-hero-canvas-full"
      role="img"
      aria-label={`Peça 3D central de ${flavor.name} rodeada pelos seus ingredientes. Arraste para rodar.`}
    >
      <Canvas
        frameloop={inView ? 'always' : 'never'}
        dpr={[1, 1.25]}
        camera={{ position: [0, 1.92, 5.45], fov: 30, near: 0.1, far: 30 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.02,
          preserveDrawingBuffer: false,
        }}
      >
        <Suspense fallback={null}>
          <StudioStage
            flavor={flavor}
            direction={direction}
            reducedMotion={reducedMotion}
            onReady={onSceneReady}
          />
        </Suspense>
      </Canvas>
    </div>
  );
};
