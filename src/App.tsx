import { useRef } from 'react';
import { DemoSwitcher } from './components/DemoSwitcher';
import { ItemList } from './components/ItemList';
import { PayerDetails } from './components/PayerDetails';
import { PaymentPanel } from './components/PaymentPanel';
import { StatusPanel } from './components/StatusPanel';
import orderData from './data/order.json';
import { withoutOffers } from './domain/order';
import { SNAPSHOTS, applyAction, type BuyerAction } from './domain/statuses';
import type { Order } from './domain/types';
import { useSnapshot } from './useSnapshot';

const sourceOrder: Order = orderData;
const emptyOrder = withoutOffers(sourceOrder);

export function App() {
  const [id, setId] = useSnapshot();
  const headline = useRef<HTMLHeadingElement>(null);
  const snapshot = SNAPSHOTS[id];
  const order = snapshot.hasOffers ? sourceOrder : emptyOrder;

  const act = (action: BuyerAction) => {
    setId(applyAction(id, action));
    // Нажатая кнопка исчезает вместе со старым состоянием — ведём к новому статусу.
    requestAnimationFrame(() => {
      headline.current?.focus({ preventScroll: true });
      headline.current?.scrollIntoView({ block: 'center' });
    });
  };

  return (
    <>
      <DemoSwitcher current={id} onChange={setId} />
      <header className="topbar">
        <div className="wrap topbar__row">
          <span className="topbar__company">Учебный поставщик</span>
          <span>Кабинет покупателя</span>
        </div>
      </header>
      {/* key: при смене состояния блок создаётся заново. Переводчик в браузере подменяет
          текстовые узлы, и точечное обновление React на такой странице падает. */}
      <main className="wrap" key={id}>
        <h1 className="order-title">Заявка № {order.number}</h1>
        <StatusPanel snapshot={snapshot} order={order} onAction={act} headlineRef={headline} />
        <div className="columns">
          <PaymentPanel snapshot={snapshot} order={order} onAction={act} />
          <ItemList snapshot={snapshot} order={order} />
          <PayerDetails payer={order.payer} />
        </div>
      </main>
      <footer className="wrap footer">
        Учебный прототип. Все реквизиты и документы вымышлены, счёт не предназначен для оплаты.
      </footer>
    </>
  );
}
