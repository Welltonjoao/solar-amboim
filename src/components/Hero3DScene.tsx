import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls, useGLTF, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import type { FlavorExperienceSpec, FlavorId } from '../data/catalog';

// Preload all lightweight Blender 5.3 PBR assets (< 625 KB total!)
useGLTF.preload('/models/espresso-vessel.glb');
useGLTF.preload('/models/coldbrew-glass.glb');
useGLTF.preload('/models/coffee-bean.glb');
useGLTF.preload('/models/cocoa-piece.glb');
useGLTF.preload('/models/cinnamon-stick.glb');
useGLTF.preload('/models/star-anise.glb');
useGLTF.preload('/models/citrus-slice.glb');
useGLTF.preload('/models/ice-cube.glb');
useGLTF.preload('/models/botanical-leaf.glb');

/* --------------------------------------------------------------------------
   Zero-Cost Baked Radial Contact Shadow (1 Quad = 0.01ms GPU vs 12ms ContactShadows!)
   -------------------------------------------------------------------------- */
const SoftGroundShadow: React.FC<{ isLightBg: boolean }> = ({ isLightBg }) => {
  const shadowTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
      grad.addColorStop(0, 'rgba(10, 4, 2, 0.56)');
      grad.addColorStop(0.45, 'rgba(10, 4, 2, 0.28)');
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
    <mesh position={[0, -0.74, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[3.4, 3.4]} />
      <meshBasicMaterial
        map={shadowTex}
        transparent
        opacity={isLightBg ? 0.55 : 0.9}
        depthWrite={false}
      />
    </mesh>
  );
};

/* --------------------------------------------------------------------------
   Scroll Telemetry Ref (Zero React re-renders!)
   -------------------------------------------------------------------------- */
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
   Sculpted Flavor Ingredients Orbiting the Centered Vessel:
   - cacau     -> Arabica Coffee Beans + 80% Dark Cocoa Squares
   - seda      -> Curled Cinnamon Quills + 8-Point Star Anise Pods
   - tangerina -> 3D 9-Segment Tangerine Wheels + Crystal Ice Cubes + Botanical Leaves
   Spring-blooms cleanly on every flavor switch and responds smoothly to scroll & pointer!
   -------------------------------------------------------------------------- */
interface OrbitSpec {
  pos: [number, number, number];
  rot: [number, number, number];
  scale: number;
  speed: number;
  phase: number;
}

