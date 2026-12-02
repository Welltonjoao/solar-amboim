import React, { useEffect, useMemo, useState } from 'react';
import { Minus, Plus, Check, Receipt, ShoppingBag, X } from 'lucide-react';
import { MENU_ITEMS, formatAOA, type MenuCategory, type MenuItemSpec } from '../data/catalog';
import { FloatingCoffeeField } from './FloatingCoffeeField';

export interface TrayEntry {
  id: string;
  name: string;
  option?: string;
  priceAOA: number;
  prepMinutes: number;
  qty: number;
}

interface MenuCounterProps {
  tray: TrayEntry[];
  onAddItem: (item: { id: string; name: string; option?: string; priceAOA: number; prepMinutes: number }) => void;
  onUpdateQty: (id: string, delta: number) => void;
  onClearTray: () => void;
}

const CATEGORIES: Array<{ id: MenuCategory; label: string }> = [
  { id: 'todos', label: 'Toda a Carta' },
  { id: 'quentes', label: 'Quentes' },
  { id: 'gelados', label: 'Gelados' },
  { id: 'pastelaria', label: 'Pastelaria' },
  { id: 'graos', label: 'Em Grão' },
];

function optionsForCategory(cat: MenuItemSpec['category']): string[] {
  if (cat === 'quentes') return ['Clássico', 'Com Leite de Aveia'];
  if (cat === 'gelados') return ['Pouco Gelo', 'Extra Gelo'];
  if (cat === 'graos') return ['Grão Inteiro', 'Moído Espresso', 'Moído V60'];
  return [];
}

