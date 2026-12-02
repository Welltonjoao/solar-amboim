import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Float, Lightformer, OrbitControls, useGLTF, useTexture } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import type { HeroDrinkSpec } from '../data/catalog';

useGLTF.preload('/models/espresso-vessel.glb');
useGLTF.preload('/models/coldbrew-glass.glb');
useGLTF.preload('/models/coffee-bean.glb');

/* --------------------------------------------------------------------------
   Shared Scroll + Velocity Tracker (zero React re-renders per scroll frame!)
   -------------------------------------------------------------------------- */
function useScrollTelemetry() {
  const ref = useRef({ progress: 0, velocity: 0, lastY: 0 });
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - ref.current.lastY;
      ref.current.lastY = y;
      ref.current.progress = Math.min(1.6, y / Math.max(window.innerHeight, 1));
      ref.current.velocity = THREE.MathUtils.clamp(ref.current.velocity + dy * 0.015, -3.5, 3.5);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return ref;
}

/* --------------------------------------------------------------------------
   Procedural Volumetric Steam Ribbons (Custom GLSL Shader)
   -------------------------------------------------------------------------- */
const STEAM_VERTEX = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 pos = position;
    float wave = sin(uv.y * 5.4 - uTime * 1.55 + pos.x * 3.0) * 0.085 * uv.y;
    float sway = cos(uv.y * 3.2 - uTime * 1.1) * 0.055 * uv.y;
    pos.x += wave;
    pos.z += sway;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const STEAM_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.04;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    float n = fbm(vec2(vUv.x * 3.2, vUv.y * 2.6 - uTime * 0.36));
    float edgeX = smoothstep(0.0, 0.42, vUv.x) * smoothstep(1.0, 0.58, vUv.x);
    float edgeY = smoothstep(0.0, 0.16, vUv.y) * smoothstep(1.0, 0.22, vUv.y);
    float wisp = smoothstep(0.30, 0.78, n) * edgeX * edgeY;
    vec3 col = mix(vec3(0.95, 0.89, 0.80), vec3(1.0, 0.96, 0.90), vUv.y);
    gl_FragColor = vec4(col, wisp * uOpacity);
  }