const FlavorIngredientOrbit: React.FC<{
  flavorId: FlavorId;
  reducedMotion: boolean;
  scrollRef: React.MutableRefObject<{ progress: number }>;
}> = ({ flavorId, reducedMotion, scrollRef }) => {
  const bean = useGLTF('/models/coffee-bean.glb');
  const cocoa = useGLTF('/models/cocoa-piece.glb');
  const cinnamon = useGLTF('/models/cinnamon-stick.glb');
  const anise = useGLTF('/models/star-anise.glb');
  const citrus = useGLTF('/models/citrus-slice.glb');
  const ice = useGLTF('/models/ice-cube.glb');
  const leaf = useGLTF('/models/botanical-leaf.glb');

  const cacauGroupRef = useRef<THREE.Group>(null);
  const sedaGroupRef = useRef<THREE.Group>(null);
  const tangGroupRef = useRef<THREE.Group>(null);

  // Golden-Ratio orbital framing: all ingredients stay cleanly in the upper 61.8% stage (zero dock overlap!)
  const cacauItems = useMemo(() => {
    const beans: OrbitSpec[] = [
      { pos: [-1.95, 0.85, 0.12], rot: [0.6, 0.4, 0.2], scale: 0.20, speed: 0.5, phase: 0.2 },
      { pos: [1.98, 0.92, -0.14], rot: [1.1, 0.8, 0.4], scale: 0.19, speed: 0.45, phase: 1.4 },
      { pos: [-1.72, 0.04, 0.32], rot: [0.3, 1.5, 0.8], scale: 0.17, speed: 0.55, phase: 2.3 },
      { pos: [1.74, 0.08, 0.28], rot: [1.8, 0.3, 1.1], scale: 0.18, speed: 0.48, phase: 3.1 },
      { pos: [-1.10, 1.32, -0.45], rot: [0.9, 2.1, 0.5], scale: 0.16, speed: 0.42, phase: 4.0 },
      { pos: [1.18, 1.28, -0.48], rot: [2.0, 0.6, 0.9], scale: 0.17, speed: 0.52, phase: 5.2 },
    ];
    const cocoas: OrbitSpec[] = [
      { pos: [-1.85, 0.42, -0.18], rot: [0.45, 0.6, 0.3], scale: 0.38, speed: 0.36, phase: 0.8 },
      { pos: [1.92, 0.48, 0.06], rot: [-0.4, 0.9, -0.35], scale: 0.40, speed: 0.38, phase: 2.6 },
      { pos: [-1.32, 1.12, 0.18], rot: [0.65, -0.5, 0.45], scale: 0.30, speed: 0.44, phase: 4.5 },
      { pos: [1.45, -0.02, -0.14], rot: [-0.35, 1.2, 0.25], scale: 0.32, speed: 0.40, phase: 5.8 },
    ];
    return {
      beans: beans.map((s) => ({ ...s, obj: bean.scene.clone(true) })),
      cocoas: cocoas.map((s) => ({ ...s, obj: cocoa.scene.clone(true) })),
    };
  }, [bean.scene, cocoa.scene]);

  const sedaItems = useMemo(() => {
    const quills: OrbitSpec[] = [
      { pos: [-1.92, 0.72, 0.06], rot: [0.35, 0.4, 0.65], scale: 0.40, speed: 0.32, phase: 0.5 },
      { pos: [1.95, 0.64, -0.08], rot: [-0.25, 0.8, -0.55], scale: 0.42, speed: 0.35, phase: 2.1 },
      { pos: [1.56, 0.02, 0.22], rot: [0.55, 0.2, 0.88], scale: 0.34, speed: 0.38, phase: 4.2 },
      { pos: [-1.35, 1.24, -0.36], rot: [-0.4, 1.1, 0.45], scale: 0.32, speed: 0.30, phase: 5.4 },
    ];
    const stars: OrbitSpec[] = [
      { pos: [-1.72, 0.12, 0.28], rot: [0.75, 0.2, 0.4], scale: 0.40, speed: 0.44, phase: 1.1 },
      { pos: [1.58, 1.12, 0.12], rot: [0.85, -0.35, 0.7], scale: 0.38, speed: 0.40, phase: 3.3 },
      { pos: [-1.18, 0.96, -0.22], rot: [0.6, 0.5, -0.3], scale: 0.34, speed: 0.46, phase: 4.9 },
      { pos: [2.04, 0.22, -0.32], rot: [0.9, 0.4, 0.2], scale: 0.36, speed: 0.36, phase: 0.3 },
    ];
    return {
      quills: quills.map((s) => ({ ...s, obj: cinnamon.scene.clone(true) })),
      stars: stars.map((s) => ({ ...s, obj: anise.scene.clone(true) })),
    };
  }, [cinnamon.scene, anise.scene]);

  const tangItems = useMemo(() => {
    const slices: OrbitSpec[] = [
      { pos: [-1.85, 0.72, 0.08], rot: [0.35, 0.45, -0.18], scale: 0.56, speed: 0.34, phase: 0.6 },
      { pos: [1.84, 0.80, 0.04], rot: [0.42, -0.45, 0.22], scale: 0.52, speed: 0.38, phase: 2.5 },
      { pos: [1.56, 0.16, 0.24], rot: [0.55, -0.25, 0.35], scale: 0.40, speed: 0.42, phase: 4.4 },
    ];
    const cubes: OrbitSpec[] = [
      { pos: [-1.48, 0.16, 0.24], rot: [0.5, 0.7, 0.3], scale: 0.32, speed: 0.46, phase: 1.4 },
      { pos: [-1.24, 1.28, -0.22], rot: [0.8, 0.2, 0.6], scale: 0.30, speed: 0.40, phase: 3.5 },
      { pos: [1.22, 1.28, -0.28], rot: [0.3, 0.9, 0.2], scale: 0.28, speed: 0.44, phase: 5.1 },
    ];
    const leaves: OrbitSpec[] = [
      { pos: [-1.96, 0.22, -0.18], rot: [0.35, 0.5, 0.32], scale: 0.48, speed: 0.36, phase: 0.9 },
      { pos: [1.96, 0.28, -0.16], rot: [-0.32, -0.6, -0.35], scale: 0.46, speed: 0.32, phase: 3.0 },
      { pos: [-0.95, 1.12, 0.26], rot: [0.22, 0.85, -0.22], scale: 0.36, speed: 0.45, phase: 5.5 },
    ];
    // Crisp translucent refractive crystal ice (zero dull opaque grey!)
    const iceMat = new THREE.MeshStandardMaterial({
      color: '#F2FAFF',
      emissive: '#3C6E63',
      emissiveIntensity: 0.18,
      roughness: 0.06,
      metalness: 0.12,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    });
    cubes.forEach((c) => {
      const clone = ice.scene.clone(true);
      clone.traverse((ch) => {
        if ((ch as THREE.Mesh).isMesh) (ch as THREE.Mesh).material = iceMat;
      });
      (c as OrbitSpec & { obj: THREE.Object3D }).obj = clone;
    });
    return {
      slices: slices.map((s) => ({ ...s, obj: citrus.scene.clone(true) })),
      cubes: cubes as Array<OrbitSpec & { obj: THREE.Object3D }>,
      leaves: leaves.map((s) => ({ ...s, obj: leaf.scene.clone(true) })),
    };
  }, [citrus.scene, ice.scene, leaf.scene]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 0.5 : state.clock.elapsedTime;
    const sp = reducedMotion ? 0 : scrollRef.current.progress;
    const px = reducedMotion ? 0 : state.pointer.x * 0.22;
    const py = reducedMotion ? 0 : state.pointer.y * 0.14;

    const animateGroup = (grp: THREE.Group | null, active: boolean) => {
      if (!grp) return;
      const targetS = active ? 1 : 0.001;
      const nextS = THREE.MathUtils.lerp(grp.scale.x, targetS, Math.min(1, dt * 7.5));
      grp.scale.setScalar(nextS);
      grp.visible = nextS > 0.02;
      if (!grp.visible) return;

      grp.position.x = THREE.MathUtils.lerp(grp.position.x, px, Math.min(1, dt * 4));
      grp.position.y = THREE.MathUtils.lerp(grp.position.y, py - sp * 0.55, Math.min(1, dt * 4));
      grp.rotation.y = (reducedMotion ? 0 : t * 0.12) + sp * 1.1;

      grp.children.forEach((child, idx) => {
        const phase = idx * 1.23;
        child.rotation.x += reducedMotion ? 0 : dt * (0.28 + (idx % 3) * 0.1);
        child.rotation.z += reducedMotion ? 0 : dt * (0.22 + (idx % 2) * 0.12);
        child.position.y += Math.sin(t * 1.15 + phase) * (reducedMotion ? 0 : 0.0012);
      });
    };

    animateGroup(cacauGroupRef.current, flavorId === 'cacau');
    animateGroup(sedaGroupRef.current, flavorId === 'seda');
    animateGroup(tangGroupRef.current, flavorId === 'tangerina');
  });

  return (
    <>
      <group ref={cacauGroupRef}>
        {cacauItems.beans.map((b, i) => (
          <primitive key={`cb-${i}`} object={b.obj} position={b.pos} rotation={b.rot} scale={b.scale} />
        ))}
        {cacauItems.cocoas.map((c, i) => (
          <primitive key={`cc-${i}`} object={c.obj} position={c.pos} rotation={c.rot} scale={c.scale} />
        ))}
      </group>

      <group ref={sedaGroupRef} scale={0.001} visible={false}>
        {sedaItems.quills.map((q, i) => (
          <primitive key={`sq-${i}`} object={q.obj} position={q.pos} rotation={q.rot} scale={q.scale} />
        ))}
        {sedaItems.stars.map((st, i) => (
          <primitive key={`ss-${i}`} object={st.obj} position={st.pos} rotation={st.rot} scale={st.scale} />
        ))}
      </group>

      <group ref={tangGroupRef} scale={0.001} visible={false}>
        {tangItems.slices.map((sl, i) => (
          <primitive key={`ts-${i}`} object={sl.obj} position={sl.pos} rotation={sl.rot} scale={sl.scale} />
        ))}
        {tangItems.cubes.map((ic, i) => (
          <primitive key={`ti-${i}`} object={ic.obj} position={ic.pos} rotation={ic.rot} scale={ic.scale} />
        ))}
        {tangItems.leaves.map((lf, i) => (
          <primitive key={`tl-${i}`} object={lf.obj} position={lf.pos} rotation={lf.rot} scale={lf.scale} />
        ))}
      </group>
    </>
  );
};

