import React from 'react';

export const EditorialAtelier: React.FC = () => {
  return (
    <section id="atelier" className="sa-band sa-band--paper">
      <div className="sa-wrap">
        <div className="sa-section-head">
          <div>
            <p className="sa-eyebrow">Arquitetura & Torrefação</p>
            <h2 className="sa-h2">Travertino esculpido, latão envelhecido e fogo lento</h2>
          </div>
          <p className="sa-lead">
            A casa Solar Amboim em Miramar foi desenhada como um atelier silencioso: o tambor de
            torra trabalha atrás de um pórtico de latão e vidro, enquanto a luz da manhã atravessa o
            balcão monolítico de travertino.
          </p>
        </div>

        {/* Full-width Architectural Hero Spread (ZERO overlays on photo!) */}
        <div className="sa-atelier-hero sa-reveal">
          <div className="sa-photo-frame sa-photo-frame--wide">
            <img
              src="/images/atelier-interior.jpg"
              alt="Interior arquitetónico da cafetaria Solar Amboim com balcão monolítico em travertino, máquina de espresso em latão escovado e sala de torrefação ao fundo"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>

        {/* Asymmetric 2-Column Craft Pair */}
        <div className="sa-atelier-pair">
          <div className="sa-atelier-card sa-reveal">
            <div className="sa-photo-frame sa-photo-frame--4x3">
              <img
                src="/images/roaster-drum.jpg"
                alt="Tabuleiro de arrefecimento em ferro fundido e cobre repleto de grãos de café Arábica recém-torrados"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="sa-atelier-copy">
              <span className="sa-mono sa-atelier-index">03.1 / TORREFAÇÃO DIÁRIA</span>
              <h3 className="sa-h3">Arrefecimento imediato em tambor de ferro</h3>
              <p className="sa-body-text">
                Cada lote de 12 kg é monitorizado grau a grau até ao primeiro estalo e arrefecido em
                menos de quatro minutos para fixar os óleos aromáticos na película do grão.
              </p>
            </div>
          </div>

          <div className="sa-atelier-card sa-reveal">
            <div className="sa-photo-frame sa-photo-frame--4x3">
              <img
                src="/images/pour-over-pastry.jpg"
                alt="Jarra V60 em vidro borossilicato, chávena de grés artesanal com café fumegante e croissant folhado dourado sobre pedra calcária"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="sa-atelier-copy">
              <span className="sa-mono sa-atelier-index">03.2 / MESA DE PROVA</span>
              <h3 className="sa-h3">Filtrados lentos e folhados de 48 horas</h3>
              <p className="sa-body-text">
                Acompanhamos as extrações manuais em V60 e Chemex com pastelaria laminada de
                fermentação natural, assada em pequenas fornadas às 07:00 e às 11:00.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
