# PROJECT MEMORY — Solar Amboim v2.0 (Living Architecture Log)

## Estado Atual (v2.0 — Revisão Radical de Performance & Direção de Arte)
- **Projeto:** Solar Amboim — Torrefação & Cafetaria de Especialidade (Experiência 3D Full-Bleed em Luanda).
- **Stack:** Node.js (Vite 5 + React 18 + TypeScript + Three.js / React Three Fiber + Drei) + Blender 5.3 Python PBR Pipeline.
- **Repositório GitHub:** `Welltonjoao/solar-amboim`
- **Produção Vercel:** `https://solar-amboim.vercel.app`

## Evolução v1.0 → v2.0 (Decisões Técnicas & Porquês)
1. **Eliminação Total de Lag (60 FPS reais mesmo em GPU integrada):**
   - *Problema v1.0:* `<EffectComposer>` (Bloom mipmapBlur + MSAA 4x), `<ContactShadows>` sem `frames={1}` (renderizando 2× extras a 60fps), `shadows` 1024px em tempo real, dois `<Canvas>` WebGL ativos simultaneamente, `Lenis` e 23.184 polígonos base (75k+ com 42 instâncias).
   - *Resolução v2.0:* Zero pós-processamento pesado, zero real-time shadow maps, sombra radial baked de 1 único quad (`0.01ms`), `<Environment resolution={128} frames={1}>`, `dpr={[1, 1.5]}`, pausa automática de GPU via `IntersectionObserver` (`frameloop={inView ? 'always' : 'never'}`), remoção de `Lenis` e otimização dos **10 modelos Blender 5.3** para **`9.620` polígonos totais (`623,1 KB`)**.
2. **Hero Full-Bleed Unificada & Troca Surpresa `←` / `→`:**
   - *Porquê:* Em vez de dividir a Hero em texto à esquerda e caixa 3D à direita com botões exagerados, toda a Hero (`100svh`) é um único palco 3D unificado com o copo centralizado sobre tipografia monumental (`CACAU` / `CANELA` / `TANGERINA`) e apenas duas setas minimalistas `←` e `→` — o visitante descobre o sabor de surpresa.
3. **Paletas Reativas ao Sabor + 6 Novos Ingredientes 3D Blender:**
   - **Cacau Amboim (`#1E0F0A` Mogno & `#E8A456` Âmbar):** Grãos Arábica (`coffee-bean.glb`) + Quadrados de Cacau 80% chanfrados (`cocoa-piece.glb`).
   - **Seda & Canela (`#E8D9C4` Sândalo Creme & `#8E3F1A` Terracota):** Paus de Canela enrolados (`cinnamon-stick.glb`) + Estrelas de Anis de 8 pontas (`star-anise.glb`).
   - **Âmbar Tangerina (`#0E241C` Verde Botânico Gabela & `#EF7E32` Tangerina):** Rodelas de Tangerina 3D de 9 gomos (`citrus-slice.glb`) + Cubos de Gelo (`ice-cube.glb`) + Folhas Botânicas (`botanical-leaf.glb`).
4. **Novo Monograma Couture `SA` + Proporção Áurea (`φ = 1.618`):**
   - Substituído o símbolo circular simples por um monograma `SA` caligráfico em mandorla botânica (4 traços WAAPI).
   - Escala tipográfica e espaçamento Fibonacci (`8/13/21/34/55/89/144 px`) gerados via `organic-design-tools/golden-scale.mjs` e grelhas `1.618fr : 1fr` (`61,8% / 38,2%`) em toda a página.
