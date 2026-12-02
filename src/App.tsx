import React, { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { FLAVOR_EXPERIENCES, formatAOA, type RoastLotSpec } from './data/catalog';
import { CalligraphicPreloader } from './components/BrandMark';
import { Header } from './components/Header';
import { Hero3DScene } from './components/Hero3DScene';
import { RoastConfigurator3D } from './components/RoastConfigurator3D';
import { MenuCounter, type TrayEntry } from './components/MenuCounter';
import { EditorialAtelier } from './components/EditorialAtelier';
import { ConciergeFooter } from './components/ConciergeFooter';

export const App: React.FC = () => {
  const [flavorIdx, setFlavorIdx] = useState<number>(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [reducedMotion, setReducedMotion] = useState<boolean>(
    () => window.localStorage.getItem('sa-reduced-motion') === 'true'
  );
  const [preloaderVisible, setPreloaderVisible] = useState<boolean>(true);
  const [sceneReady, setSceneReady] = useState<boolean>(false);
  const [tray, setTray] = useState<TrayEntry[]>([
    {
      id: 'cacau-amboim',
      name: 'Cacau Amboim Duplo',
      priceAOA: 2400,
      prepMinutes: 2,
      qty: 1,
    },
  ]);

  const activeFlavor = FLAVOR_EXPERIENCES[flavorIdx];

  // Sync full-page flavor palette & browser theme-color live on every ← / → switch!
  useEffect(() => {
    document.documentElement.setAttribute('data-flavor', activeFlavor.id);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', activeFlavor.themeColorHex);
  }, [activeFlavor]);

  useEffect(() => {
    document.documentElement.setAttribute('data-motion', reducedMotion ? 'reduced' : 'full');
    window.localStorage.setItem('sa-reduced-motion', String(reducedMotion));
  }, [reducedMotion]);

  const stepFlavor = useCallback((dir: 1 | -1) => {
    setDirection(dir);
    setFlavorIdx((prev) => (prev + dir + FLAVOR_EXPERIENCES.length) % FLAVOR_EXPERIENCES.length);
  }, []);

  // Keyboard arrow navigation for instant surprise flavor discovery
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (e.key === 'ArrowRight') stepFlavor(1);
      if (e.key === 'ArrowLeft') stepFlavor(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stepFlavor]);

  const handleAddItem = useCallback(
    (item: { id: string; name: string; option?: string; priceAOA: number; prepMinutes: number }) => {
      setTray((prev) => {
        const existing = prev.find((p) => p.id === item.id);
        if (existing) {
          return prev.map((p) => (p.id === item.id ? { ...p, qty: p.qty + 1 } : p));
        }
        return [...prev, { ...item, qty: 1 }];
      });
    },
    []
  );

  const handleUpdateQty = useCallback((id: string, delta: number) => {
    setTray((prev) =>
      prev
        .map((p) => (p.id === id ? { ...p, qty: p.qty + delta } : p))
        .filter((p) => p.qty > 0)
    );
  }, []);

  const handleAddLotToTray = useCallback(
    (lot: RoastLotSpec) => {
      handleAddItem({
        id: `lata-${lot.id}`,
        name: `Lata 250g ${lot.name}`,
        priceAOA: lot.price250gAOA,
        prepMinutes: 2,
      });
    },
    [handleAddItem]
  );

  const handleOrderCurrentFlavor = () => {
    handleAddItem({
      id: activeFlavor.id,
      name: activeFlavor.name,
      priceAOA: activeFlavor.priceAOA,
      prepMinutes: activeFlavor.id === 'tangerina' ? 2 : 3,
    });
    document.getElementById('menu')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const scrollToMenu = () => {
    document.getElementById('menu')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const trayCount = tray.reduce((sum, item) => sum + item.qty, 0);

  const touchStartX = React.useRef<number | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const dx = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 52) {
      stepFlavor(dx < 0 ? 1 : -1);
    }
  };

  return (
    <div id="topo" className="sa-app">
      <a href="#conteudo" className="sa-skip-link">
        Saltar para o conteúdo principal
      </a>

      <CalligraphicPreloader
        visible={preloaderVisible}
        sceneReady={sceneReady}
        reducedMotion={reducedMotion}
        onComplete={() => setPreloaderVisible(false)}
      />

      <Header trayCount={trayCount} onOpenTray={scrollToMenu} />

      <main id="conteudo">
        {/* ACT I: FULL-BLEED CENTERED 3D HERO — SURPRISE ← / → & MOBILE SWIPE */}
        <section
          className="sa-hero"
          aria-label="Descoberta 3D de Sabores Solar Amboim"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Monumental Background Wordmark (Changes live with each surprise flavor!) */}
          <div className="sa-hero-monument" aria-hidden="true">
            <span key={activeFlavor.id} className="sa-monument-word">
              {activeFlavor.monumentWord}
            </span>
          </div>

          {/* Unified Full-Bleed 3D Stage (6 Blender Drinks + Synergistic Spiral Orbits) */}
          <Hero3DScene
            flavor={activeFlavor}
            direction={direction}
            reducedMotion={reducedMotion}
            onSceneReady={() => setSceneReady(true)}
          />

          {/* Pure Minimalist ← and → Surprise Navigation Controls */}
          <button
            type="button"
            className="sa-arrow-btn sa-arrow-btn--prev"
            onClick={() => stepFlavor(-1)}
            aria-label="Sabor anterior"
          >
            <ChevronLeft size={22} />
          </button>

          <button
            type="button"
            className="sa-arrow-btn sa-arrow-btn--next"
            onClick={() => stepFlavor(1)}
            aria-label="Descobrir próximo sabor"
          >
            <ChevronRight size={22} />
          </button>

          {/* Quiet Golden-Ratio Bottom Editorial Strip (Reveals ONLY the active flavor!) */}
          <div className="sa-hero-dock">
            <div className="sa-wrap sa-hero-dock-grid">
              <div key={`copy-${activeFlavor.id}`} className="sa-hero-flavor-copy">
                <p className="sa-eyebrow">{activeFlavor.origin}</p>
                <h1 className="sa-hero-title">{activeFlavor.name}</h1>
                <p className="sa-hero-desc">{activeFlavor.subtitle}</p>
              </div>

              <div className="sa-hero-dock-actions">
                <div className="sa-hero-meta">
                  <span className="sa-mono">{activeFlavor.ingredientsLabel}</span>
                  <strong className="sa-mono sa-hero-price">
                    {formatAOA(activeFlavor.priceAOA)}
                  </strong>
                </div>
                <button
                  type="button"
                  className="sa-btn sa-btn--primary"
                  onClick={handleOrderCurrentFlavor}
                >
                  <Plus size={16} />
                  <span>Pedir este sabor</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ACT II: 3D ROAST TIN IN GOLDEN RATIO 61.8% / 38.2% (Auto-paused offscreen!) */}
        <RoastConfigurator3D
          reducedMotion={reducedMotion}
          onAddLotToTray={handleAddLotToTray}
        />

        {/* ACT III: LIVE INTERACTIVE MENU & COUNTER TRAY (61.8% / 38.2%) */}
        <MenuCounter
          tray={tray}
          onAddItem={handleAddItem}
          onUpdateQty={handleUpdateQty}
          onClearTray={() => setTray([])}
        />

        {/* ACT IV: ARCHITECTURAL EDITORIAL MOSAIC (61.8% / 38.2% — Zero overlays!) */}
        <EditorialAtelier />

        {/* ACT V: BOOKING CONCIERGE & COLOPHON */}
        <ConciergeFooter
          reducedMotion={reducedMotion}
          onToggleMotion={() => setReducedMotion((m) => !m)}
          onReplayIntro={() => setPreloaderVisible(true)}
        />
      </main>
    </div>
  );
};

export default App;
