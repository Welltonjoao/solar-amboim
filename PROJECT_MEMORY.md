# PROJECT MEMORY — Solar Amboim (Living Architecture Log)

## Estado Atual
- **Projeto:** Solar Amboim — Torrefação & Cafetaria de Especialidade (Marca conceptual flagship 3D em Luanda, origem Kwanza Sul & Uíge).
- **Stack:** Vite 5 + React 18 + TypeScript + Three.js (`@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`) + Lenis + Blender 5.3 headless Python PBR pipeline.
- **Repositório GitHub:** `Welltonjoao/solar-amboim`
- **Produção Vercel:** `https://solar-amboim.vercel.app`

## Decisões Técnicas & Porquês
1. **Modelagem Real em Blender 5.3 (`scripts/build-blender-assets.py`):**
   - *Porquê:* Primitivas genéricas de Three.js não atingem realismo fotográfico nem espessura física convincente. Todos os 4 modelos (chávena/pires/colher, copo 24 estrias com gelo, grão Arábica com fenda em S e lata 250 g) foram construídos por revolução paramétrica, Bezier 3D, bevels, Subdivision Surface e alinhamento exato `minY = 0.0` (regra `skill-3d`).
2. **Iluminação Studio HDRI Procedural (`<Environment>` + `<Lightformer>`):**
   - *Porquê:* Elimina dependências de ficheiros `.hdr` externos (evitando falhas de CORS/rede em produção) e permite reflexos de estúdio perfeitos no latão (`metalness: 0.96`), cerâmica vidrada (`clearcoat`) e cristal ótico (`transmission: 0.95, ior: 1.52`).
3. **42 Grãos Reativos ao Scroll num Único `InstancedMesh`:**
   - *Porquê:* Mantém 1 única draw call para 42 modelos de grãos Blender (51.744 polígonos no total!) enquanto respondem em 60 fps a `window.scrollY`, velocidade de scroll, ponteiro do rato e trocas de sabor no Hero.
4. **Rótulo Dinâmico na Lata 3D (`CanvasTexture` sobre UV cilíndrica sem costuras):**
   - *Porquê:* Permite alternar ao vivo entre *Serra da Gabela*, *Planalto do Amboim* e *Reserva do Uíge*, atualizando a tipografia editorial gravada na própria malha 3D sem carregar múltiplas texturas pesadas.
5. **Controlo Explícito de Animações (`localStorage`) + Abertura Caligráfica WAAPI:**
   - *Porquê:* Respeita ambientes Windows onde `prefers-reduced-motion` vem ativo por defeito no SO, sem congelar a experiência 3D para quem a visita, mas oferecendo um botão explícito `Reduzir animações` acessível no rodapé.

## Problemas Encontrados & Resoluções
- **Headless EEVEE no Blender 5.3 (erro Vulkan/OpenGL no driver local):** Removido o passo de preview EEVEE headless e validados todos os GLBs diretamente em Chrome real com WebGL ACES Filmic (que corresponde exatamente ao render visto pelo utilizador final).
- **Textura inicial de Latte Art geométrica:** Substituída por um gerador matemático de advecção fluida (3 camadas de tulipa + coração puxado + anéis de crema contrastantes) em `public/textures/latte-rosetta.png`.
