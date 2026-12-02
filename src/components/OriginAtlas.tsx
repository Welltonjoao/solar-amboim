import React, { useState } from 'react';

interface RegionData {
  id: string;
  name: string;
  province: string;
  altitude: string;
  harvest: string;
  soil: string;
  varietal: string;
  rainfall: string;
  summary: string;
  peakY: number; // SVG elevation visual peak
  contourPath: string;
}

const REGIONS: RegionData[] = [
  {
    id: 'amboim',
    name: 'Planalto do Amboim',
    province: 'Kwanza Sul',
    altitude: '1.280 m',
    harvest: 'Junho a Setembro',
    soil: 'Argiloso vulcânico profundo',
    varietal: 'Arábica Bourbon & Catuaí',
    rainfall: '1.450 mm / ano',
    summary:
      'Encostas envoltas em cacimbo matinal que abrandam a maturação da cereja, concentrando açúcares complexos de caramelo e frutos de caroço.',
    peakY: 42,
    contourPath: 'M 0 185 C 90 175, 170 115, 275 56 C 350 18, 435 45, 520 98 C 600 146, 680 165, 760 185',
  },
  {
    id: 'gabela',
    name: 'Serra da Gabela',
    province: 'Kwanza Sul',
    altitude: '1.150 m',
    harvest: 'Maio a Agosto',
    soil: 'Floresta húmida de sombra natural',
    varietal: 'Arábica & Amboim Seleto',
    rainfall: '1.380 mm / ano',
    summary:
      'Cultivado sob copa de árvores nativas centenárias. A proteção solar filtrada cria uma acidez cítrica luminosa com aroma de flor de laranjeira.',
    peakY: 66,
    contourPath: 'M 0 185 C 110 160, 210 130, 320 76 C 415 36, 485 78, 575 112 C 645 140, 700 170, 760 185',
  },
  {
    id: 'uige',
    name: 'Terras Altas do Uíge',
    province: 'Uíge',
    altitude: '980 m',
    harvest: 'Julho a Outubro',
    soil: 'Laterítico rico em minerais',
    varietal: 'Robusta Fino de Especialidade',
    rainfall: '1.620 mm / ano',
    summary:
      'Selecionado grão a grão em colheita tardia para atingir estrutura de crema inigualável, notas de cacau negro e especiarias quentes.',
    peakY: 94,
    contourPath: 'M 0 185 C 100 178, 180 142, 290 112 C 390 84, 470 90, 565 128 C 645 158, 705 174, 760 185',
  },
];

export const OriginAtlas: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('amboim');
  const active = REGIONS.find((r) => r.id === selectedId) ?? REGIONS[0];

  return (
    <section id="origem" className="sa-band sa-band--dark">
      <div className="sa-wrap">
        <div className="sa-section-head">
          <div>
            <p className="sa-eyebrow">Atlas de Origem</p>
            <h2 className="sa-h2">Três altitudes angolanas, colheita direta em fazenda</h2>
          </div>
          <p className="sa-lead">
            Trabalhamos em relação direta com pequenos produtores familiares no Kwanza Sul e no
            Uíge. Explore o perfil altimétrico de cada terroir.
          </p>
        </div>

        <div className="sa-atlas-grid">
          <div className="sa-atlas-tabs" role="tablist" aria-label="Regiões produtoras">
            {REGIONS.map((reg) => {
              const isSelected = reg.id === active.id;
              return (
                <button
                  key={reg.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`sa-atlas-tab ${isSelected ? 'is-active' : ''}`}
                  onClick={() => setSelectedId(reg.id)}
                >
                  <div>
                    <span className="sa-mono sa-atlas-prov">{reg.province}</span>
                    <strong className="sa-atlas-name">{reg.name}</strong>
                  </div>
                  <span className="sa-mono sa-atlas-alt">{reg.altitude}</span>
                </button>
              );
            })}
          </div>

          <div className="sa-atlas-panel">
            {/* Dynamic Architectural SVG Topographic Elevation Profile */}
            <div className="sa-elevation-box">
              <div className="sa-elevation-head">
                <span className="sa-mono">PERFIL ALTIMÉTRICO / {active.name.toUpperCase()}</span>
                <span className="sa-mono sa-accent-text">{active.altitude}</span>
              </div>
              <svg
                viewBox="0 0 760 210"
                className="sa-elevation-svg"
                role="img"
                aria-label={`Curva altimétrica de ${active.name} a ${active.altitude}`}
              >
                {/* Horizontal altitude gridlines */}
                {[45, 95, 145, 185].map((y, idx) => (
                  <g key={y}>
                    <line
                      x1="0"
                      y1={y}
                      x2="760"
                      y2={y}
                      stroke="rgba(245, 239, 230, 0.1)"
                      strokeDasharray={idx === 3 ? undefined : '4 6'}
                    />
                  </g>
                ))}

                {/* Filled terrain silhouette */}
                <path
                  d={`${active.contourPath} L 760 210 L 0 210 Z`}
                  fill="url(#saTerrainGrad)"
                  className="sa-terrain-transition"
                />

                {/* Crisp copper ridgeline */}
                <path
                  d={active.contourPath}
                  fill="none"
                  stroke="#D49B54"
                  strokeWidth="2.5"
                  className="sa-terrain-transition"
                />

                {/* Peak altitude marker */}
                <line
                  x1="365"
                  y1={active.peakY}
                  x2="365"
                  y2="185"
                  stroke="rgba(212, 155, 84, 0.45)"
                  strokeDasharray="3 4"
                />
                <circle cx="365" cy={active.peakY} r="5.5" fill="#D49B54" />
                <circle cx="365" cy={active.peakY} r="11" fill="none" stroke="#D49B54" strokeOpacity="0.4" />

                <defs>
                  <linearGradient id="saTerrainGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#D49B54" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#D49B54" stopOpacity="0.01" />
                  </linearGradient>
                </defs>
              </svg>
            </div>

            <p className="sa-atlas-summary">{active.summary}</p>

            <div className="sa-atlas-specs">
              <div>
                <span className="sa-stat-label">Variedade</span>
                <strong>{active.varietal}</strong>
              </div>
              <div>
                <span className="sa-stat-label">Colheita</span>
                <strong>{active.harvest}</strong>
              </div>
              <div>
                <span className="sa-stat-label">Solo</span>
                <strong>{active.soil}</strong>
              </div>
              <div>
                <span className="sa-stat-label">Pluviosidade</span>
                <strong className="sa-mono">{active.rainfall}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
