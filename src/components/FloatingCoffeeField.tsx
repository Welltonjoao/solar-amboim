import React from 'react';

interface FloatingCoffeeFieldProps {
  variant?: 'dark' | 'light';
}

interface BeanSpec {
  left: string;
  top: string;
  size: number;
  rot: number;
  blur: number;
  opacity: number;
  dur: string;
  delay: string;
}

const BEANS: BeanSpec[] = [
  { left: '5%', top: '12%', size: 44, rot: 22, blur: 4.5, opacity: 0.22, dur: '14s', delay: '0s' },
  { left: '88%', top: '16%', size: 54, rot: -34, blur: 5.5, opacity: 0.18, dur: '17s', delay: '-4s' },
  { left: '14%', top: '62%', size: 32, rot: 68, blur: 2.2, opacity: 0.26, dur: '12s', delay: '-2s' },
  { left: '92%', top: '58%', size: 38, rot: -18, blur: 3.0, opacity: 0.24, dur: '15s', delay: '-7s' },
  { left: '48%', top: '8%', size: 28, rot: 45, blur: 3.5, opacity: 0.16, dur: '16s', delay: '-9s' },
  { left: '76%', top: '84%', size: 46, rot: 112, blur: 5.0, opacity: 0.19, dur: '18s', delay: '-5s' },
  { left: '24%', top: '86%', size: 34, rot: -54, blur: 2.8, opacity: 0.21, dur: '13s', delay: '-3s' },
];

/**
 * Zero-lag Depth-of-Field Bokeh Coffee Bean Backdrop.
 * Pure GPU-composited transforms (0 WebGL cost, crisp organic ambiance across desktop & mobile).
 */
export const FloatingCoffeeField: React.FC<FloatingCoffeeFieldProps> = ({ variant = 'dark' }) => {
  const fill = variant === 'light' ? '#5C331D' : '#B97842';
  const cleft = variant === 'light' ? '#2A140A' : '#1E0E08';

  return (
    <div className="sa-bokeh-field" aria-hidden="true">
      {BEANS.map((b, idx) => (
        <svg
          key={idx}
          className="sa-bokeh-bean"
          width={b.size}
          height={Math.round(b.size * 1.32)}
          viewBox="0 0 40 54"
          fill="none"
          style={
            {
              left: b.left,
              top: b.top,
              opacity: b.opacity,
              filter: `blur(${b.blur}px)`,
              '--bean-rot': `${b.rot}deg`,
              '--bean-dur': b.dur,
              '--bean-delay': b.delay,
            } as React.CSSProperties
          }
        >
          <ellipse cx="20" cy="27" rx="17" ry="24" fill={fill} />
          <path
            d="M21 5 C15 16, 26 36, 19 49"
            stroke={cleft}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
      ))}
    </div>
  );
};