export const MenuCounter: React.FC<MenuCounterProps> = ({
  tray,
  onAddItem,
  onUpdateQty,
  onClearTray,
}) => {
  const [category, setCategory] = useState<MenuCategory>('todos');
  const [selectedOpts, setSelectedOpts] = useState<Record<string, string>>({});
  const [ticketCode, setTicketCode] = useState<string | null>(null);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > window.innerHeight * 0.65);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const visibleItems = useMemo(
    () =>
      category === 'todos'
        ? MENU_ITEMS
        : MENU_ITEMS.filter((item) => item.category === category),
    [category]
  );

  const totalAOA = useMemo(
    () => tray.reduce((sum, entry) => sum + entry.priceAOA * entry.qty, 0),
    [tray]
  );

  const totalCount = useMemo(() => tray.reduce((s, t) => s + t.qty, 0), [tray]);

  const estMinutes = useMemo(() => {
    if (tray.length === 0) return 0;
    const maxPrep = Math.max(...tray.map((t) => t.prepMinutes));
    return maxPrep + Math.max(0, totalCount - 1);
  }, [tray, totalCount]);

  const handleConfirmOrder = () => {
    if (tray.length === 0) return;
    setTicketCode(`SA-${Math.floor(100 + Math.random() * 899)}`);
  };

  const renderComandaBody = () => (
    <>
      <div className="sa-comanda-head">
        <div>
          <span className="sa-mono sa-comanda-tag">COMANDA DE BALCÃO / MIRAMAR</span>
          <h3 className="sa-h3-sm">O seu pedido</h3>
        </div>
        {tray.length > 0 && (
          <button
            type="button"
            className="sa-text-link"
            onClick={() => {
              onClearTray();
              setTicketCode(null);
            }}
          >
            Limpar
          </button>
        )}
      </div>

      {tray.length === 0 ? (
        <p className="sa-tray-empty">
          Toque em qualquer bebida ou lata 250g para montar a sua comanda de balcão.
        </p>
      ) : (
        <>
          <ul className="sa-tray-items">
            {tray.map((entry) => (
              <li key={entry.id} className="sa-tray-item">
                <div>
                  <span className="sa-tray-item-name">{entry.name}</span>
                  <span className="sa-mono sa-tray-item-sub">
                    {entry.option ? `${entry.option} / ` : ''}
                    {entry.qty} × {formatAOA(entry.priceAOA)}
                  </span>
                </div>
                <div className="sa-qty-control">
                  <button
                    type="button"
                    className="sa-qty-btn"
                    onClick={() => onUpdateQty(entry.id, -1)}
                    aria-label={`Diminuir ${entry.name}`}
                  >
                    <Minus size={12} />
                  </button>
                  <span className="sa-mono">{entry.qty}</span>
                  <button
                    type="button"
                    className="sa-qty-btn"
                    onClick={() => onUpdateQty(entry.id, 1)}
                    aria-label={`Aumentar ${entry.name}`}
                  >
                    <Plus size={12} />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="sa-comanda-perforation" aria-hidden="true" />

          <div className="sa-tray-summary">
            <div className="sa-tray-summary-row">
              <span>Preparo estimado</span>
              <strong className="sa-mono">{estMinutes} min</strong>
            </div>
            <div className="sa-tray-summary-row sa-tray-total">
              <span>Total</span>
              <strong className="sa-mono">{formatAOA(totalAOA)}</strong>
            </div>
          </div>

          {ticketCode ? (
            <div className="sa-ticket-confirm" role="status">
              <div className="sa-ticket-confirm-head">
                <Check size={16} />
                <strong className="sa-mono">SENHA {ticketCode} EMITIDA</strong>
              </div>
              <p>Apresente este código no balcão de travertino em Miramar.</p>
            </div>
          ) : (
            <button
              type="button"
              className="sa-btn sa-btn--primary sa-btn--full"
              onClick={handleConfirmOrder}
            >
              <Receipt size={16} />
              <span>Emitir Comanda de Balcão</span>
            </button>
          )}
        </>
      )}
    </>
  );

  return (
    <section id="menu" className="sa-band sa-band--dark sa-band--atmospheric">
      <FloatingCoffeeField variant="dark" />

      <div className="sa-wrap">
        <div className="sa-section-head sa-phi-split">
          <div>
            <p className="sa-eyebrow">Carta do Balcão</p>
            <h2 className="sa-h2">Escolha, personalize e emita a sua comanda</h2>
          </div>
          <p className="sa-lead">
            Extrações preparadas no momento e pastelaria laminada de 48 horas. Personalize o
            preparo com um toque.
          </p>
        </div>

        <div className="sa-menu-filters" role="tablist" aria-label="Categorias da carta">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={category === cat.id}
              className={`sa-filter-tab ${category === cat.id ? 'is-active' : ''}`}
              onClick={() => setCategory(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="sa-menu-layout">
          <div className="sa-menu-cards">
            {visibleItems.map((item) => {
              const opts = optionsForCategory(item.category);
              const chosenOpt = selectedOpts[item.id] || opts[0];
              const entryId = chosenOpt ? `${item.id}::${chosenOpt}` : item.id;
              const inTray = tray.find((t) => t.id === entryId);

              return (
                <article
                  key={item.id}
                  className={`sa-menu-card ${inTray ? 'is-selected' : ''}`}
                >
                  <div className="sa-menu-card-top">
                    <div>
                      <div className="sa-menu-row-title">
                        <h3>{item.name}</h3>
                        <span className="sa-mono sa-menu-detail">{item.detail}</span>
                      </div>
                      <p className="sa-menu-desc">{item.description}</p>
                    </div>
                    <strong className="sa-mono sa-menu-price">{formatAOA(item.priceAOA)}</strong>
                  </div>

                  <div className="sa-menu-card-foot">
                    {opts.length > 0 ? (
                      <div className="sa-opt-group" role="group" aria-label={`Opções para ${item.name}`}>
                        {opts.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            className={`sa-opt-chip ${chosenOpt === opt ? 'is-active' : ''}`}
                            onClick={() =>
                              setSelectedOpts((prev) => ({ ...prev, [item.id]: opt }))
                            }
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <span className="sa-mono sa-menu-detail">Pronto em {item.prepMinutes} min</span>
                    )}

                    {inTray ? (
                      <div className="sa-qty-control">
                        <button
                          type="button"
                          className="sa-qty-btn"
                          onClick={() => onUpdateQty(entryId, -1)}
                          aria-label={`Remover ${item.name}`}
                        >
                          <Minus size={13} />
                        </button>
                        <span className="sa-mono">{inTray.qty}</span>
                        <button
                          type="button"
                          className="sa-qty-btn"
                          onClick={() => onUpdateQty(entryId, 1)}
                          aria-label={`Adicionar mais ${item.name}`}
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="sa-add-btn"
                        onClick={() => {
                          setTicketCode(null);
                          onAddItem({
                            id: entryId,
                            name: item.name,
                            option: chosenOpt,
                            priceAOA: item.priceAOA,
                            prepMinutes: item.prepMinutes,
                          });
                        }}
                      >
                        <Plus size={14} />
                        <span>Pedir</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Desktop Craft Barista Comanda Ticket */}
          <aside className="sa-comanda-card sa-desktop-only" aria-label="Comanda do balcão">
            {renderComandaBody()}
          </aside>
        </div>
      </div>

      {/* First-Class Mobile Floating Comanda Bar (Appears cleanly once scrolled past Hero!) */}
      {pastHero && totalCount > 0 && (
        <div className="sa-mobile-comanda-bar sa-mobile-only">
          <button
            type="button"
            className="sa-mobile-comanda-btn"
            onClick={() => setMobileSheetOpen(true)}
          >
            <span className="sa-mobile-comanda-left">
              <ShoppingBag size={16} />
              <span>Ver Comanda ({totalCount})</span>
            </span>
            <strong className="sa-mono">{formatAOA(totalAOA)}</strong>
          </button>
        </div>
      )}

      {mobileSheetOpen && (
        <div className="sa-sheet-backdrop" role="dialog" aria-modal="true" aria-label="Comanda">
          <div className="sa-sheet">
            <div className="sa-sheet-close-row">
              <button
                type="button"
                className="sa-icon-btn"
                onClick={() => setMobileSheetOpen(false)}
                aria-label="Fechar comanda"
              >
                <X size={18} />
              </button>
            </div>
            {renderComandaBody()}
          </div>
        </div>
      )}
    </section>
  );
};