`;

const CoffeeSteam: React.FC<{ active: boolean; reducedMotion: boolean }> = ({
  active,
  reducedMotion,
}) => {
  const mat1 = useRef<THREE.ShaderMaterial>(null);
  const mat2 = useRef<THREE.ShaderMaterial>(null);

  const uniforms1 = useMemo(
    () => ({ uTime: { value: 0 }, uOpacity: { value: 0.26 } }),
    []
  );
  const uniforms2 = useMemo(
    () => ({ uTime: { value: 2.7 }, uOpacity: { value: 0.19 } }),
    []
  );

  useFrame((_, delta) => {
    const dt = reducedMotion ? 0 : Math.min(delta, 0.05);
    if (mat1.current) {
      mat1.current.uniforms.uTime.value += dt;
      mat1.current.uniforms.uOpacity.value = THREE.MathUtils.lerp(
        mat1.current.uniforms.uOpacity.value,
        active ? 0.26 : 0.0,
        active ? 0.09 : 0.35
      );
    }
    if (mat2.current) {
      mat2.current.uniforms.uTime.value += dt * 0.86;
      mat2.current.uniforms.uOpacity.value = THREE.MathUtils.lerp(
        mat2.current.uniforms.uOpacity.value,
        active ? 0.19 : 0.0,
        active ? 0.09 : 0.35
      );
    }
  });

  return (
    <group position={[0, 1.44, 0]}>
      <mesh rotation={[0, 0.22, 0]}>
        <planeGeometry args={[0.82, 1.38, 12, 24]} />
        <shaderMaterial
          ref={mat1}
          vertexShader={STEAM_VERTEX}
          fragmentShader={STEAM_FRAGMENT}
          uniforms={uniforms1}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh rotation={[0, Math.PI * 0.56, 0]}>
        <planeGeometry args={[0.72, 1.24, 12, 24]} />
        <shaderMaterial
          ref={mat2}
          vertexShader={STEAM_VERTEX}
          fragmentShader={STEAM_FRAGMENT}
          uniforms={uniforms2}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};

/* --------------------------------------------------------------------------
   42 Scroll-Reactive & Flavor-Bursting Sculpted Blender 3D Coffee Beans
   Single InstancedMesh: cascades smoothly, reacts to scroll velocity,
   expands kinetically on flavor transition, and responds to pointer parallax!
   -------------------------------------------------------------------------- */
const CascadingScrollBeans: React.FC<{
  reducedMotion: boolean;
  isDark: boolean;
  drinkId: string;
  scrollRef: React.MutableRefObject<{ progress: number; velocity: number; lastY: number }>;
}> = ({ reducedMotion, isDark, drinkId, scrollRef }) => {
  const { nodes } = useGLTF('/models/coffee-bean.glb') as unknown as {
    nodes: Record<string, THREE.Mesh>;
  };
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const burstRef = useRef(0);

  useEffect(() => {
    burstRef.current = reducedMotion ? 0 : 1.0;
  }, [drinkId, reducedMotion]);

  const beanGeo = useMemo(() => {
    const found = Object.values(nodes).find((n) => n && (n as THREE.Mesh).isMesh) as
      | THREE.Mesh
      | undefined;
    return found ? found.geometry : new THREE.SphereGeometry(0.1, 14, 14);
  }, [nodes]);

  // 42 sculptural beans split between orbital halo & falling cascade columns
  const seeds = useMemo(() => {
    const count = 42;
    return Array.from({ length: count }, (_, i) => {
      const golden = i * 2.3999632; // Golden angle distribution (zero clumping!)
      const isCascader = i >= 18;
      return {
        isCascader,
        radius: isCascader ? 1.88 + ((i * 37) % 100) * 0.014 : 1.76 + (i % 3) * 0.34,
        angle: golden,
        baseY: isCascader ? ((i - 18) / 24) * 4.4 - 2.1 : -0.35 + (i % 6) * 0.30,
        fallSpeed: isCascader ? 0.32 + (i % 5) * 0.09 : 0.0,
        orbitSpeed: isCascader ? 0.14 + (i % 4) * 0.05 : 0.11 + (i % 3) * 0.03,
        scale: isCascader ? 0.095 + (i % 4) * 0.02 : 0.115 + (i % 3) * 0.02,
        rotSpeed: [
          0.42 + (i % 3) * 0.24,
          0.55 + (i % 4) * 0.19,
          0.31 + (i % 2) * 0.28,
        ] as [number, number, number],
        phase: i * 1.17,
      };
    });
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state, delta) => {
    const inst = meshRef.current;
    if (!inst) return;
    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 1.3 : state.clock.elapsedTime;

    // Decay burst & scroll velocity organically
    burstRef.current = THREE.MathUtils.lerp(burstRef.current, 0, Math.min(1, dt * 3.4));
    scrollRef.current.velocity = THREE.MathUtils.lerp(
      scrollRef.current.velocity,
      0,
      Math.min(1, dt * 5.0)
    );

    const scrollProg = reducedMotion ? 0 : scrollRef.current.progress;
    const scrollVel = reducedMotion ? 0 : scrollRef.current.velocity;
    const ptrX = reducedMotion ? 0 : state.pointer.x * 0.26;
    const ptrY = reducedMotion ? 0 : state.pointer.y * 0.18;

    for (let i = 0; i < seeds.length; i++) {
      const s = seeds[i];
      const angle = s.angle + t * s.orbitSpeed + scrollProg * 2.2 + burstRef.current * 1.35;
      const radialExpand = 1.0 + burstRef.current * 0.34 + scrollProg * 0.42;
      const r = s.radius * radialExpand;

      let y: number;
      if (s.isCascader) {
        // Continuous gravity cascade accelerated by user scroll!
        const rawY = s.baseY - (t * s.fallSpeed + scrollProg * 3.1) + scrollVel * 0.22;
        y = ((((rawY + 2.2) % 4.4) + 4.4) % 4.4) - 2.2;
      } else {
        y = s.baseY + Math.sin(t * 0.9 + s.phase) * 0.12 - scrollProg * 0.65 + burstRef.current * 0.25;
      }

      dummy.position.set(
        Math.cos(angle) * r + ptrX,
        y + ptrY,
        Math.sin(angle) * r * 0.72 - 0.25
      );
      const tumbleBoost = 1 + Math.abs(scrollVel) * 1.4 + burstRef.current * 2.6;
      dummy.rotation.set(
        s.phase + t * s.rotSpeed[0] * tumbleBoost,
        s.phase * 1.4 + t * s.rotSpeed[1] * tumbleBoost,
        s.phase * 0.8 + t * s.rotSpeed[2]
      );
      dummy.scale.setScalar(s.scale * (1 + burstRef.current * 0.14));
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  });

  const beanColor = useMemo(() => {
    if (drinkId === 'coldbrew') return isDark ? '#542B16' : '#5E321B';
    if (drinkId === 'flatwhite') return isDark ? '#4B2714' : '#522C18';
    return isDark ? '#3A1C0E' : '#452212';
  }, [drinkId, isDark]);

  return (
    <instancedMesh ref={meshRef} args={[beanGeo, undefined, seeds.length]} castShadow receiveShadow>
      <meshPhysicalMaterial
        color={beanColor}
        roughness={0.30}
        metalness={0.02}
        clearcoat={0.46}
        clearcoatRoughness={0.22}
      />
    </instancedMesh>
  );
};

/* --------------------------------------------------------------------------
   Kinetic 360° Orbital Carousel Rig:
   Spins & glides Blender Espresso / Flat White / Cold Brew vessels in/out
   with spring momentum, live glaze/crema morphing, and scroll tilt!
   -------------------------------------------------------------------------- */
const VesselCarouselRig: React.FC<{
  drink: HeroDrinkSpec;
  reducedMotion: boolean;
  scrollRef: React.MutableRefObject<{ progress: number; velocity: number; lastY: number }>;
}> = ({ drink, reducedMotion, scrollRef }) => {
  const { scene: espressoScene } = useGLTF('/models/espresso-vessel.glb');
  const { scene: coldScene } = useGLTF('/models/coldbrew-glass.glb');
  const cremaTex = useTexture('/textures/crema-espresso.png');
  const latteTex = useTexture('/textures/latte-rosetta.png');

  const espressoClone = useMemo(() => espressoScene.clone(true), [espressoScene]);
  const coldClone = useMemo(() => coldScene.clone(true), [coldScene]);

  const masterRef = useRef<THREE.Group>(null);
  const espressoRef = useRef<THREE.Group>(null);
  const coldRef = useRef<THREE.Group>(null);
  const spinFlourish = useRef(0);

  useEffect(() => {
    cremaTex.colorSpace = THREE.SRGBColorSpace;
    latteTex.colorSpace = THREE.SRGBColorSpace;
    cremaTex.flipY = false;
    latteTex.flipY = false;
  }, [cremaTex, latteTex]);

  // Trigger dramatic 360° spin flourish whenever the user switches flavor!
  useEffect(() => {
    spinFlourish.current = reducedMotion ? 0 : Math.PI * 2.0;
  }, [drink.id, reducedMotion]);

  // Update Espresso / Flat White ceramic glaze & crema texture live
  useEffect(() => {
    const isPorcelain = drink.id === 'flatwhite';
    const ceramicColor = new THREE.Color(isPorcelain ? '#EAE0D2' : '#18110E');
    const activeTex = isPorcelain ? latteTex : cremaTex;

    espressoClone.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh) return;
      const mesh = child as THREE.Mesh;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const name = mesh.name.toLowerCase();

      if (name.includes('cup') || name.includes('saucer_ceramic') || name.includes('handle')) {
        mesh.material = new THREE.MeshPhysicalMaterial({
          color: ceramicColor,
          roughness: isPorcelain ? 0.19 : 0.28,
          metalness: 0.0,
          clearcoat: isPorcelain ? 0.72 : 0.48,
          clearcoatRoughness: isPorcelain ? 0.09 : 0.15,
          envMapIntensity: 1.3,
        });
      } else if (name.includes('brass') || name.includes('spoon')) {
        mesh.material = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color('#E0AA5B'),
          metalness: 0.96,
          roughness: 0.18,
          clearcoat: 0.28,
          clearcoatRoughness: 0.10,
          envMapIntensity: 1.55,
        });
      } else if (name.includes('crema') || name.includes('liquid')) {
        mesh.material = new THREE.MeshPhysicalMaterial({
          map: activeTex,
          roughness: isPorcelain ? 0.44 : 0.24,
          metalness: 0.0,
          clearcoat: isPorcelain ? 0.10 : 0.55,
          clearcoatRoughness: isPorcelain ? 0.32 : 0.14,
          envMapIntensity: isPorcelain ? 0.55 : 1.05,
        });
      }
    });
  }, [espressoClone, drink.id, cremaTex, latteTex]);

  // Configure Cold Brew Optical Crystal PBR materials
  useEffect(() => {
    coldClone.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh) return;
      const mesh = child as THREE.Mesh;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const name = mesh.name.toLowerCase();

      if (name.includes('glass')) {
        mesh.material = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color('#FFF8EE'),
          transparent: true,
          opacity: 0.28,
          roughness: 0.04,
          metalness: 0.10,
          ior: 1.52,
          reflectivity: 1.0,
          clearcoat: 1.0,
          clearcoatRoughness: 0.02,
          envMapIntensity: 2.4,
          depthWrite: false,
        });
        mesh.renderOrder = 3;
      } else if (name.includes('liquid')) {
        mesh.material = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color('#471806'),
          emissive: new THREE.Color('#4F1A05'),
          emissiveIntensity: 0.48,
          roughness: 0.09,
          metalness: 0.0,
          clearcoat: 0.95,
          clearcoatRoughness: 0.05,
          envMapIntensity: 1.4,
        });
        mesh.renderOrder = 1;
      } else if (name.includes('ice')) {
        mesh.material = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color('#E2F1FF'),
          emissive: new THREE.Color('#5A341C'),
          emissiveIntensity: 0.18,
          transparent: true,
          opacity: 0.54,
          roughness: 0.12,
          metalness: 0.05,
          clearcoat: 1.0,
          clearcoatRoughness: 0.06,
          envMapIntensity: 2.0,
          depthWrite: false,
        });
        mesh.renderOrder = 2;
      } else if (name.includes('brass') || name.includes('straw')) {
        mesh.material = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color('#E0AA5B'),
          metalness: 0.96,
          roughness: 0.17,
          envMapIntensity: 1.55,
        });
      } else if (name.includes('walnut') || name.includes('coaster')) {
        mesh.material = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color('#2A160D'),
          roughness: 0.40,
          metalness: 0.02,
          clearcoat: 0.25,
          clearcoatRoughness: 0.24,
        });
      }
    });
  }, [coldClone]);

  const isCold = drink.modelType === 'coldbrew';

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const scrollProg = reducedMotion ? 0 : scrollRef.current.progress;

    // Master rig spin flourish + scroll-driven sculptural tilt + pointer parallax
    if (masterRef.current) {
      const spinStep = spinFlourish.current * Math.min(1, dt * 6.2);
      spinFlourish.current -= spinStep;

      masterRef.current.rotation.y += spinStep + (reducedMotion ? 0 : dt * 0.14);
      const targetTiltX = reducedMotion
        ? 0
        : scrollProg * 0.28 + state.pointer.y * -0.07;
      const targetTiltZ = reducedMotion ? 0 : state.pointer.x * 0.06;
      masterRef.current.rotation.x = THREE.MathUtils.lerp(
        masterRef.current.rotation.x,
        targetTiltX,
        Math.min(1, dt * 5.5)
      );
      masterRef.current.rotation.z = THREE.MathUtils.lerp(
        masterRef.current.rotation.z,
        targetTiltZ,
        Math.min(1, dt * 5.5)
      );
      // Slight elevation lift during 360° flavor spin!
      const lift = Math.sin(Math.min(1, spinFlourish.current / (Math.PI * 2)) * Math.PI) * 0.18;
      masterRef.current.position.y = THREE.MathUtils.lerp(
        masterRef.current.position.y,
        lift - scrollProg * 0.18,
        Math.min(1, dt * 7)
      );
    }

    // Smooth curved arc cross-morph between Espresso/FlatWhite cup & ColdBrew crystal glass
    if (espressoRef.current) {
      const targetS = isCold ? 0.001 : 1.06;
      const targetX = isCold ? -1.4 : 0;
      const s = THREE.MathUtils.lerp(espressoRef.current.scale.x, targetS, Math.min(1, dt * 11));
      espressoRef.current.scale.setScalar(s);
      espressoRef.current.position.x = THREE.MathUtils.lerp(
        espressoRef.current.position.x,
        targetX,
        Math.min(1, dt * 11)
      );
      espressoRef.current.visible = s > 0.08;
    }

    if (coldRef.current) {
      const targetS = isCold ? 0.94 : 0.001;
      const targetX = isCold ? 0 : 1.4;
      const s = THREE.MathUtils.lerp(coldRef.current.scale.x, targetS, Math.min(1, dt * 11));
      coldRef.current.scale.setScalar(s);
      coldRef.current.position.x = THREE.MathUtils.lerp(
        coldRef.current.position.x,
        targetX,
        Math.min(1, dt * 11)
      );
      coldRef.current.visible = s > 0.08;
    }
  });

  return (
    <group ref={masterRef}>
      <group ref={espressoRef} position={[0, -0.54, 0]} rotation={[0, -0.45, 0]}>
        <primitive object={espressoClone} />
      </group>
      <group ref={coldRef} position={[1.4, -0.70, 0]} rotation={[0, 0.35, 0]} scale={0.001}>
        <primitive object={coldClone} />
      </group>
      <CoffeeSteam active={!isCold} reducedMotion={reducedMotion} />
    </group>
  );
};

/* --------------------------------------------------------------------------
   Dynamic Flavor-Adaptive Studio Lighting Stage
   -------------------------------------------------------------------------- */
const HeroStage: React.FC<{
  drink: HeroDrinkSpec;
  reducedMotion: boolean;
  isDark: boolean;
}> = ({ drink, reducedMotion, isDark }) => {
  const scrollRef = useScrollTelemetry();
  const rimLightRef = useRef<THREE.SpotLight>(null);
  const backLightRef = useRef<THREE.PointLight>(null);

  // Flavor-reactive studio light palette
  const lightingMood = useMemo(() => {
    if (drink.id === 'coldbrew') {
      return {
        rim: new THREE.Color('#9ED2FF'),
        back: new THREE.Color('#E8852C'),
        backIntensity: 3.1,
      };
    }
    if (drink.id === 'flatwhite') {
      return {
        rim: new THREE.Color('#FFE8C5'),
        back: new THREE.Color('#F2C28B'),
        backIntensity: 1.8,
      };
    }
    return {
      rim: new THREE.Color('#D49B54'),
      back: new THREE.Color('#C96C2C'),
      backIntensity: 1.5,
    };
  }, [drink.id]);

  useFrame((_, delta) => {
    const k = Math.min(1, delta * 4.0);
    if (rimLightRef.current) rimLightRef.current.color.lerp(lightingMood.rim, k);
    if (backLightRef.current) {
      backLightRef.current.color.lerp(lightingMood.back, k);
      backLightRef.current.intensity = THREE.MathUtils.lerp(
        backLightRef.current.intensity,
        lightingMood.backIntensity,
        k
      );
    }
  });

  return (
    <>
      <ambientLight intensity={isDark ? 0.38 : 0.54} color="#fff2de" />
      <spotLight
        position={[4.2, 5.6, 4.5]}
        angle={0.42}
        penumbra={0.85}
        intensity={isDark ? 3.3 : 2.7}
        color="#ffe8c8"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <spotLight
        ref={rimLightRef}
        position={[-4.8, 3.2, -3.4]}
        angle={0.55}
        penumbra={1}
        intensity={3.0}
        color="#d49b54"
      />
      <pointLight
        ref={backLightRef}
        position={[0, 1.2, -2.5]}
        intensity={1.5}
        color="#c96c2c"
      />

      {/* Procedural Studio Softbox HDRI */}
      <Environment resolution={256} frames={1}>
        <group rotation={[-Math.PI / 3, 0, 0]}>
          <Lightformer
            form="rect"
            intensity={3.6}
            color="#fff1da"
            position={[3, 4, 2]}
            scale={[5, 2.2, 1]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={2.8}
            color="#d49b54"
            position={[-4, 2, -3]}
            scale={[4, 3.5, 1]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="ring"
            intensity={1.9}
            color="#fff7ea"
            position={[0, 6, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={4}
          />
          <Lightformer
            form="rect"
            intensity={1.3}
            color="#d8e6f8"
            position={[-3, 1, 4]}
            scale={[3.5, 2, 1]}
            target={[0, 0, 0]}
          />
        </group>
      </Environment>

      <Float
        speed={reducedMotion ? 0 : 1.4}
        rotationIntensity={reducedMotion ? 0 : 0.1}
        floatIntensity={reducedMotion ? 0 : 0.14}
        floatingRange={[-0.035, 0.045]}
      >
        <VesselCarouselRig
          drink={drink}
          reducedMotion={reducedMotion}
          scrollRef={scrollRef}
        />
      </Float>

      {/* Architectural Brass Orbit Horizon Ring */}
      <mesh position={[0, -0.68, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.44, 1.465, 96]} />
        <meshStandardMaterial
          color="#D49B54"
          metalness={0.88}
          roughness={0.26}
          transparent
          opacity={isDark ? 0.42 : 0.54}
        />
      </mesh>

      <CascadingScrollBeans
        reducedMotion={reducedMotion}
        isDark={isDark}
        drinkId={drink.id}
        scrollRef={scrollRef}
      />

      <ContactShadows
        position={[0, -0.73, 0]}
        opacity={isDark ? 0.68 : 0.36}
        scale={6.8}
        blur={2.1}
        far={2.6}
        color={isDark ? '#050201' : '#3a2215'}
      />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate={!reducedMotion}
        autoRotateSpeed={0.55}
        minPolarAngle={Math.PI / 4.5}
        maxPolarAngle={Math.PI / 2.08}
        dampingFactor={0.05}
      />

      <EffectComposer multisampling={4}>
        <Bloom mipmapBlur luminanceThreshold={1.22} intensity={0.22} radius={0.5} />
      </EffectComposer>
    </>
  );
};

interface Hero3DSceneProps {
  drink: HeroDrinkSpec;
  reducedMotion: boolean;
  isDark: boolean;
}

export const Hero3DScene: React.FC<Hero3DSceneProps> = ({
  drink,
  reducedMotion,
  isDark,
}) => {
  return (
    <div
      className="sa-hero-canvas-shell"
      role="img"
      aria-label={`Modelo 3D interativo de ${drink.name} rodeado por grãos de café que reagem ao scroll. Arraste para rodar 360 graus.`}
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0.35, 1.88, 4.35], fov: 31, near: 0.1, far: 45 }}
        gl={{
          antialias: true,
          alpha: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
          preserveDrawingBuffer: true,
        }}
      >
        <Suspense fallback={null}>
          <HeroStage drink={drink} reducedMotion={reducedMotion} isDark={isDark} />
        </Suspense>
      </Canvas>
    </div>
  );
};
