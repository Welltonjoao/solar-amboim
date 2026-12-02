import React, { useMemo, useState } from 'react';
import { Minus, Plus, Check, Receipt } from 'lucide-react';
import { MENU_ITEMS, formatAOA, type MenuCategory, type MenuItemSpec } from '../data/catalog';

export interface TrayEntry {
  id: string;
  name: string;
  priceAOA: number;
  prepMinutes: number;
  qty: number;
}

interface MenuCounterProps {
  tray: TrayEntry[];
  onAddItem: (item: { id: string; name: string; priceAOA: number; prepMinutes: number }) => void;
  onUpdateQty: (id: string, delta: number) => void;
  onClearTray: () => void;
}

const CATEGORIES: Array<{ id: MenuCategory; label: string }> = [
  { id: 'todos', label: 'Toda a Carta' },
  { id: 'quentes', label: 'Cafés Quentes' },
  { id: 'gelados', label: 'Gelados' },
  { id: 'pastelaria', label: 'Pastelaria' },
  { id: 'graos', label: 'Grãos 250g' },
];

export const MenuCounter: React.FC<MenuCounterProps> = ({
  tray,
  onAddItem,
  onUpdateQty,
  onClearTray,
}) => {
  const [category, setCategory] = useState<MenuCategory>('todos');
  const [ticketCode, setTicketCode] = useState<string | null>(null);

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

  const estMinutes = useMemo(() => {
    if (tray.length === 0) return 0;
    const maxPrep = Math.max(...tray.map((t) => t.prepMinutes));
    const totalUnits = tray.reduce((s, t) => s + t.qty, 0);
    return maxPrep + Math.max(0, totalUnits - 1);
  }, [tray]);

  const handleConfirmOrder = () => {
    if (tray.length === 0) return;
    const code = `SA-${Math.floor(1000 + Math.random() * 9000)}`;
    setTicketCode(code);
  };

  return (
    <section id="menu" className="sa-band sa-band--dark">
      <div className="sa-wrap">
        <div className="sa-section-head">
          <div>
            <p className="sa-eyebrow">Carta do Balcão</p>
            <h2 className="sa-h2">Extrações de precisão e pastelaria de fermentação lenta</h2>
          </div>
          <p className="sa-lead">
            Monte a sua bandeja em tempo real para levantar no balcão em Miramar ou reservar na
            mesa. Todos os cafés são extraídos no momento com água mineral calibrada.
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
          {/* Swiss Editorial Menu Ledger */}
          <div className="sa-menu-list">
            {visibleItems.map((item: MenuItemSpec) => {
              const inTray = tray.find((t) => t.id === item.id);
              return (
                <article key={item.id} className="sa-menu-row">
                  <div className="sa-menu-row-main">
                    <div className="sa-menu-row-title">
                      <h3>{item.name}</h3>
                      <span className="sa-mono sa-menu-detail">{item.detail}</span>
                    </div>
                    <p className="sa-menu-desc">{item.description}</p>
                  </div>

                  <div className="sa-menu-row-action">
                    <span className="sa-mono sa-menu-price">{formatAOA(item.priceAOA)}</span>
                    {inTray ? (
                      <div className="sa-qty-control" aria-label={`Quantidade de ${item.name}`}>
                        <button
                          type="button"
                          className="sa-qty-btn"
                          onClick={() => onUpdateQty(item.id, -1)}
                          aria-label={`Remover uma unidade de ${item.name}`}
                        >
                          <Minus size={14} />
                        </button>
                        <span className="sa-mono">{inTray.qty}</span>
                        <button
                          type="button"
                          className="sa-qty-btn"
                          onClick={() => onUpdateQty(item.id, 1)}
                          aria-label={`Adicionar mais uma unidade de ${item.name}`}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="sa-add-btn"
                        onClick={() => {
                          setTicketCode(null);
                          onAddItem({
                            id: item.id,
                            name: item.name,
                            priceAOA: item.priceAOA,
                            prepMinutes: item.prepMinutes,
                          });
                        }}
                      >
                        <Plus size={14} />
                        <span>Adicionar</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Sticky Live Counter Tray */}
          <aside className="sa-tray-card" aria-label="Bandeja do balcão">
            <div className="sa-tray-card-head">
              <div>
                <span className="sa-eyebrow-sm">Bandeja do Balcão</span>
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
              <div className="sa-tray-empty">
                <p>
                  Selecione bebidas da carta ou adicione uma lata de 250 g no Laboratório 3D para
                  calcular o tempo de extração e o total em Kwanzas.
                </p>
              </div>
            ) : (
              <>
                <ul className="sa-tray-items">
                  {tray.map((entry) => (
                    <li key={entry.id} className="sa-tray-item">
                      <div>
                        <span className="sa-tray-item-name">{entry.name}</span>
                        <span className="sa-mono sa-tray-item-sub">
                          {entry.qty} × {formatAOA(entry.priceAOA)}
                        </span>
                      </div>
                      <div className="sa-qty-control sa-qty-control--sm">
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

                <div className="sa-tray-summary">
                  <div className="sa-tray-summary-row">
                    <span>Tempo estimado no balcão</span>
                    <strong className="sa-mono">{estMinutes} min</strong>
                  </div>
                  <div className="sa-tray-summary-row sa-tray-total">
                    <span>Total estimado</span>
                    <strong className="sa-mono">{formatAOA(totalAOA)}</strong>
                  </div>
                </div>

                {ticketCode ? (
                  <div className="sa-ticket-confirm" role="status">
                    <div className="sa-ticket-confirm-head">
                      <Check size={16} />
                      <strong className="sa-mono">SENHA {ticketCode}</strong>
                    </div>
                    <p>
                      Pedido preparado como demonstração interativa. No balcão em Miramar, apresente
                      a senha ao barista.
                    </p>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="sa-btn sa-btn--primary sa-btn--full"
                    onClick={handleConfirmOrder}
                  >
                    <Receipt size={16} />
                    <span>Emitir Senha de Balcão</span>
                  </button>
                )}
              </>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
};
