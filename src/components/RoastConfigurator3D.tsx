import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import {
  BREW_METHODS,
  ROAST_LOTS,
  formatAOA,
  type RoastLotSpec,
  type RoastProfileId,
} from '../data/catalog';

useGLTF.preload('/models/roaster-tin.glb');

/**
 * Generates a crisp 1024x512 editorial wraparound label texture live on Canvas2D
 * mapped seamlessly onto Blender's UV-unwrapped Tin_Label mesh.
 */
function createTinLabelTexture(lot: RoastLotSpec): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Label paper background
    ctx.fillStyle = lot.labelBgHex;
    ctx.fillRect(0, 0, 1024, 512);

    // Subtle horizontal editorial hairlines
    ctx.strokeStyle = lot.accentHex;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 32);
    ctx.lineTo(1024, 32);
    ctx.moveTo(0, 480);
    ctx.lineTo(1024, 480);
    ctx.stroke();

    // Subtle topographic arcs across back panel
    ctx.strokeStyle =
      lot.labelInkHex === '#F5EFE6'
        ? 'rgba(212, 155, 84, 0.16)'
        : 'rgba(140, 75, 31, 0.14)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(180, 260, 90 + i * 44, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Front Panel centered at U=0.5 (x = 512)
    ctx.textAlign = 'center';

    // Brand Header
    ctx.fillStyle = lot.accentHex;
    ctx.font = '600 18px "Sora", sans-serif';
    ctx.fillText('SOLAR AMBOIM  /  LUANDA', 512, 92);

    // Lot code
    ctx.fillStyle = lot.labelInkHex;
    ctx.font = '500 16px "JetBrains Mono", monospace';
    ctx.fillText(lot.lotCode, 512, 130);

    // Monumental Lot Serif Name
    ctx.fillStyle = lot.labelInkHex;
    ctx.font = '600 58px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(lot.name, 512, 214);

    // Roast Badge Rule
    ctx.strokeStyle = lot.accentHex;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(392, 242);
    ctx.lineTo(632, 242);
    ctx.stroke();

    // Roast Level + Altitude
    ctx.fillStyle = lot.accentHex;
    ctx.font = '500 20px "JetBrains Mono", monospace';
    ctx.fillText(
      `${lot.roastLevel.toUpperCase()}   ${lot.altitudeM} M   ${lot.cuppingScore} PTS`,
      512,
      284
    );

    // Tasting Notes
    ctx.fillStyle = lot.labelInkHex;
    ctx.font = '400 21px "Sora", sans-serif';
    ctx.fillText(lot.tastingNotes.join('  /  '), 512, 344);

    // Origin & Net Weight Footer
    ctx.fillStyle =
      lot.labelInkHex === '#F5EFE6'
        ? 'rgba(245, 239, 230, 0.72)'
        : 'rgba(24, 16, 12, 0.72)';
    ctx.font = '500 16px "JetBrains Mono", monospace';
    ctx.fillText(`${lot.process.toUpperCase()}   250 G GRÃO INTEIRO`, 512, 424);

    // Back panel harvest seal (around x=130 & x=894)
    ctx.textAlign = 'left';
    ctx.font = '500 14px "JetBrains Mono", monospace';
    ctx.fillText('ORIGEM ANGOLA', 56, 210);
    ctx.fillText(`TORRA ${lot.roastTempC} C`, 56, 242);
    ctx.fillText(`DURACAO ${lot.roastDurationMin}`, 56, 274);
    ctx.fillText('TORRADO EM LUANDA', 56, 306);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = false;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

