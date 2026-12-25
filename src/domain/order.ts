import type { Order, OrderItem, PricedItem } from './types';

/** Нет цены — это «ещё не оценено», а не ноль, поэтому проверяем null явно. */
export function isPriced(item: OrderItem): item is PricedItem {
  return item.supplierName !== null && item.unitPriceKopecks !== null && item.lineTotalKopecks !== null;
}

export function sumPriced(items: OrderItem[]): number {
  return items.filter(isPriced).reduce((sum, item) => sum + item.lineTotalKopecks, 0);
}

/** Для состояния «заявка принята»: те же строки, но предложений ещё нет. */
export function withoutOffers(order: Order): Order {
  return {
    ...order,
    items: order.items.map((item) => ({
      ...item,
      supplierName: null,
      supplierSku: null,
      unitPriceKopecks: null,
      lineTotalKopecks: null,
      shippingEta: null,
      status: 'pending',
    })),
  };
}
