import React, { useState } from 'react';
import { Check, MapPin, Clock, Sparkles } from 'lucide-react';
import { BrandMark } from './BrandMark';

interface ConciergeFooterProps {
  theme: 'dark' | 'light';
  reducedMotion: boolean;
  onToggleTheme: () => void;
  onToggleMotion: () => void;
  onReplayIntro: () => void;
}

export const ConciergeFooter: React.FC<ConciergeFooterProps> = ({
  theme,
  reducedMotion,
  onToggleTheme,
  onToggleMotion,
  onReplayIntro,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [experience, setExperience] = useState('Mesa de Prova Guiada (Cupping)');
  const [guests, setGuests] = useState('2 pessoas');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setSubmitted(true);
  };

  return (
    <>
      <section id="reservas" className="sa-band sa-band--paper">
        <div className="sa-wrap">
          <div className="sa-booking-grid">
            <div className="sa-booking-info">
              <p className="sa-eyebrow">Visita & Mesa de Prova</p>
              <h2 className="sa-h2">Reserve uma prova comentada com o nosso mestre de torra</h2>
              <p className="sa-lead">
                Todas as sextas e sábados abrimos a sala de prova para sessões íntimas de 45
                minutos comparando três altitudes angolanas lado a lado.
              </p>

              <div className="sa-visit-facts">
                <div className="sa-visit-fact">
                  <MapPin size={18} />
                  <div>
                    <strong>Casa Solar Amboim</strong>
                    <span>Rua da Missão, Miramar, Luanda</span>
                  </div>
                </div>
                <div className="sa-visit-fact">
                  <Clock size={18} />
                  <div>
                    <strong>Horário de Abertura</strong>
                    <span>Segunda a Sábado 07:00 às 20:00 / Domingo 08:30 às 18:00</span>
                  </div>
                </div>
                <div className="sa-visit-fact">
                  <Sparkles size={18} />
                  <div>
                    <strong>Contacto Editorial</strong>
                    <span className="sa-mono">mesa@solaramboim.example</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="sa-booking-form-wrap">
              {submitted ? (
                <div className="sa-booking-done" role="status">
                  <div className="sa-booking-done-icon">
                    <Check size={20} />
                  </div>
                  <h3 className="sa-h3">Pré-reserva registada para {name}</h3>
                  <p className="sa-body-text">
                    Recebemos o seu pedido de <strong>{experience}</strong> ({guests}). Esta é uma
                    experiência demonstrativa da casa fictícia Solar Amboim.
                  </p>
                  <button
                    type="button"
                    className="sa-btn sa-btn--paper-primary"
                    onClick={() => {
                      setSubmitted(false);
                      setName('');
                      setEmail('');
                    }}
                  >
                    Fazer nova marcação
                  </button>
                </div>
              ) : (
                <form className="sa-form" onSubmit={handleSubmit}>
                  <div className="sa-field">
                    <label htmlFor="sa-name">Nome completo</label>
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

                  <div className="sa-field-row">
                    <div className="sa-field">
                      <label htmlFor="sa-exp">Experiência</label>
                      <select
                        id="sa-exp"
                        value={experience}
                        onChange={(e) => setExperience(e.target.value)}
                      >
                        <option>Mesa de Prova Guiada (Cupping)</option>
                        <option>Mesa no Balcão de Travertino</option>
                        <option>Visita à Torrefação + Lote 250g</option>
                      </select>
                    </div>

                    <div className="sa-field">
                      <label htmlFor="sa-guests">Lugares</label>
                      <select
                        id="sa-guests"
                        value={guests}
                        onChange={(e) => setGuests(e.target.value)}
                      >
                        <option>1 pessoa</option>
                        <option>2 pessoas</option>
                        <option>4 pessoas</option>
                        <option>6 pessoas (Sala Privada)</option>
                      </select>
                    </div>
                  </div>

                  <button type="submit" className="sa-btn sa-btn--paper-primary sa-btn--full">
                    Confirmar Pré-Reserva
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      <footer className="sa-footer">
        <div className="sa-wrap">
          <div className="sa-footer-top">
            <div className="sa-footer-brand">
              <div className="sa-footer-brand-row">
                <BrandMark size={36} />
                <div>
                  <strong className="sa-footer-title">Solar Amboim</strong>
                  <span className="sa-footer-sub">Torrefação & Cafetaria de Especialidade</span>
                </div>
              </div>
              <p className="sa-footer-note">
                Marca conceptual de cafetaria de especialidade construída com modelos 3D PBR
                esculpidos em Blender 5.3 e renderização em tempo real em Three.js.
              </p>
            </div>

            <div className="sa-footer-controls">
              <span className="sa-eyebrow-sm">Controlos & Documentação</span>
              <div className="sa-footer-btn-group">
                <button type="button" className="sa-footer-ctrl" onClick={onToggleTheme}>
                  {theme === 'dark' ? 'Modo Pergaminho' : 'Noite de Torra'}
                </button>
                <button type="button" className="sa-footer-ctrl" onClick={onToggleMotion}>
                  {reducedMotion ? 'Ativar animações 3D' : 'Reduzir animações'}
                </button>
                <button type="button" className="sa-footer-ctrl" onClick={onReplayIntro}>
                  Rever abertura
                </button>
                <a href="/design-system.html" className="sa-footer-ctrl">
                  Design System
                </a>
                <a href="/404.html" className="sa-footer-ctrl">
                  Página 404
                </a>
              </div>
            </div>
          </div>

          <div className="sa-footer-bottom">
            <span className="sa-mono">SOLAR AMBOIM LUANDA / PROJETO CONCEPTUAL 3D</span>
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
