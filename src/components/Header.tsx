import React, { useEffect, useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { BrandMark } from './BrandMark';

interface HeaderProps {
  trayCount: number;
  onOpenTray: () => void;
}

export const Header: React.FC<HeaderProps> = ({ trayCount, onOpenTray }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { href: '#torra', label: 'Torra 3D' },
    { href: '#menu', label: 'Carta' },
    { href: '#atelier', label: 'Atelier' },
    { href: '#reservas', label: 'Reservas' },
  ];

  return (
    <>
      <header className={`sa-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="sa-header-inner">
          <a href="#topo" className="sa-brand" aria-label="Solar Amboim, início">
            <BrandMark size={34} />
            <span className="sa-brand-text">
              <span className="sa-brand-name">Solar Amboim</span>
              <span className="sa-brand-sub">Luanda</span>
            </span>
          </a>

          <nav className="sa-nav" aria-label="Navegação principal">
            {navLinks.map((item) => (
              <a key={item.href} href={item.href} className="sa-nav-link">
                {item.label}
              </a>
            ))}
          </nav>

          <div className="sa-header-actions">
            <button
              type="button"
              className="sa-tray-trigger"
              onClick={onOpenTray}
              aria-label={`Abrir bandeja com ${trayCount} itens`}
            >
              <ShoppingBag size={15} />
              <span className="sa-desktop-only">Bandeja</span>
              <span className="sa-mono sa-tray-count">{trayCount}</span>
            </button>

            <button
              type="button"
              className="sa-icon-btn sa-mobile-only"
              onClick={() => setMenuOpen(true)}
              aria-label="Abrir menu"
              aria-expanded={menuOpen}
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="sa-drawer-backdrop" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="sa-drawer">
            <div className="sa-drawer-top">
              <span className="sa-brand-name">Solar Amboim</span>
              <button
                type="button"
                className="sa-icon-btn"
                onClick={() => setMenuOpen(false)}
                aria-label="Fechar menu"
              >
                <X size={20} />
              </button>
            </div>
            <nav className="sa-drawer-links">
              {navLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="sa-drawer-link"
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </a>
              ))}
              <a
                href="/design-system.html"
                className="sa-drawer-link"
                onClick={() => setMenuOpen(false)}
              >
                Design System
              </a>
            </nav>
          </div>
        </div>
      )}
    </>
  );
};
