# PROJECT MEMORY — Solar Amboim v3.0 (Living Architecture Log)

## Estado Atual (v3.0 — Nível Organic / Paridade Total Desktop & Mobile)
- **Projeto:** Solar Amboim — Torrefação & Cafetaria de Especialidade em Luanda.
- **Stack:** Vite 5 + React 18 + TypeScript + Three.js (`@react-three/fiber`, `@react-three/drei`) + Blender 5.3 PBR Python Pipeline (`622,4 KB` totais nos 10 modelos).
- **Repositório GitHub:** `Welltonjoao/solar-amboim`
- **Produção Vercel:** `https://solar-amboim.vercel.app`

## Evolução v2.0 → v3.0 (Correções Visuais & Elevação de Experiência)
1. **Colher 100% Assente sobre o Pires (Zero Interseção no Blender 5.3):**
   - Verificação matemática vértice-a-vértice em `scripts/build-blender-assets.py` garantindo folga `z >= z_saucer(r) + 0.008` em todos os vértices da colher demitasse de latão.
2. **Sabor `Âmbar Tangerina` Elevado:**
   - Palhinha encurtada proporcionalmente em `coldbrew-glass.glb` (sem invadir o cabeçalho), líquido âmbar-conhaque luminoso, cubos de gelo cristalinos translúcidos (`opacity: 0.34–0.36`, zero cinzento opaco) e rodelas de tangerina enquadradas de frente/3/4 sem cruzar o texto.
3. **Secção de Origem & Lata 3D Aberta e Clara (`RoastConfigurator3D.tsx`):**
   - Removida a moldura retangular fechada à volta da lata; palco aberto com curvas topográficas angolanas, grãos desfocados em profundidade (`FloatingCoffeeField.tsx`), seletor limpo de 3 altitudes, barra de intensidade em 3 níveis e texto conciso sem sobrecarga.
4. **Carta Interativa & Comanda de Balcão + Fundo Vivo (`MenuCounter.tsx`):**
   - Grãos de café em bokeh deslocando-se com scroll (`animation-timeline: view()`, zero lag, `0` tells Genjutsu), cartões táteis com personalização de 1 toque (*Clássico / Leite de Aveia*, *Pouco / Extra Gelo*, *Grão / Moído*), Comanda de Barista picotada em desktop e **barra flutuante + sheet deslizante nativa no celular**.
5. **Fecho com Chave de Ouro (`ConciergeFooter.tsx`) & Swipe Mobile (`App.tsx`):**
   - Reserva interativa em 3 toques (Ritual → Sessão → Lugares) que gera um **Cartão de Convite de Colecionador numerado (`CONVITE SA-XXX`)** + **Rodapé Monumental `SOLAR AMBOIM`** de largura total com selo `engineered by Organic`.
   - Gestos de swipe horizontal (`onTouchStart`/`onTouchEnd`) na Hero 3D para rodar os sabores diretamente com o dedo no telemóvel.
