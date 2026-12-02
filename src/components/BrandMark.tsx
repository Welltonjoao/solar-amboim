import React, { useEffect, useRef } from 'react';

interface BrandMarkProps {
  size?: number;
  className?: string;
}

/**
 * Couture Solar Amboim Monogram ("SA"):
 * Interlaced calligraphic S (double-meaning aroma wisp & Arabica seam) + architectural A apex,
 * framed inside a slender botanical coffee-bean mandorla crest.
 */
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
  reducedMotion: boolean;
  onComplete: () => void;
}

/**
 * Minimalist Calligraphic Opening Curtain:
 * ONLY the 4 fluid strokes of the SA Monogram draw smoothly via WAAPI
 * before unveiling the live full-bleed 3D Hero.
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
      const t = window.setTimeout(onComplete, 140);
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

      const anim = el.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], {
        duration: 480,
        delay: 40 + idx * 105,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      });
      animations.push(anim);
    });

    const fadeTimer = window.setTimeout(() => {
      const exitAnim = curtain.animate(
        [
          { opacity: 1, transform: 'scale(1)' },
          { opacity: 0, transform: 'scale(1.03)' },
        ],
        {
          duration: 320,
          easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
          fill: 'forwards',
        }
      );
      exitAnim.onfinish = () => onComplete();
    }, 820);

    return () => {
      window.clearTimeout(fadeTimer);
      animations.forEach((a) => a.cancel());
    };
  }, [visible, reducedMotion, onComplete]);

  if (!visible) return null;

  return (
    <div ref={curtainRef} className="sa-preloader" role="status" aria-label="A abrir Solar Amboim">
      <svg
        ref={svgRef}
        width="108"
        height="108"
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
    </div>
  );
};
