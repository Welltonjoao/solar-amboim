import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { ROAST_LOTS, formatAOA, type RoastLotSpec, type RoastProfileId } from '../data/catalog';
import { FloatingCoffeeField } from './FloatingCoffeeField';

useGLTF.preload('/models/roaster-tin.glb');

function createTinLabelTexture(lot: RoastLotSpec): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = lot.labelBgHex;
    ctx.fillRect(0, 0, 1024, 512);

    ctx.strokeStyle = lot.accentHex;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 32);
    ctx.lineTo(1024, 32);
    ctx.moveTo(0, 480);
    ctx.lineTo(1024, 480);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = lot.accentHex;
    ctx.font = '600 18px "Sora", sans-serif';
    ctx.fillText('SOLAR AMBOIM  /  LUANDA', 512, 92);

    ctx.fillStyle = lot.labelInkHex;
    ctx.font = '500 16px "JetBrains Mono", monospace';
    ctx.fillText(lot.lotCode, 512, 130);

    ctx.font = '600 58px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(lot.name, 512, 214);

    ctx.strokeStyle = lot.accentHex;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(392, 242);
    ctx.lineTo(632, 242);
    ctx.stroke();

    ctx.fillStyle = lot.accentHex;
    ctx.font = '500 20px "JetBrains Mono", monospace';
    ctx.fillText(`${lot.roastLevel.toUpperCase()}   ${lot.altitudeM} M   ${lot.cuppingScore} PTS`, 512, 286);

    ctx.fillStyle = lot.labelInkHex;
    ctx.font = '400 21px "Sora", sans-serif';
    ctx.fillText(lot.tastingNotes.join('  /  '), 512, 344);

    ctx.fillStyle =
      lot.labelInkHex === '#FAF2E8' ? 'rgba(250, 242, 232, 0.72)' : 'rgba(30, 16, 9, 0.72)';
    ctx.font = '500 16px "JetBrains Mono", monospace';
    ctx.fillText(`${lot.process.toUpperCase()}   250 G GRÃO INTEIRO`, 512, 424);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = false;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

const TinShadowQuad: React.FC = () => {
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    if (ctx) {
      const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
      g.addColorStop(0, 'rgba(20, 10, 4, 0.36)');
      g.addColorStop(1, 'rgba(20, 10, 4, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
    }
    const t = new THREE.CanvasTexture(c);
    t.needsUpdate = true;
    return t;
  }, []);
  useEffect(() => () => tex.dispose(), [tex]);

  return (
    <mesh position={[0, -0.86, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[2.3, 2.3]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} />
    </mesh>
  );
};

const RoasterTinModel: React.FC<{ lot: RoastLotSpec; reducedMotion: boolean }> = ({
  lot,
  reducedMotion,
}) => {
  const { scene } = useGLTF('/models/roaster-tin.glb');
  const cloned = useMemo(() => scene.clone(true), [scene]);
  const groupRef = useRef<THREE.Group>(null);
  const spinBoost = useRef(0);
  const labelTex = useMemo(() => createTinLabelTexture(lot), [lot]);

  useEffect(() => () => labelTex.dispose(), [labelTex]);

  useEffect(() => {
    spinBoost.current = reducedMotion ? 0 : Math.PI * 2;
    cloned.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh) return;
      const mesh = child as THREE.Mesh;
      const name = mesh.name.toLowerCase();
      if (name.includes('body')) {
        mesh.material = new THREE.MeshStandardMaterial({
          color: new THREE.Color(lot.tinBodyHex),
          metalness: 0.25,
          roughness: 0.40,
        });
      } else if (name.includes('lid') || name.includes('trim')) {
        mesh.material = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#E3AD5E'),
          metalness: 0.94,
          roughness: 0.19,
          envMapIntensity: 1.45,
        });
      } else if (name.includes('label')) {
        mesh.material = new THREE.MeshStandardMaterial({
          map: labelTex,
          roughness: 0.58,
          metalness: 0.04,
        });
      }
    });
  }, [cloned, lot, labelTex, reducedMotion]);

  useFrame((_, delta) => {
    if (!groupRef.current || reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    if (spinBoost.current > 0.02) {
      const step = spinBoost.current * Math.min(1, dt * 6.2);
      groupRef.current.rotation.y += step;
      spinBoost.current -= step;
    } else {
      // Gently breathe centered front-facing so the lot name is ALWAYS razor-legible!
      const sway = Math.sin(performance.now() * 0.00055) * 0.20;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        sway,
        Math.min(1, dt * 3.0)
      );
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.84, 0]}>
      <primitive object={cloned} />
    </group>
  );
};

interface RoastConfigurator3DProps {
  reducedMotion: boolean;
  onAddLotToTray: (lot: RoastLotSpec) => void;
}

const ROAST_INTENSITY: Record<RoastProfileId, number> = {
  gabela: 1,
  amboim: 2,
  uige: 3,
};

