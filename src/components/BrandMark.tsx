import React, { useEffect, useRef } from 'react';

interface BrandMarkProps {
  size?: number;
  className?: string;
}

/**
 * Bespoke Solar Amboim Emblem:
 * Geometric solar horizon arcs bisected by a crisp organic coffee-bean seam.
 */
export const BrandMark: React.FC<BrandMarkProps> = ({ size = 34, className }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 96 96"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle cx="48" cy="48" r="38" stroke="currentColor" strokeWidth="2.2" />
    <path
      d="M20 52 A28 28 0 0 1 76 52"
      stroke="var(--accent)"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M30 52 A18 18 0 0 1 66 52"
      stroke="var(--accent)"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <line
      x1="14"
      y1="52"
      x2="82"
      y2="52"
      stroke="var(--accent)"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M48 14 C39 31, 57 65, 48 82"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
    />
  </svg>
);

interface CalligraphicPreloaderProps {
  visible: boolean;
  reducedMotion: boolean;
  onComplete: () => void;
}

/**
 * Minimalist Calligraphic Opening Curtain:
 * ONLY the Solar Amboim emblem draws stroke-by-stroke cleanly via WAAPI
 * using exact path.getTotalLength() before unveiling the live 3D scene.
 */
export const CalligraphicPreloader: React.FC<CalligraphicPreloaderProps> = ({
  visible,
  reducedMotion,
  onComplete,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const curtainRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!visible) return;
    if (reducedMotion) {
      const t = window.setTimeout(onComplete, 180);
      return () => window.clearTimeout(t);
    }

    const svg = svgRef.current;
    const curtain = curtainRef.current;
    if (!svg || !curtain) return;

    const strokes = Array.from(svg.querySelectorAll<SVGGeometryElement>('[data-stroke]'));
    const animations: Animation[] = [];

    strokes.forEach((el, idx) => {
      const len = Math.ceil(el.getTotalLength());
      el.style.strokeDasharray = `${len}`;
      el.style.strokeDashoffset = `${len}`;
      el.style.opacity = '1';

      const anim = el.animate(
        [
          { strokeDashoffset: len },
          { strokeDashoffset: 0 },
        ],
        {
          duration: 540,
          delay: 70 + idx * 115,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'forwards',
        }
      );
      animations.push(anim);
    });

    const fadeTimer = window.setTimeout(() => {
      const exitAnim = curtain.animate(
        [
          { opacity: 1, transform: 'scale(1)' },
          { opacity: 0, transform: 'scale(1.02)' },
        ],
        {
          duration: 340,
          easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
          fill: 'forwards',
        }
      );
      exitAnim.onfinish = () => onComplete();
    }, 920);

    return () => {
      window.clearTimeout(fadeTimer);
      animations.forEach((a) => a.cancel());
    };
  }, [visible, reducedMotion, onComplete]);

  if (!visible) return null;

  return (
    <div
      ref={curtainRef}
      className="sa-preloader"
      role="status"
      aria-label="A abrir Solar Amboim"
    >
      <svg
        ref={svgRef}
        width="104"
        height="104"
        viewBox="0 0 96 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle
          data-stroke="1"
          cx="48"
          cy="48"
          r="38"
          stroke="#F5EFE6"
          strokeWidth="2.1"
          style={{ opacity: 0 }}
        />
        <line
          data-stroke="2"
          x1="14"
          y1="52"
          x2="82"
          y2="52"
          stroke="#D49B54"
          strokeWidth="1.6"
          strokeLinecap="round"
          style={{ opacity: 0 }}
        />
        <path
          data-stroke="3"
          d="M20 52 A28 28 0 0 1 76 52"
          stroke="#D49B54"
          strokeWidth="2"
          strokeLinecap="round"
          style={{ opacity: 0 }}
        />
        <path
          data-stroke="4"
          d="M30 52 A18 18 0 0 1 66 52"
          stroke="#D49B54"
          strokeWidth="1.8"
          strokeLinecap="round"
          style={{ opacity: 0 }}
        />
        <path
          data-stroke="5"
          d="M48 14 C39 31, 57 65, 48 82"
          stroke="#F5EFE6"
          strokeWidth="2.5"
          strokeLinecap="round"
          style={{ opacity: 0 }}
        />
      </svg>
    </div>
  );
};
