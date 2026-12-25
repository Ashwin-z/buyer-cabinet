import { formatEta, formatMoney, keepUnits } from '../domain/format';
import { isPriced } from '../domain/order';
import type { Snapshot, UnpricedReason } from '../domain/statuses';
import type { OrderItem } from '../domain/types';

/** Вместо пустых ячеек или «0 ₽» объясняем, почему цены нет. */
const UNPRICED: Record<UnpricedReason, { title: string; text: string; price: string; total: string }> = {
  queued: {
    title: 'Ждёт подбора', text: 'Цена и срок появятся после подбора',
    price: 'Пока нет', total: 'Не рассчитана',
  },
  searching: {
    title: 'Подбираем товар', text: 'Цена и срок появятся, когда найдём подходящий',
    price: 'Пока нет', total: 'Не входит в итог',
  },
  not_found: {
    title: 'Подходящий товар не нашли', text: 'Решите, продолжать ли заказ без этой позиции',
    price: 'Нет', total: 'Не входит в итог',
  },
  excluded: {
    title: 'Не входит в заказ', text: 'Вы согласились продолжить без этой позиции',
    price: 'Нет', total: 'Не входит в итог',
  },
};

function shippingText(item: OrderItem, snapshot: Snapshot): string {
  if (snapshot.id === 'shipped') return isPriced(item) ? 'Отгружено' : 'Не отгружается';
  if (item.shippingEta) return formatEta(item.shippingEta);
  return snapshot.unpriced === 'excluded' ? 'Не отгружается' : 'Пока неизвестна';
}

export function ItemRow({ item, snapshot }: { item: OrderItem; snapshot: Snapshot }) {
  const priced = isPriced(item);
  const unpriced = UNPRICED[snapshot.unpriced];

  return (
    <li className={priced ? 'item' : `item item--unpriced item--${snapshot.unpriced}`}>
      <span className="item__number">{item.id}</span>
      <div className="item__names">
        <p className="item__asked">
          <span className="visually-hidden">В вашей заявке: </span>
          {keepUnits(item.clientName)}
        </p>
        {priced ? (
          <p className="item__offer">
            <span className="visually-hidden">Предлагаем: </span>
            {keepUnits(item.supplierName)}
            <small>Артикул {item.supplierSku}</small>
          </p>
        ) : (
          <p className="item__offer">
            {unpriced.title}
            <small>{unpriced.text}</small>
          </p>
        )}
      </div>
      <dl className="item__facts">
        <div>
          <dt>Количество</dt>
          <dd>{item.quantity}&nbsp;{item.unit}</dd>
        </div>
        <div>
          <dt>Цена</dt>
          <dd>{priced ? formatMoney(item.unitPriceKopecks) : unpriced.price}</dd>
        </div>
        <div className="item__sum">
          <dt>Сумма</dt>
          <dd>{priced ? formatMoney(item.lineTotalKopecks) : unpriced.total}</dd>
        </div>
        <div className="item__ship">
          <dt>Отгрузка</dt>
          <dd>{shippingText(item, snapshot)}</dd>
        </div>
      </dl>
    </li>
  );
}