const RoasterTinModel: React.FC<{ lot: RoastLotSpec; reducedMotion: boolean }> = ({
  lot,
  reducedMotion,
}) => {
  const { scene } = useGLTF('/models/roaster-tin.glb');
  const { nodes: beanNodes } = useGLTF('/models/coffee-bean.glb') as unknown as {
    nodes: Record<string, THREE.Mesh>;
  };

  const cloned = useMemo(() => scene.clone(true), [scene]);
  const groupRef = useRef<THREE.Group>(null);
  const spinBoost = useRef(0);

  const labelTex = useMemo(() => createTinLabelTexture(lot), [lot]);

  useEffect(() => {
    return () => {
      labelTex.dispose();
    };
  }, [labelTex]);

  useEffect(() => {
    spinBoost.current = reducedMotion ? 0 : 1.85;

    cloned.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh) return;
      const mesh = child as THREE.Mesh;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const name = mesh.name.toLowerCase();

      if (name.includes('body')) {
        mesh.material = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(lot.tinBodyHex),
          metalness: 0.24,
          roughness: 0.42,
          clearcoat: 0.16,
          clearcoatRoughness: 0.30,
        });
      } else if (name.includes('lid') || name.includes('trim') || name.includes('valve')) {
        mesh.material = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color('#DDA656'),
          metalness: 0.96,
          roughness: 0.19,
          clearcoat: 0.22,
          envMapIntensity: 1.5,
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

  const beanGeo = useMemo(() => {
    const found = Object.values(beanNodes).find((n) => n && (n as THREE.Mesh).isMesh) as
      | THREE.Mesh
      | undefined;
    return found ? found.geometry : new THREE.SphereGeometry(0.1, 12, 12);
  }, [beanNodes]);

  const beanRing = useMemo(
    () =>
      Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return {
          pos: [Math.cos(a) * 1.18, 0.28 + (i % 3) * 0.44, Math.sin(a) * 1.18] as [
            number,
            number,
            number,
          ],
          rot: [i * 0.8, i * 1.1, i * 0.5] as [number, number, number],
        };
      }),
    []
  );

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    if (!reducedMotion) {
      if (spinBoost.current > 0.01) {
        groupRef.current.rotation.y += delta * (0.25 + spinBoost.current * 2.4);
        spinBoost.current = THREE.MathUtils.lerp(spinBoost.current, 0, Math.min(1, delta * 3.4));
      } else {
        // Gentle gallery sway around front-facing label (+Z) so typography is always legible!
        const targetY = Math.sin(performance.now() * 0.00055) * 0.34;
        groupRef.current.rotation.y = THREE.MathUtils.lerp(
          groupRef.current.rotation.y,
          targetY,
          Math.min(1, delta * 2.2)
        );
      }
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.84, 0]}>
      <primitive object={cloned} />
      {beanRing.map((b, idx) => (
        <mesh
          key={idx}
          geometry={beanGeo}
          position={b.pos}
          rotation={b.rot}
          scale={0.145}
          castShadow
        >
          <meshPhysicalMaterial
            color={lot.beanHex}
            roughness={lot.beanRoughness}
            metalness={0.02}
            clearcoat={lot.id === 'uige' ? 0.65 : lot.id === 'amboim' ? 0.38 : 0.16}
            clearcoatRoughness={0.24}
          />
        </mesh>
      ))}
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
  const [activeMethodId, setActiveMethodId] = useState<string>('v60');
  const [doseG, setDoseG] = useState<number>(16);
  const [justAdded, setJustAdded] = useState(false);

  const activeLot = useMemo(
    () => ROAST_LOTS.find((l) => l.id === activeLotId) ?? ROAST_LOTS[1],
    [activeLotId]
  );

  const activeMethod = useMemo(
    () => BREW_METHODS.find((m) => m.id === activeMethodId) ?? BREW_METHODS[1],
    [activeMethodId]
  );

  const handleMethodChange = (id: string) => {
    setActiveMethodId(id);
    const next = BREW_METHODS.find((m) => m.id === id);
    if (next) setDoseG(next.defaultDoseG);
  };

  const waterMl = Math.round(doseG * activeMethod.ratio);

  const handleAdd = () => {
    onAddLotToTray(activeLot);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <section id="torra" className="sa-band sa-band--paper">
      <div className="sa-wrap">
        <div className="sa-section-head">
          <div>
            <p className="sa-eyebrow">Laboratório de Torra 3D</p>
            <h2 className="sa-h2">
              Escolha o perfil de torra e gire a lata de 250 g
            </h2>
          </div>
          <p className="sa-lead">
            Cada microlote é torrado em pequenos ciclos no nosso tambor de ferro fundido.
            Alterne entre as três colheitas para inspecionar o rótulo, a cor dos grãos em 3D
            e calibrar a sua extração em casa.
          </p>
        </div>

        <div className="sa-roast-grid">
          {/* Interactive 3D Blender Roaster Tin Stage */}
          <div className="sa-tin-stage">
            <div className="sa-tin-stage-meta">
              <span className="sa-mono">{activeLot.lotCode}</span>
              <span className="sa-mono">Arraste para rodar 360°</span>
            </div>
            <div
              className="sa-tin-canvas"
              role="img"
              aria-label={`Lata 3D de 250 gramas do lote ${activeLot.name}, ${activeLot.roastLevel}`}
            >
              <Canvas
                shadows
                dpr={[1, 2]}
                camera={{ position: [0, 0.55, 3.65], fov: 33, near: 0.1, far: 30 }}
                gl={{
                  antialias: true,
                  alpha: true,
                  toneMapping: THREE.ACESFilmicToneMapping,
                  toneMappingExposure: 1.06,
                  preserveDrawingBuffer: true,
                }}
              >
                <Suspense fallback={null}>
                  <ambientLight intensity={0.55} color="#fff6ea" />
                  <spotLight
                    position={[3.5, 5, 4]}
                    angle={0.45}
                    penumbra={0.85}
                    intensity={2.8}
                    color="#fff0d6"
                    castShadow
                  />
                  <spotLight
                    position={[-3.5, 2.5, -2.5]}
                    angle={0.6}
                    penumbra={1}
                    intensity={2.2}
                    color="#d49b54"
                  />
                  <Environment resolution={256} frames={1}>
                    <Lightformer
                      form="rect"
                      intensity={3.2}
                      color="#fff2dc"
                      position={[3, 4, 3]}
                      scale={[5, 2.5, 1]}
                      target={[0, 0, 0]}
                    />
                    <Lightformer
                      form="rect"
                      intensity={2.0}
                      color="#d49b54"
                      position={[-4, 1.5, -2]}
                      scale={[4, 3, 1]}
                      target={[0, 0, 0]}
                    />
                  </Environment>
                  <RoasterTinModel lot={activeLot} reducedMotion={reducedMotion} />
                  <ContactShadows
                    position={[0, -0.85, 0]}
                    opacity={0.38}
                    scale={5}
                    blur={2.2}
                    far={2.5}
                    color="#2a160c"
                  />
                  <OrbitControls
                    enableZoom={false}
                    enablePan={false}
                    minPolarAngle={Math.PI / 3.4}
                    maxPolarAngle={Math.PI / 2.05}
                    dampingFactor={0.05}
                  />
                </Suspense>
              </Canvas>
            </div>
            <div className="sa-tin-stage-foot">
              <div>
                <span className="sa-stat-label">Temperatura final</span>
                <strong className="sa-mono">{activeLot.roastTempC} °C</strong>
              </div>
              <div>
                <span className="sa-stat-label">Curva de tambor</span>
                <strong className="sa-mono">{activeLot.roastDurationMin}</strong>
              </div>
              <div>
                <span className="sa-stat-label">Pontuação SCA</span>
                <strong className="sa-mono">{activeLot.cuppingScore} pts</strong>
              </div>
            </div>
          </div>

          {/* Controls: Lot Selector + Sensory Telemetry + Brew Calculator */}
          <div className="sa-roast-panel">
            <div className="sa-lot-tabs" role="tablist" aria-label="Perfis de torra">
              {ROAST_LOTS.map((lot) => {
                const selected = lot.id === activeLot.id;
                return (
                  <button
                    key={lot.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    className={`sa-lot-tab ${selected ? 'is-active' : ''}`}
                    onClick={() => setActiveLotId(lot.id)}
                  >
                    <span className="sa-lot-tab-kicker">{lot.roastLevel}</span>
                    <span className="sa-lot-tab-name">{lot.name}</span>
                    <span className="sa-mono sa-lot-tab-alt">{lot.altitudeM} m</span>
                  </button>
                );
              })}
            </div>

            <div className="sa-lot-detail">
              <div className="sa-lot-detail-head">
                <div>
                  <h3 className="sa-h3">{activeLot.name}</h3>
                  <p className="sa-lot-sub">
                    {activeLot.region} / Processo {activeLot.process}
                  </p>
                </div>
                <span className="sa-mono sa-price-lg">{formatAOA(activeLot.price250gAOA)}</span>
              </div>
              <p className="sa-body-text">{activeLot.description}</p>

              <div className="sa-notes-row">
                {activeLot.tastingNotes.map((note) => (
                  <span key={note} className="sa-note-chip">
                    {note}
                  </span>
                ))}
              </div>

              {/* Sensory Bars */}
              <div className="sa-telemetry-grid">
                {[
                  { label: 'Acidez', val: activeLot.acidity },
                  { label: 'Doçura', val: activeLot.sweetness },
                  { label: 'Corpo', val: activeLot.body },
                  { label: 'Aroma', val: activeLot.aroma },
                ].map((metric) => (
                  <div key={metric.label} className="sa-bar-row">
                    <div className="sa-bar-labels">
                      <span>{metric.label}</span>
                      <span className="sa-mono">{metric.val}%</span>
                    </div>
                    <div className="sa-bar-track" aria-hidden="true">
                      <div className="sa-bar-fill" style={{ width: `${metric.val}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive Extraction Ratio Calculator */}
            <div className="sa-brew-calc">
              <div className="sa-brew-calc-head">
                <span className="sa-eyebrow-sm">Calculadora de Extração</span>
                <span className="sa-mono">Proporção 1:{activeMethod.ratio}</span>
              </div>

              <div className="sa-method-pills">
                {BREW_METHODS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`sa-method-pill ${activeMethod.id === m.id ? 'is-active' : ''}`}
                    onClick={() => handleMethodChange(m.id)}
                  >
                    {m.name}
                  </button>
                ))}
              </div>

              <label className="sa-dose-control">
                <div className="sa-dose-labels">
                  <span>Dose de café moído</span>
                  <strong className="sa-mono">{doseG} g</strong>
                </div>
                <input
                  type="range"
                  min={activeMethod.minG}
                  max={activeMethod.maxG}
                  step={1}
                  value={doseG}
                  onChange={(e) => setDoseG(Number(e.target.value))}
                  aria-label="Dose de café em gramas"
                />
              </label>

              <div className="sa-recipe-readout">
                <div>
                  <span className="sa-stat-label">Água</span>
                  <strong className="sa-mono">{waterMl} ml</strong>
                </div>
                <div>
                  <span className="sa-stat-label">Temperatura</span>
                  <strong className="sa-mono">{activeMethod.waterTempC} °C</strong>
                </div>
                <div>
                  <span className="sa-stat-label">Tempo</span>
                  <strong className="sa-mono">{activeMethod.timeLabel}</strong>
                </div>
                <div>
                  <span className="sa-stat-label">Moagem</span>
                  <strong>{activeMethod.grindLabel}</strong>
                </div>
              </div>

              <button
                type="button"
                className="sa-btn sa-btn--paper-primary sa-btn--full"
                onClick={handleAdd}
              >
                {justAdded
                  ? `Lata ${activeLot.name} adicionada à bandeja`
                  : `Adicionar Lata 250g à Bandeja (${formatAOA(activeLot.price250gAOA)})`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
