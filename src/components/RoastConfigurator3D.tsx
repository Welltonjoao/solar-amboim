import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { ROAST_LOTS, formatAOA, type RoastLotSpec, type RoastProfileId } from '../data/catalog';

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
      g.addColorStop(0, 'rgba(20, 10, 4, 0.42)');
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
      <planeGeometry args={[2.2, 2.2]} />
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
          roughness: 0.42,
        });
      } else if (name.includes('lid') || name.includes('trim')) {
        mesh.material = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#E3AD5E'),
          metalness: 0.94,
          roughness: 0.20,
          envMapIntensity: 1.45,
        });
      } else if (name.includes('label')) {
        mesh.material = new THREE.MeshStandardMaterial({
          map: labelTex,
          roughness: 0.62,
          metalness: 0.04,
        });
      }
    });
  }, [cloned, lot, labelTex, reducedMotion]);

  useFrame((_, delta) => {
    if (!groupRef.current || reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    if (spinBoost.current > 0.02) {
      const step = spinBoost.current * Math.min(1, dt * 6.0);
      groupRef.current.rotation.y += step;
      spinBoost.current -= step;
    } else {
      const sway = Math.sin(performance.now() * 0.00055) * 0.28;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        sway,
        Math.min(1, dt * 2.5)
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

export const RoastConfigurator3D: React.FC<RoastConfigurator3DProps> = ({
  reducedMotion,
  onAddLotToTray,
}) => {
  const [activeLotId, setActiveLotId] = useState<RoastProfileId>('amboim');
  const [justAdded, setJustAdded] = useState(false);
  const [inView, setInView] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  // Only render this WebGL canvas when scrolled into view (never runs alongside Hero!)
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

  const handleAdd = () => {
    onAddLotToTray(activeLot);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1500);
  };

  return (
    <section id="torra" className="sa-band sa-band--paper">
      <div className="sa-wrap">
        <div className="sa-section-head sa-phi-split">
          <div>
            <p className="sa-eyebrow">Torrefação em Grão</p>
            <h2 className="sa-h2">Três altitudes angolanas em lata hermética de 250 g</h2>
          </div>
          <p className="sa-lead">
            Torramos em pequenos lotes no tambor de ferro fundido. Selecione uma colheita para
            girar a lata em 3D e levar o grão para casa.
          </p>
        </div>

        {/* Golden Ratio 61.8% / 38.2% Split */}
        <div className="sa-phi-split sa-roast-grid">
          <div ref={stageRef} className="sa-tin-stage">
            <div className="sa-tin-stage-meta">
              <span className="sa-mono">{activeLot.lotCode}</span>
              <span className="sa-mono">{activeLot.roastTempC} °C / {activeLot.altitudeM} m</span>
            </div>
            <div
              className="sa-tin-canvas"
              role="img"
              aria-label={`Lata 3D de 250g do lote ${activeLot.name}`}
            >
              <Canvas
                frameloop={inView ? 'always' : 'never'}
                dpr={[1, 1.25]}
                camera={{ position: [0, 0.48, 3.6], fov: 32, near: 0.1, far: 25 }}
                gl={{
                  antialias: true,
                  alpha: true,
                  powerPreference: 'high-performance',
                  toneMapping: THREE.ACESFilmicToneMapping,
                  preserveDrawingBuffer: false,
                }}
              >
                <Suspense fallback={null}>
                  <ambientLight intensity={0.62} color="#fff5e8" />
                  <directionalLight position={[4, 5, 4]} intensity={2.2} color="#fff0d8" />
                  <directionalLight position={[-4, 2, -3]} intensity={1.8} color="#e8a456" />
                  <Environment resolution={128} frames={1}>
                    <Lightformer form="rect" intensity={3} color="#fff2dc" position={[3, 4, 3]} scale={[5, 2.5, 1]} target={[0, 0, 0]} />
                    <Lightformer form="rect" intensity={2} color="#e8a456" position={[-4, 1.5, -2]} scale={[4, 3, 1]} target={[0, 0, 0]} />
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

          <div className="sa-roast-panel">
            <div className="sa-lot-list" role="tablist" aria-label="Colheitas disponíveis">
              {ROAST_LOTS.map((lot) => {
                const selected = lot.id === activeLot.id;
                return (
                  <button
                    key={lot.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    className={`sa-lot-row ${selected ? 'is-active' : ''}`}
                    onClick={() => setActiveLotId(lot.id)}
                  >
                    <div>
                      <span className="sa-mono sa-lot-kicker">
                        {lot.roastLevel} / {lot.altitudeM} m
                      </span>
                      <strong className="sa-lot-name">{lot.name}</strong>
                    </div>
                    <span className="sa-mono">{formatAOA(lot.price250gAOA)}</span>
                  </button>
                );
              })}
            </div>

            <div className="sa-lot-story">
              <p className="sa-body-text">{activeLot.description}</p>
              <div className="sa-notes-row">
                {activeLot.tastingNotes.map((n) => (
                  <span key={n} className="sa-note-chip">
                    {n}
                  </span>
                ))}
              </div>
              <button
                type="button"
                className="sa-btn sa-btn--paper-primary sa-btn--full"
                onClick={handleAdd}
              >
                {justAdded
                  ? `Lata ${activeLot.name} na bandeja`
                  : `Adicionar Lata 250g (${formatAOA(activeLot.price250gAOA)})`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
