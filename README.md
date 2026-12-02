# Solar Amboim — Torrefação & Cafetaria de Especialidade (3D Interactive Web Experience)

Experiência web flagship construída em **Node.js (Vite + React 18 + TypeScript + Three.js / React Three Fiber + Drei + Postprocessing + Lenis)** com ativos 3D PBR esculpidos em **Blender 5.3** (`public/models/*.glb`).

## Destaques Técnicos & Artísticos
- **4 Ativos 3D PBR Esculpidos em Blender 5.3** (`scripts/build-blender-assets.py`):
  - `espresso-vessel.glb` (14.736 polígonos): chávena tulipa de parede espessa, asa ergonómica em curva Bezier 3D, pires com anel embutido em latão, menisco de crema procedural com troca ao vivo para Flat White Rosetta e colher demitasse em latão.
  - `coldbrew-glass.glb` (4.914 polígonos): copo de cristal ótico com 24 estrias verticais, base espessa, líquido âmbar, 3 cubos de gelo chanfrados, base de nogueira fumada com aro em latão e palhinha em latão.
  - `coffee-bean.glb` (1.232 polígonos): grão Arábica anatómico com fenda ventral sinuosa em S, instanciado 42× num único `InstancedMesh` reativo ao scroll, à velocidade de scroll e ao cursor.
  - `roaster-tin.glb` (2.302 polígonos): lata hermética de 250 g com tampa escalonada em latão, válvula de desgaseificação e cinta UV mapeada para pintura dinâmica em `CanvasTexture`.
- **Coreografia 3D Interativa**:
  - Transição orbital 360° entre bebidas (*Espresso Amboim*, *Flat White Seda*, *Cold Brew Âmbar*) com adaptação de temperatura de luz de estúdio e explosão cinética dos grãos.
  - Laboratório de Torra 3D com rótulo dinâmico na lata de 250 g e Calculadora de Extração (`14g–48g`) ligada à Bandeja do Balcão em tempo real.
- **Design System & Qualidade**:
  - Referências reais Awwwards SOTD/HM (*Agrumea Farm*, *Rye Island Roastery*, *Apocalypse Coffee Roasters*).
  - Abertura caligráfica minimalista via WAAPI, contraste WCAG AA/AAA verificado, modo *Noite de Torra* / *Pergaminho Solar*, controlo explícito de animações, `design-system.html` interativo e `404.html` criativo.

## Execução Local
```bash
npm install
npm run dev
# Reconstruir modelos 3D PBR a partir do Blender 5.3:
npm run blender:assets
# Build de produção:
npm run build
```

---
*engineered by [Organic](https://www.organicmidia.art/)*
