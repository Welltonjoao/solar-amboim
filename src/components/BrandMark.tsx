import React, { useEffect, useRef, useState } from 'react';
import { useProgress } from '@react-three/drei';

interface BrandMarkProps {
  size?: number;
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ size = 38, className }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 96 96"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M48 10 C68 17, 77 34, 77 48 C77 62, 68 79, 48 86 C28 79, 19 62, 19 48 C19 34, 28 17, 48 10 Z"
      stroke="var(--accent)"
      strokeWidth="1.65"
    />
    <path
      d="M58 29 C54 21, 37 21, 34 31 C31 41, 60 44, 60 57 C60 67, 43 73, 33 65"
      stroke="currentColor"
      strokeWidth="2.8"
      strokeLinecap="round"
    />
    <path
      d="M35 68 L49 25 L63 68"
      stroke="var(--accent)"
      strokeWidth="2.0"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M40 54 Q49 48 58 54"
      stroke="var(--accent)"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
  </svg>
);

interface CalligraphicPreloaderProps {
  visible: boolean;
  sceneReady: boolean;
  reducedMotion: boolean;
  onComplete: () => void;
}

/**
 * 3D-Synchronized Calligraphic Preloader:
 * Draws the 4 SA monogram strokes via WAAPI AND holds cleanly until
 * ALL Hero 3D Blender GLB models finish loading & render their first frame
 * (with a safe 4.2s max cap so it can never hang).
 */
export const CalligraphicPreloader: React.FC<CalligraphicPreloaderProps> = ({
  visible,
  sceneReady,
  reducedMotion,
  onComplete,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const curtainRef = useRef<HTMLDivElement | null>(null);
  const { active, progress } = useProgress();
  const [drawDone, setDrawDone] = useState(false);
  const [forceReady, setForceReady] = useState(false);
  const exiting = useRef(false);

  useEffect(() => {
    if (!visible) return;
    exiting.current = false;
    setDrawDone(false);
    setForceReady(false);

    const safety = window.setTimeout(() => setForceReady(true), 4200);

    if (reducedMotion) {
      const t = window.setTimeout(() => setDrawDone(true), 220);
      return () => {
        window.clearTimeout(safety);
        window.clearTimeout(t);
      };
    }

    const svg = svgRef.current;
    if (!svg) return () => window.clearTimeout(safety);

    const strokes = Array.from(svg.querySelectorAll<SVGGeometryElement>('[data-stroke]'));
    const animations: Animation[] = [];

    strokes.forEach((el, idx) => {
      const len = Math.ceil(el.getTotalLength());
      el.style.strokeDasharray = `${len}`;
      el.style.strokeDashoffset = `${len}`;
      el.style.opacity = '1';

      const anim = el.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], {
        duration: 460,
        delay: 40 + idx * 100,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      });
      animations.push(anim);
    });

    const minTimer = window.setTimeout(() => setDrawDone(true), 820);
    return () => {
      window.clearTimeout(safety);
      window.clearTimeout(minTimer);
      animations.forEach((a) => a.cancel());
    };
  }, [visible, reducedMotion]);

  // Lift curtain ONLY once stroke draw finished AND 3D Hero is genuinely ready!
  useEffect(() => {
    if (!visible || exiting.current) return;
    const assetsReady = (sceneReady && !active) || forceReady;
    if (!drawDone || !assetsReady) return;

    exiting.current = true;
    const curtain = curtainRef.current;
    if (!curtain || reducedMotion) {
      onComplete();
      return;
    }

    const exitAnim = curtain.animate(
      [
        { opacity: 1, transform: 'scale(1)' },
        { opacity: 0, transform: 'scale(1.03)' },
      ],
      {
        duration: 340,
        easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
        fill: 'forwards',
      }
    );
    exitAnim.onfinish = () => onComplete();
  }, [visible, drawDone, sceneReady, active, forceReady, reducedMotion, onComplete]);

  if (!visible) return null;

  const pct = Math.min(100, Math.round(sceneReady && !active ? 100 : Math.max(progress, 12)));

  return (
    <div ref={curtainRef} className="sa-preloader" role="status" aria-label="A carregar experiência 3D Solar Amboim">
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.1rem' }}>
        <svg
          ref={svgRef}
          width="104"
          height="104"
          viewBox="0 0 96 96"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            data-stroke="1"
            d="M48 10 C68 17, 77 34, 77 48 C77 62, 68 79, 48 86 C28 79, 19 62, 19 48 C19 34, 28 17, 48 10 Z"
            stroke="#E8A456"
            strokeWidth="1.65"
            style={{ opacity: 0 }}
          />
          <path
            data-stroke="2"
            d="M58 29 C54 21, 37 21, 34 31 C31 41, 60 44, 60 57 C60 67, 43 73, 33 65"
            stroke="#FAF2E8"
            strokeWidth="2.8"
            strokeLinecap="round"
            style={{ opacity: 0 }}
          />
          <path
            data-stroke="3"
            d="M35 68 L49 25 L63 68"
            stroke="#E8A456"
            strokeWidth="2.0"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ opacity: 0 }}
          />
          <path
            data-stroke="4"
            d="M40 54 Q49 48 58 54"
            stroke="#E8A456"
            strokeWidth="1.7"
            strokeLinecap="round"
            style={{ opacity: 0 }}
          />
        </svg>
        <div style={{ width: 96, height: 2, background: 'rgba(250,242,232,0.14)', overflow: 'hidden', borderRadius: 2 }}>
          <div style={{ width: `${pct}%`, height: '100%', background: '#E8A456', transition: 'width 180ms ease' }} />
        </div>
      </div>
    </div>
  );
};
