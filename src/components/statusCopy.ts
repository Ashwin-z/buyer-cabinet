import { plural } from '../domain/format';
import { isPriced } from '../domain/order';
import type { SnapshotId } from '../domain/statuses';
import type { Order } from '../domain/types';

export interface StatusCopy {
  now: string;
  details: string;
  /** Что должен сделать покупатель; null — ничего. */
  todo: string | null;
  next: string;
}

/** Все тексты статусов в одном месте: их правит редактор, не трогая вёрстку. */
export function getStatusCopy(id: SnapshotId, order: Order): StatusCopy {
  const priced = order.items.filter(isPriced).length;
  const missing = order.items.find((item) => !isPriced(item));
  const missingName = missing ? `«${missing.clientName}»` : '';
  const pricedText = plural(priced, 'позиция', 'позиции', 'позиций');

  switch (id) {
    case 'received':
      return {
        now: 'Заявка у нас, начинаем подбор',
        details: `Получили список: ${plural(order.totalCount, 'позиция', 'позиции', 'позиций')}. Проверяем названия и количество.`,
        todo: null,
        next: 'Подберём товары поставщиков и покажем цены в этой заявке.',
      };
    case 'matching':
      return {
        now: `Подобрали ${priced} из ${order.totalCount} позиций, ищем последнюю`,
        details: `Ищем ${missingName}. Цены и сроки остальных позиций уже можно посмотреть.`,
        todo: null,
        next: 'Закончим подбор и попросим вас согласовать состав заказа.',
      };
    case 'decision':
      return {
        now: 'Одну позицию подобрать не удалось',
        details: `Не нашли подходящий товар для позиции ${missingName}. Остальные ${pricedText} готовы к оформлению.`,
        todo: 'Решите, как поступить с этой позицией',
        next: 'Если продолжите без неё, сразу выставим окончательный счёт. Если нет, вернёмся к подбору.',
      };
    case 'payment':
      return {
        now: 'Заказ согласован, ждём оплату',
        details: `В заказе ${pricedText}. Состав и сумма больше не изменятся.`,
        todo: 'Скачайте счёт, оплатите его и сообщите нам',
        next: 'Когда деньги поступят, начнём собирать заказ.',
      };
    case 'checking':
      return {
        now: 'Проверяем поступление оплаты',
        details: 'Вы сообщили, что счёт оплачен. Ждём подтверждения от банка.',
        todo: null,
        next: 'Когда деньги поступят, начнём собирать заказ.',
      };
    case 'assembly':
      return {
        now: 'Оплата получена, собираем заказ',
        details: 'Срок отгрузки указан у каждой позиции и считается со дня оплаты.',
        todo: null,
        next: 'Отгрузим позиции по мере готовности.',
      };
    case 'shipped':
      return {
        now: 'Заказ отгружен',
        details: `Отгрузили все оплаченные позиции: ${priced}.`,
        todo: null,
        next: 'По этой заявке с нашей стороны всё выполнено.',
      };
  }
}
