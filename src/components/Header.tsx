import React, { useState } from 'react';
import { Menu, ShoppingBag, Sun, Moon, X } from 'lucide-react';
import { BrandMark } from './BrandMark';

interface HeaderProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  trayCount: number;
  onOpenTray: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  theme,
  onToggleTheme,
  trayCount,
  onOpenTray,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { href: '#torra', label: 'Torra 3D' },
    { href: '#menu', label: 'Carta' },
    { href: '#atelier', label: 'Atelier' },
    { href: '#origem', label: 'Origem' },
    { href: '#reservas', label: 'Reservas' },
  ];

  return (
    <>
      <header className="sa-header">
        <div className="sa-header-inner">
          <a href="#topo" className="sa-brand" aria-label="Solar Amboim, voltar ao início">
            <BrandMark size={30} />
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
              className="sa-icon-btn sa-desktop-only"
              onClick={onToggleTheme}
              aria-label={
                theme === 'dark'
                  ? 'Mudar para modo Pergaminho claro'
                  : 'Mudar para modo Noite de Torra escuro'
              }
              title={theme === 'dark' ? 'Modo Pergaminho' : 'Modo Noite de Torra'}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            <button
              type="button"
              className="sa-tray-trigger"
              onClick={onOpenTray}
              aria-label={`Abrir bandeja do balcão com ${trayCount} itens`}
            >
              <ShoppingBag size={16} />
              <span className="sa-desktop-only">Bandeja</span>
              <span className="sa-mono sa-tray-count">{trayCount}</span>
            </button>

            <button
              type="button"
              className="sa-icon-btn sa-mobile-only"
              onClick={() => setMenuOpen(true)}
              aria-label="Abrir menu de navegação"
              aria-expanded={menuOpen}
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Clean Mobile Drawer */}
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
            <div className="sa-drawer-footer">
              <button
                type="button"
                className="sa-btn sa-btn--ghost sa-btn--full"
                onClick={() => {
                  onToggleTheme();
                  setMenuOpen(false);
                }}
              >
                {theme === 'dark' ? 'Ativar Modo Pergaminho' : 'Ativar Noite de Torra'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
