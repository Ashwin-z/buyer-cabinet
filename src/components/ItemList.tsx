import { formatMoney, plural } from '../domain/format';
import { isPriced, sumPriced } from '../domain/order';
import type { Snapshot } from '../domain/statuses';
import type { Order } from '../domain/types';
import { ItemRow } from './ItemRow';

interface Props {
  snapshot: Snapshot;
  order: Order;
}

function totalNote(snapshot: Snapshot, unpricedIds: string): string {
  switch (snapshot.unpriced) {
    case 'queued':
      return 'Посчитаем сумму, когда подберём товары.';
    case 'searching':
      return `Итог ещё изменится: позиция ${unpricedIds} в него не входит. Когда найдём товар, добавим его стоимость.`;
    case 'not_found':
      return `Позиция ${unpricedIds} в сумму не входит. Если продолжите без неё, сумма станет окончательной.`;
    case 'excluded':
      return `Сумма окончательная. Позиция ${unpricedIds} не входит в заказ, платить за неё не нужно.`;
  }
}

export function ItemList({ snapshot, order }: Props) {
  const priced = order.items.filter(isPriced);
  const unpricedIds = order.items.filter((item) => !isPriced(item)).map((item) => item.id).join(', ');
  const isFinal = snapshot.unpriced === 'excluded';

  return (
    <section className="items" aria-labelledby="items-title">
      <h2 id="items-title">Товары</h2>
      <p className="items__intro">
        Сверху строка из вашей заявки, под ней товар, который предлагает поставщик. Названия могут отличаться.
      </p>

      <div className="items__head" aria-hidden="true">
        <span>№</span>
        <span>Товар</span>
        <span>Кол-во</span>
        <span>Цена</span>
        <span>Сумма</span>
        <span>Отгрузка</span>
      </div>
      <ol className="items__list">
        {order.items.map((item) => (
          <ItemRow key={item.id} item={item} snapshot={snapshot} />
        ))}
      </ol>

      <div className="total">
        <p className="total__row">
          <span>
            {priced.length === 0
              ? 'Итого'
              : isFinal
                ? `Итого за ${plural(priced.length, 'позицию', 'позиции', 'позиций')}`
                : `Итого за ${priced.length} из ${order.totalCount} позиций`}
          </span>
          <strong>{priced.length === 0 ? 'Пока не рассчитано' : formatMoney(sumPriced(order.items))}</strong>
        </p>
        <p className="total__note">{totalNote(snapshot, unpricedIds)}</p>
      </div>
    </section>
  );
}
