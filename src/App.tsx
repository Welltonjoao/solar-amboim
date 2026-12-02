import React, { useCallback, useEffect, useState } from 'react';
import Lenis from 'lenis';
import { ArrowDownRight, Plus, RotateCw } from 'lucide-react';
import { HERO_DRINKS, formatAOA, type HeroDrinkId, type RoastLotSpec } from './data/catalog';
import { CalligraphicPreloader } from './components/BrandMark';
import { Header } from './components/Header';
import { Hero3DScene } from './components/Hero3DScene';
import { RoastConfigurator3D } from './components/RoastConfigurator3D';
import { MenuCounter, type TrayEntry } from './components/MenuCounter';
import { EditorialAtelier } from './components/EditorialAtelier';
import { OriginAtlas } from './components/OriginAtlas';
import { ConciergeFooter } from './components/ConciergeFooter';

export const App: React.FC = () => {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = window.localStorage.getItem('sa-theme');
    return saved === 'light' ? 'light' : 'dark';
  });

  // Explicit user toggle only (respecting Windows reduced-motion quirk)
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    return window.localStorage.getItem('sa-reduced-motion') === 'true';
  });

  const [preloaderVisible, setPreloaderVisible] = useState<boolean>(true);
  const [activeDrinkId, setActiveDrinkId] = useState<HeroDrinkId>('espresso');
  const [tray, setTray] = useState<TrayEntry[]>([
    {
      id: 'espresso-amboim',
      name: 'Espresso Amboim Duplo',
      priceAOA: 2400,
      prepMinutes: 2,
      qty: 1,
    },
  ]);

  const activeDrink = HERO_DRINKS.find((d) => d.id === activeDrinkId) ?? HERO_DRINKS[0];

  // Sync theme token & browser chrome theme-color
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    window.localStorage.setItem('sa-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#0D0806' : '#F5EFE6');
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-motion', reducedMotion ? 'reduced' : 'full');
    window.localStorage.setItem('sa-reduced-motion', String(reducedMotion));
  }, [reducedMotion]);

  // Lenis buttery smooth scrolling when motion is full
  useEffect(() => {
    if (reducedMotion) return;
    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [reducedMotion]);

  const handleAddItem = useCallback(
    (item: { id: string; name: string; priceAOA: number; prepMinutes: number }) => {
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
        name: `Lata 250g ${lot.name} (${lot.roastLevel})`,
        priceAOA: lot.price250gAOA,
        prepMinutes: 2,
      });
    },
    [handleAddItem]
  );

  const handleAddHeroDrink = () => {
    handleAddItem({
      id: `hero-${activeDrink.id}`,
      name: activeDrink.name,
      priceAOA: activeDrink.priceAOA,
      prepMinutes: activeDrink.id === 'coldbrew' ? 2 : 3,
    });
    const el = document.getElementById('menu');
    if (el) el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const scrollToMenu = () => {
    const el = document.getElementById('menu');
    if (el) el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const trayCount = tray.reduce((sum, item) => sum + item.qty, 0);

  return (
    <div id="topo" className="sa-app">
      <a href="#conteudo" className="sa-skip-link">
        Saltar para o conteúdo principal
      </a>

      <CalligraphicPreloader
        visible={preloaderVisible}
        reducedMotion={reducedMotion}
        onComplete={() => setPreloaderVisible(false)}
      />

      <Header
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        trayCount={trayCount}
        onOpenTray={scrollToMenu}
      />

      <main id="conteudo">
        {/* ACT I: FULL-BLEED INTERACTIVE 3D BLENDER HERO */}
        <section className="sa-hero" aria-label="Apresentação 3D Solar Amboim">
          {/* Subtle Architectural Topographic Contours inspired by Awwwards Rye Island */}
          <svg className="sa-hero-topo" viewBox="0 0 1440 860" fill="none" aria-hidden="true">
            <path
              d="M-80 620 C 260 540, 480 710, 840 610 C 1140 520, 1310 590, 1520 510"
              stroke="currentColor"
              strokeOpacity="0.06"
              strokeWidth="1.2"
            />
            <path
              d="M-80 675 C 290 595, 520 755, 880 655 C 1180 570, 1340 640, 1520 565"
              stroke="currentColor"
              strokeOpacity="0.05"
              strokeWidth="1.2"
            />
            <path
              d="M-80 240 C 310 175, 590 315, 950 220 C 1220 150, 1360 225, 1520 175"
              stroke="currentColor"
              strokeOpacity="0.045"
              strokeWidth="1.2"
            />
          </svg>

          <div className="sa-wrap sa-hero-grid">
            {/* Left Editorial Column */}
            <div className="sa-hero-editorial">
              <p className="sa-eyebrow">Torrefação & Cafetaria / Luanda</p>
              <h1 className="sa-hero-h1">
                O café das terras altas do <em>Amboim</em>, esculpido em luz e calor.
              </h1>
              <p className="sa-hero-sub">
                Microlotes colhidos a 1.280 metros no Kwanza Sul, torrados diariamente em Miramar.
                Rode a peça em 3D e alterne a extração ao vivo.
              </p>

              {/* Interactive 3D Drink Switcher */}
              <div className="sa-drink-switcher" role="tablist" aria-label="Selecionar bebida 3D">
                {HERO_DRINKS.map((drink) => {
                  const selected = drink.id === activeDrink.id;
                  return (
                    <button
                      key={drink.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      className={`sa-drink-pill ${selected ? 'is-active' : ''}`}
                      onClick={() => setActiveDrinkId(drink.id)}
                    >
                      <span>{drink.name}</span>
                      <span className="sa-mono">{formatAOA(drink.priceAOA)}</span>
                    </button>
                  );
                })}
              </div>

              <div className="sa-hero-cta-row">
                <button type="button" className="sa-btn sa-btn--primary" onClick={handleAddHeroDrink}>
                  <Plus size={16} />
                  <span>Pedir {activeDrink.name}</span>
                </button>
                <a href="#torra" className="sa-btn sa-btn--ghost">
                  <span>Explorar Torra 3D</span>
                  <ArrowDownRight size={16} />
                </a>
              </div>
            </div>

            {/* Right Interactive Blender 3D Stage */}
            <div className="sa-hero-stage">
              <Hero3DScene
                drink={activeDrink}
                reducedMotion={reducedMotion}
                isDark={theme === 'dark'}
              />
              <div className="sa-hero-stage-bar">
                <div className="sa-stage-spec">
                  <span className="sa-stat-label">Extração</span>
                  <span className="sa-mono">{activeDrink.extraction}</span>
                </div>
                <div className="sa-stage-spec sa-desktop-only">
                  <span className="sa-stat-label">Notas</span>
                  <span>{activeDrink.notes}</span>
                </div>
                <div className="sa-stage-hint sa-mono">
                  <RotateCw size={13} />
                  <span>360°</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ACT II: INTERACTIVE 3D BLENDER ROAST TIN & BREW RATIO LAB */}
        <RoastConfigurator3D
          reducedMotion={reducedMotion}
          onAddLotToTray={handleAddLotToTray}
        />

        {/* ACT III: LIVE INTERACTIVE MENU & COUNTER TRAY */}
        <MenuCounter
          tray={tray}
          onAddItem={handleAddItem}
          onUpdateQty={handleUpdateQty}
          onClearTray={() => setTray([])}
        />

        {/* ACT IV: ARCHITECTURAL & CULINARY EDITORIAL PHOTOGRAPHY */}
        <EditorialAtelier />

        {/* ACT V: INTERACTIVE ANGOLAN HIGHLAND ORIGIN ATLAS */}
        <OriginAtlas />

        {/* ACT VI: BOOKING CONCIERGE & COLOPHON */}
        <ConciergeFooter
          theme={theme}
          reducedMotion={reducedMotion}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          onToggleMotion={() => setReducedMotion((m) => !m)}
          onReplayIntro={() => setPreloaderVisible(true)}
        />
      </main>
    </div>
  );
};

export default App;
