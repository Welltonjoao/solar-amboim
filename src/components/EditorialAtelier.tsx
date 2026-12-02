import React from 'react';

export const EditorialAtelier: React.FC = () => {
  return (
    <section id="atelier" className="sa-band sa-band--paper">
      <div className="sa-wrap">
        <div className="sa-section-head sa-phi-split">
          <div>
            <p className="sa-eyebrow">Atelier em Miramar</p>
            <h2 className="sa-h2">Travertino, latão escovado e tambor de fogo lento</h2>
          </div>
          <p className="sa-lead">
            Uma casa desenhada para o silêncio da primeira extração do dia. O tambor de torra opera
            à vista atrás do pórtico de latão enquanto a luz da manhã desenha o balcão.
          </p>
        </div>

        {/* Pure Golden Ratio 61.8% / 38.2% Photographic Mosaic (ZERO overlays on photos!) */}
        <div className="sa-atelier-phi">
          <div className="sa-photo-frame sa-photo-frame--major sa-reveal">
            <img
              src="/images/atelier-interior.jpg"
              alt="Interior arquitetónico da Solar Amboim com balcão em travertino, máquina de espresso em latão e sala de torrefação ao fundo"
              loading="lazy"
              decoding="async"
            />
          </div>

          <div className="sa-atelier-minor">
            <div className="sa-photo-frame sa-photo-frame--4x3 sa-reveal">
              <img
                src="/images/roaster-drum.jpg"
                alt="Tabuleiro de arrefecimento em ferro fundido e cobre com grãos Arábica recém-torrados"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="sa-photo-frame sa-photo-frame--4x3 sa-reveal">
              <img
                src="/images/pour-over-pastry.jpg"
                alt="Jarra V60 em vidro, chávena artesanal fumegante e croissant folhado sobre calcário"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
