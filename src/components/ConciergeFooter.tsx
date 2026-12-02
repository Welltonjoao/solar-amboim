import React, { useState } from 'react';
import { Check, MapPin, Clock, Sparkles } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { FloatingCoffeeField } from './FloatingCoffeeField';

interface ConciergeFooterProps {
  reducedMotion: boolean;
  onToggleMotion: () => void;
  onReplayIntro: () => void;
}

const RITUALS = [
  { id: 'degustacao', title: 'Degustação 3 Altitudes', meta: '45 min / Guiada' },
  { id: 'balcao', title: 'Balcão de Travertino', meta: 'Extração à frente' },
  { id: 'torra', title: 'Visita à Torrefação', meta: 'Inclui Lata 250g' },
];

const SLOTS = ['Sex 16:00', 'Sex 18:00', 'Sáb 10:00', 'Sáb 15:00'];
const GUESTS = ['1', '2', '4', '6'];

export const ConciergeFooter: React.FC<ConciergeFooterProps> = ({
  reducedMotion,
  onToggleMotion,
  onReplayIntro,
}) => {
  const [ritual, setRitual] = useState(RITUALS[0].title);
  const [slot, setSlot] = useState(SLOTS[1]);
  const [guests, setGuests] = useState('2');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [passCode, setPassCode] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setPassCode(`SA-${Math.floor(100 + Math.random() * 899)}`);
  };

  return (
    <>
      {/* GRAND FINALE: GOLDEN-KEY INTERACTIVE TASTING INVITATION */}
      <section id="reservas" className="sa-band sa-band--dark sa-finale">
        <FloatingCoffeeField variant="dark" />

        <div className="sa-wrap">
          <div className="sa-finale-head">
            <p className="sa-eyebrow">Mesa Privada / Miramar</p>
            <h2 className="sa-h2 sa-h2--center">Reserve o seu lugar à mesa do mestre de torra</h2>
          </div>

          <div className="sa-invite-stage sa-phi-split">
            {/* Left Interactive 3-Tap Concierge */}
            <div className="sa-invite-builder">
              {passCode ? (
                <div className="sa-collector-pass" role="status">
                  <div className="sa-pass-top">
                    <BrandMark size={40} />
                    <div>
                      <span className="sa-mono sa-pass-code">CONVITE {passCode}</span>
                      <strong>Solar Amboim / Miramar</strong>
                    </div>
                  </div>

                  <div className="sa-pass-body">
                    <div className="sa-pass-confirm-row">
                      <Check size={16} />
                      <span>Mesa reservada para {name}</span>
                    </div>
                    <div className="sa-pass-grid">
                      <div>
                        <span className="sa-mono sa-pass-lbl">RITUAL</span>
                        <strong>{ritual}</strong>
                      </div>
                      <div>
                        <span className="sa-mono sa-pass-lbl">SESSÃO</span>
                        <strong className="sa-mono">{slot}</strong>
                      </div>
                      <div>
                        <span className="sa-mono sa-pass-lbl">LUGARES</span>
                        <strong className="sa-mono">{guests} pessoas</strong>
                      </div>
                    </div>
                  </div>

                  <div className="sa-pass-foot">
                    <span className="sa-mono">RUA DA MISSÃO, MIRAMAR, LUANDA</span>
                    <button
                      type="button"
                      className="sa-text-link"
                      onClick={() => {
                        setPassCode(null);
                        setName('');
                        setEmail('');
                      }}
                    >
                      Alterar convite
                    </button>
                  </div>
                </div>
              ) : (
                <form className="sa-invite-form" onSubmit={handleSubmit}>
                  <div className="sa-step-block">
                    <span className="sa-mono sa-step-lbl">Escolha o ritual</span>
                    <div className="sa-ritual-grid">
                      {RITUALS.map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          className={`sa-ritual-card ${ritual === r.title ? 'is-active' : ''}`}
                          onClick={() => setRitual(r.title)}
                        >
                          <strong>{r.title}</strong>
                          <span className="sa-mono">{r.meta}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="sa-step-row">
                    <div className="sa-step-block">
                      <span className="sa-mono sa-step-lbl">Sessão</span>
                      <div className="sa-slot-pills">
                        {SLOTS.map((s) => (
                          <button
                            key={s}
                            type="button"
                            className={`sa-slot-pill ${slot === s ? 'is-active' : ''}`}
                            onClick={() => setSlot(s)}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="sa-step-block">
                      <span className="sa-mono sa-step-lbl">Lugares</span>
                      <div className="sa-slot-pills">
                        {GUESTS.map((g) => (
                          <button
                            key={g}
                            type="button"
                            className={`sa-slot-pill ${guests === g ? 'is-active' : ''}`}
                            onClick={() => setGuests(g)}
                          >
                            {g}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="sa-field-row">
                    <div className="sa-field">
                      <label htmlFor="sa-name">O seu nome</label>
                      <input
                        id="sa-name"
                        type="text"
                        required
                        minLength={2}
                        placeholder="Ex.: Helena Kiluanje"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </div>
                    <div className="sa-field">
                      <label htmlFor="sa-email">Correio eletrónico</label>
                      <input
                        id="sa-email"
                        type="email"
                        required
                        placeholder="helena@dominio.example"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  <button type="submit" className="sa-btn sa-btn--primary sa-btn--full">
                    Emitir Convite de Mesa ({slot})
                  </button>
                </form>
              )}
            </div>

            {/* Right Live Preview / House Card */}
            <aside className="sa-house-card">
              <div className="sa-house-photo">
                <img
                  src="/images/pour-over-pastry.jpg"
                  alt="Mesa de prova Solar Amboim com extração V60 e pastelaria artesanal"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="sa-house-meta">
                <div className="sa-visit-fact">
                  <MapPin size={16} />
                  <div>
                    <strong>Casa Solar Amboim</strong>
                    <span>Rua da Missão, Miramar, Luanda</span>
                  </div>
                </div>
                <div className="sa-visit-fact">
                  <Clock size={16} />
                  <div>
                    <strong>Aberto Todos os Dias</strong>
                    <span>Seg a Sáb 07:00 às 20:00 / Dom 08:30 às 18:00</span>
                  </div>
                </div>
                <div className="sa-visit-fact">
                  <Sparkles size={16} />
                  <div>
                    <strong>Contacto Direto</strong>
                    <span className="sa-mono">mesa@solaramboim.example</span>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* MONUMENTAL COUTURE CLOSING FOOTER */}
      <footer className="sa-footer">
        <div className="sa-wrap">
          <div className="sa-footer-monument" aria-hidden="true">
            SOLAR AMBOIM
          </div>

          <div className="sa-footer-bar">
            <div className="sa-footer-brand-mini">
              <BrandMark size={30} />
              <span className="sa-mono">MIRAMAR, LUANDA / ORIGEM KWANZA SUL</span>
            </div>

            <div className="sa-footer-btn-group">
              <button type="button" className="sa-footer-ctrl" onClick={onToggleMotion}>
                {reducedMotion ? 'Ativar 3D' : 'Reduzir animações'}
              </button>
              <button type="button" className="sa-footer-ctrl" onClick={onReplayIntro}>
                Rever abertura
              </button>
              <a href="/design-system.html" className="sa-footer-ctrl">
                Design System
              </a>
              <a href="/404.html" className="sa-footer-ctrl">
                404
              </a>
            </div>

            <a
              href="https://www.organicmidia.art/"
              target="_blank"
              rel="noopener noreferrer"
              className="sa-organic-seal"
            >
              engineered by <strong>Organic</strong>
            </a>
          </div>
        </div>
      </footer>
    </>
  );
};
