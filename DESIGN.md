---
name: "Solar Amboim — Torrefação & Cafetaria de Especialidade"
version: "1.0.0"
theme: "Architectural Roastery & Interactive 3D Craft"
tokens:
  colors:
    espresso_obsidian: "#0D0806"
    roasted_walnut: "#17100C"
    dark_mahogany: "#211712"
    crema_ivory: "#F5EFE6"
    parchment_mist: "#C2B29F"
    copper_gold: "#D49B54"
    terracotta_roast: "#B85A34"
    honed_travertine: "#EAE0D2"
    espresso_ink: "#18100C"
    roasted_husk: "#5C493C"
    burnished_copper: "#8C4B1F"
  typography:
    display: "'Cormorant Garamond', Georgia, serif"
    body: "'Sora', system-ui, sans-serif"
    mono: "'JetBrains Mono', ui-monospace, monospace"
  radii:
    sharp: "2px"
    card: "4px"
    pill: "999px"
  spacing:
    unit: "8px"
    section_desktop: "clamp(5.5rem, 9vw, 8.5rem)"
    gutter: "clamp(1.25rem, 4vw, 4rem)"
---

# Solar Amboim — Design System Specification

## 1. Art Direction & Awwwards Synthesis
Grounded in real Awwwards SOTD/HM analysis (**Agrumea Farm** Three.js vessel choreography, **Rye Island Roastery** monumental editorial wordmark + micro-lot telemetry + topographic contour lines, **Apocalypse Coffee Roasters** orbiting roasted beans & tactile ordering), **Solar Amboim** merges Luanda's architectural warmth (honed travertine, smoked walnut, brushed antique brass) with cinema-grade **Blender 5.3 PBR 3D models** rendered live in **React Three Fiber + ACES Filmic Postprocessing**.

## 2. Chromatic Contract (WCAG AA / AAA Verified)
- **Dark Surface (*Noite de Torra*):** `#0D0806` ground, `#17100C` surface, `#F5EFE6` primary ink (`18.1:1`), `#C2B29F` secondary ink (`9.5:1`), `#D49B54` copper gold accent (`7.7:1`).
- **Light Surface (*Pergaminho Solar*):** `#F5EFE6` ground, `#EAE0D2` travertine card, `#18100C` ink (`16.5:1`), `#5C493C` muted ink (`7.3:1`), `#8C4B1F` burnished copper (`5.8:1`).
- Zero translucent glassmorphism cards; crisp 1px hairlines (`rgba(245, 239, 230, 0.14)` / `rgba(24, 16, 12, 0.14)`).

## 3. Blender 5.3 PBR 3D Asset Standard (`public/models/*.glb`)
Every hero 3D asset is sculpted in Blender 5.3 with clean quad topology, Subdivision Surface, physical wall thickness, smooth bevels, `Box3.min.y = 0.0` exact contact plane, and ACES Filmic studio HDRI lighting:
1. `espresso-vessel.glb` — Thick-walled ceramic tulip cup, swept ergonomic handle, recessed saucer with brass inlay, procedural tiger-stripe crema meniscus + swappable rosetta latte art, and brushed brass demitasse spoon.
2. `coldbrew-glass.glb` — 24-flute optical crystal tumbler with heavy solid glass base, garnet-amber liquid meniscus, 3 sculpted beveled crystal ice cubes, smoked walnut & brass coaster, and brushed brass tasting straw.
3. `coffee-bean.glb` — Anatomical Arabica Amboim bean with carved organic S-curved central cleft (`InstancedMesh` orbiting constellations).
4. `roaster-tin.glb` — Architectural 250g matte obsidian canister with stepped machined brass lid, degassing valve, and dynamic CanvasTexture wraparound label for live roast-profile customization.

## 4. Zero-Tell Craft & Accessibility Guardrails
- Minimalist 5-stroke calligraphic SVG emblem preloader (`WAAPI` + explicit `maskUnits="userSpaceOnUse"`).
- Explicit user-controlled `Reduzir animações` toggle persisted in `localStorage` (respecting Windows reduced-motion quirk without freezing the 3D showcase by default).
- Zero horizontal overflow across 9 audited viewports (`360×680` through `1920×1080`, explicitly including iPhone Safari `390×664` and Laptop `1366×630`).
- Zero overlays/badges stamped on top of editorial photography.
- Mandatory agency seal: `engineered by Organic` (`https://www.organicmidia.art/`).
