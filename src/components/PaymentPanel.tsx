import { formatMoney, plural } from '../domain/format';
import { isPriced, sumPriced } from '../domain/order';
import { PAYMENTS, type BuyerAction, type Snapshot } from '../domain/statuses';
import type { Order } from '../domain/types';

interface Props {
  snapshot: Snapshot;
  order: Order;
  onAction: (action: BuyerAction) => void;
}

export function PaymentPanel({ snapshot, order, onAction }: Props) {
  const payment = PAYMENTS[snapshot.payment];
  const pricedCount = order.items.filter(isPriced).length;
  const isFinal = snapshot.unpriced === 'excluded';

  return (
    <section className="payment" id="payment" aria-labelledby="payment-title">
      <h2 id="payment-title">Оплата</h2>
      <p className={`payment__status payment__status--${snapshot.payment}`}>{payment.name}</p>

      {pricedCount > 0 && (
        <p className="payment__sum">
          <strong>{formatMoney(sumPriced(order.items))}</strong>
          <span>
            {isFinal
              ? `Окончательная сумма за ${plural(pricedCount, 'позицию', 'позиции', 'позиций')}`
              : `За ${pricedCount} из ${order.totalCount} позиций, предварительно`}
          </span>
        </p>
      )}
      <p className="payment__hint">{payment.hint}</p>

      {snapshot.payment !== 'not_issued' && (
        <div className="payment__invoice">
          <p>
            {isFinal ? 'Счёт' : 'Предварительный счёт'}{' '}
            <span className="nowrap">{order.invoice.number}</span>
          </p>
          <a
            className={snapshot.payment === 'awaiting' ? 'button button--primary' : 'button'}
            href={`${import.meta.env.BASE_URL}${order.invoice.filename}`}
            download={`schet-${order.invoice.number}.pdf`}
          >
            Скачать счёт, PDF
          </a>
          {snapshot.payment === 'awaiting' && (
            <button type="button" className="button" onClick={() => onAction('report_payment')}>
              Сообщить об оплате
            </button>
          )}
          <p className="payment__note">{order.invoice.note}</p>
        </div>
      )}
    </section>
  );
}