export const RoastConfigurator3D: React.FC<RoastConfigurator3DProps> = ({
  reducedMotion,
  onAddLotToTray,
}) => {
  const [activeLotId, setActiveLotId] = useState<RoastProfileId>('amboim');
  const [justAdded, setJustAdded] = useState(false);
  const [inView, setInView] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.08 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const activeLot = useMemo(
    () => ROAST_LOTS.find((l) => l.id === activeLotId) ?? ROAST_LOTS[1],
    [activeLotId]
  );

  const intensity = ROAST_INTENSITY[activeLot.id];

  const handleAdd = () => {
    onAddLotToTray(activeLot);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1500);
  };

  return (
    <section id="torra" className="sa-band sa-band--paper sa-band--atmospheric">
      <FloatingCoffeeField variant="light" />

      {/* Subtle Angolan Highland Topographic Contour */}
      <svg className="sa-roast-topo" viewBox="0 0 1440 420" fill="none" aria-hidden="true">
        <path
          d="M-60 320 C 260 260, 480 120, 740 165 C 1020 210, 1220 95, 1500 180"
          stroke="currentColor"
          strokeOpacity="0.08"
          strokeWidth="1.2"
        />
        <path
          d="M-60 375 C 290 315, 520 180, 770 220 C 1050 265, 1250 155, 1500 240"
          stroke="currentColor"
          strokeOpacity="0.06"
          strokeWidth="1.2"
        />
      </svg>

      <div className="sa-wrap sa-roast-center">
        <div className="sa-roast-head">
          <p className="sa-eyebrow">Origem & Torrefação</p>
          <h2 className="sa-h2 sa-h2--center">Três altitudes angolanas, uma lata de 250 g</h2>

          {/* Ultra-clear 3-origin selector pills (Zero clutter!) */}
          <div className="sa-origin-pills" role="tablist" aria-label="Escolher origem do café">
            {ROAST_LOTS.map((lot) => {
              const selected = lot.id === activeLot.id;
              return (
                <button
                  key={lot.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  className={`sa-origin-pill ${selected ? 'is-active' : ''}`}
                  onClick={() => setActiveLotId(lot.id)}
                >
                  <span>{lot.name}</span>
                  <span className="sa-mono">{lot.altitudeM} m</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Open Centered 3D Canister Stage (Zero ugly box borders!) */}
        <div className="sa-roast-showcase">
          <div ref={stageRef} className="sa-tin-open-stage">
            <div
              className="sa-tin-canvas sa-tin-canvas--open"
              role="img"
              aria-label={`Lata 3D de 250g do lote ${activeLot.name}, ${activeLot.roastLevel}`}
            >
              <Canvas
                frameloop={inView ? 'always' : 'never'}
                dpr={[1, 1.25]}
                camera={{ position: [0, 0.42, 3.45], fov: 32, near: 0.1, far: 25 }}
                gl={{
                  antialias: true,
                  alpha: true,
                  powerPreference: 'high-performance',
                  toneMapping: THREE.ACESFilmicToneMapping,
                  preserveDrawingBuffer: false,
                }}
              >
                <Suspense fallback={null}>
                  <ambientLight intensity={0.65} color="#fff5e8" />
                  <directionalLight position={[4, 5, 4]} intensity={2.1} color="#fff0d8" />
                  <directionalLight position={[-4, 2, -3]} intensity={1.8} color="#e8a456" />
                  <Environment resolution={64} frames={1}>
                    <Lightformer form="rect" intensity={2.8} color="#fff2dc" position={[3, 4, 3]} scale={[5, 2.5, 1]} target={[0, 0, 0]} />
                    <Lightformer form="rect" intensity={1.9} color="#e8a456" position={[-4, 1.5, -2]} scale={[4, 3, 1]} target={[0, 0, 0]} />
                  </Environment>
                  <RoasterTinModel lot={activeLot} reducedMotion={reducedMotion} />
                  <TinShadowQuad />
                  <OrbitControls
                    enableZoom={false}
                    enablePan={false}
                    enableDamping
                    dampingFactor={0.07}
                    minPolarAngle={Math.PI / 3.4}
                    maxPolarAngle={Math.PI / 2.05}
                  />
                </Suspense>
              </Canvas>
            </div>
          </div>

          {/* Crisp Essential Origin Facts (Zero walls of text!) */}
          <div key={activeLot.id} className="sa-origin-card">
            <div className="sa-origin-meta-row">
              <span className="sa-mono">{activeLot.region}</span>
              <span className="sa-mono">{activeLot.cuppingScore} pts SCA</span>
            </div>

            <h3 className="sa-origin-title">{activeLot.name}</h3>
            <p className="sa-origin-short">{activeLot.description}</p>

            {/* Clear 3-Level Roast Intensity Indicator */}
            <div className="sa-roast-meter">
              <span className="sa-mono sa-meter-label">Intensidade: {activeLot.roastLevel}</span>
              <div className="sa-meter-dots" aria-hidden="true">
                {[1, 2, 3].map((lvl) => (
                  <span key={lvl} className={`sa-meter-dot ${lvl <= intensity ? 'is-on' : ''}`} />
                ))}
              </div>
            </div>

            <div className="sa-notes-row">
              {activeLot.tastingNotes.map((n) => (
                <span key={n} className="sa-note-chip">
                  {n}
                </span>
              ))}
            </div>

            <div className="sa-origin-cta">
              <strong className="sa-mono sa-origin-price">{formatAOA(activeLot.price250gAOA)}</strong>
              <button
                type="button"
                className="sa-btn sa-btn--paper-primary"
                onClick={handleAdd}
              >
                {justAdded ? 'Na sua comanda' : 'Levar Lata 250g'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