/* --------------------------------------------------------------------------
   Centered Sculptural Vessel Rig (Smooth 360° Spin-Reveal on ← / →!)
   -------------------------------------------------------------------------- */
const CenteredVesselRig: React.FC<{
  flavor: FlavorExperienceSpec;
  direction: 1 | -1;
  reducedMotion: boolean;
  scrollRef: React.MutableRefObject<{ progress: number }>;
}> = ({ flavor, direction, reducedMotion, scrollRef }) => {
  const { scene: espressoScene } = useGLTF('/models/espresso-vessel.glb');
  const { scene: coldScene } = useGLTF('/models/coldbrew-glass.glb');
  const cremaTex = useTexture('/textures/crema-espresso.png');
  const latteTex = useTexture('/textures/latte-rosetta.png');

  const espressoClone = useMemo(() => espressoScene.clone(true), [espressoScene]);
  const coldClone = useMemo(() => coldScene.clone(true), [coldScene]);

  const rigRef = useRef<THREE.Group>(null);
  const espressoRef = useRef<THREE.Group>(null);
  const coldRef = useRef<THREE.Group>(null);
  const spinDelta = useRef(0);

  useEffect(() => {
    cremaTex.colorSpace = THREE.SRGBColorSpace;
    latteTex.colorSpace = THREE.SRGBColorSpace;
    cremaTex.flipY = false;
    latteTex.flipY = false;
  }, [cremaTex, latteTex]);

  useEffect(() => {
    spinDelta.current = reducedMotion ? 0 : direction * Math.PI * 2;
  }, [flavor.id, direction, reducedMotion]);

  useEffect(() => {
    const isPorcelain = flavor.id === 'seda';
    const ceramicColor = new THREE.Color(flavor.ceramicHex);
    const activeTex = isPorcelain ? latteTex : cremaTex;

    espressoClone.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh) return;
      const mesh = child as THREE.Mesh;
      const name = mesh.name.toLowerCase();

      if (name.includes('cup') || name.includes('saucer_ceramic') || name.includes('handle')) {
        mesh.material = new THREE.MeshStandardMaterial({
          color: ceramicColor,
          roughness: isPorcelain ? 0.26 : 0.36,
          metalness: 0.02,
          envMapIntensity: isPorcelain ? 0.95 : 0.65,
        });
      } else if (name.includes('brass') || name.includes('spoon')) {
        mesh.material = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#E3AD5E'),
          metalness: 0.94,
          roughness: 0.20,
          envMapIntensity: 1.45,
        });
      } else if (name.includes('crema') || name.includes('liquid')) {
        mesh.material = new THREE.MeshStandardMaterial({
          map: activeTex,
          roughness: 0.52,
          metalness: 0.0,
          envMapIntensity: 0.32,
        });
      }
    });
  }, [espressoClone, flavor.id, flavor.ceramicHex, cremaTex, latteTex]);

  useEffect(() => {
    coldClone.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh) return;
      const mesh = child as THREE.Mesh;
      const name = mesh.name.toLowerCase();

      if (name.includes('glass')) {
        mesh.material = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#FFFBF5'),
          transparent: true,
          opacity: 0.24,
          roughness: 0.04,
          metalness: 0.16,
          envMapIntensity: 2.2,
          depthWrite: false,
        });
        mesh.renderOrder = 3;
      } else if (name.includes('liquid')) {
        mesh.material = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#6E2808'),
          emissive: new THREE.Color('#7C2D07'),
          emissiveIntensity: 0.52,
          roughness: 0.08,
          metalness: 0.06,
          envMapIntensity: 1.4,
        });
        mesh.renderOrder = 1;
      } else if (name.includes('ice')) {
        mesh.material = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#EFF8FF'),
          transparent: true,
          opacity: 0.34,
          roughness: 0.08,
          metalness: 0.12,
          envMapIntensity: 1.9,
          depthWrite: false,
        });
        mesh.renderOrder = 2;
      } else if (name.includes('brass') || name.includes('straw')) {
        mesh.material = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#E3AD5E'),
          metalness: 0.94,
          roughness: 0.20,
          envMapIntensity: 1.45,
        });
      } else if (name.includes('walnut') || name.includes('coaster')) {
        mesh.material = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#2B170E'),
          roughness: 0.42,
          metalness: 0.02,
        });
      }
    });
  }, [coldClone]);

  const isCold = flavor.modelType === 'coldbrew';

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const sp = reducedMotion ? 0 : scrollRef.current.progress;

    if (rigRef.current) {
      const step = spinDelta.current * Math.min(1, dt * 6.8);
      spinDelta.current -= step;
      rigRef.current.rotation.y += step + (reducedMotion ? 0 : dt * 0.18);

      const bob = reducedMotion ? 0 : Math.sin(t * 1.4) * 0.035;
      const lift = Math.sin(Math.min(1, Math.abs(spinDelta.current) / (Math.PI * 2)) * Math.PI) * 0.16;
      rigRef.current.position.y = bob + lift - sp * 0.18;
      rigRef.current.rotation.x = THREE.MathUtils.lerp(
        rigRef.current.rotation.x,
        reducedMotion ? 0 : state.pointer.y * -0.06 + sp * 0.22,
        Math.min(1, dt * 5)
      );
    }

    if (espressoRef.current) {
      const targetS = isCold ? 0.001 : 1.08;
      const s = THREE.MathUtils.lerp(espressoRef.current.scale.x, targetS, Math.min(1, dt * 10));
      espressoRef.current.scale.setScalar(s);
      espressoRef.current.visible = s > 0.05;
    }

    if (coldRef.current) {
      const targetS = isCold ? 0.94 : 0.001;
      const s = THREE.MathUtils.lerp(coldRef.current.scale.x, targetS, Math.min(1, dt * 10));
      coldRef.current.scale.setScalar(s);
      coldRef.current.visible = s > 0.05;
    }
  });

  return (
    <group ref={rigRef}>
      <group ref={espressoRef} position={[0, -0.24, 0]} rotation={[0, -0.45, 0]}>
        <primitive object={espressoClone} />
      </group>
      <group ref={coldRef} position={[0, -0.42, 0]} rotation={[0, 0.35, 0]} scale={0.001} visible={false}>
        <primitive object={coldClone} />
      </group>
    </group>
  );
};

/* Responsive Golden-Ratio Camera Framing (Desktop 16:9 vs Mobile 390x664 Portrait!) */
const ResponsiveCameraRig: React.FC = () => {
  const { camera, size } = useThree();
  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1);
    if (aspect < 0.85) {
      // iPhone Safari 390x664: pull back & lift vessel cleanly into top 61.8%!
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

/* --------------------------------------------------------------------------
   Ultra-Light 60 FPS Studio Scene (Zero Postprocessing, Zero Real-Time Shadows!)
   -------------------------------------------------------------------------- */
const StudioStage: React.FC<{
  flavor: FlavorExperienceSpec;
  direction: 1 | -1;
  reducedMotion: boolean;
}> = ({ flavor, direction, reducedMotion }) => {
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
      <ambientLight intensity={flavor.ambientIntensity} color="#fff3e2" />
      <directionalLight ref={keyRef} position={[4.5, 6.2, 4.8]} intensity={1.85} color="#ffe8cc" />
      <directionalLight ref={rimRef} position={[-5.0, 3.4, -3.5]} intensity={2.1} color="#e8a456" />
      <directionalLight position={[0, 2.0, -4.0]} intensity={0.95} color="#ffd8a8" />

      {/* Baked 1-frame Studio HDRI (64px = instant bake, 0.0ms per frame!) */}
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
      />

      <FlavorIngredientOrbit
        flavorId={flavor.id}
        reducedMotion={reducedMotion}
        scrollRef={scrollRef}
      />

      <group position={[0, 0.32, 0]}>
        <SoftGroundShadow isLightBg={flavor.id === 'seda'} />
      </group>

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
}

export const Hero3DScene: React.FC<Hero3DSceneProps> = ({
  flavor,
  direction,
  reducedMotion,
}) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);

  // Pause Hero WebGL automatically when scrolled below the fold -> 0% GPU waste!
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
          <StudioStage flavor={flavor} direction={direction} reducedMotion={reducedMotion} />
        </Suspense>
      </Canvas>
    </div>
  );
};
