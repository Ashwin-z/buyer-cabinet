import { describe, expect, it } from 'vitest';
import orderJson from '../data/order.json';
import { formatEta, formatMoney, keepUnits, plural } from './format';
import { isPriced, sumPriced, withoutOffers } from './order';
import { SNAPSHOTS, SNAPSHOT_ORDER, applyAction, parseSnapshotId, stepStates } from './statuses';
import type { Order } from './types';

const data: Order = orderJson;

describe('данные заявки', () => {
  it('9 из 10 позиций оценены, итог 131 786 ₽ и совпадает с order.json', () => {
    expect(data.items).toHaveLength(data.totalCount);
    expect(data.items.filter(isPriced)).toHaveLength(orderJson.processedCount);
    expect(sumPriced(data.items)).toBe(13178600);
    expect(sumPriced(data.items)).toBe(data.totalKopecks);
  });

  it('сумма каждой строки равна цене, умноженной на количество', () => {
    for (const item of data.items.filter(isPriced)) {
      expect(item.unitPriceKopecks * item.quantity).toBe(item.lineTotalKopecks);
    }
  });

  it('без предложений ни одна строка не считается оценённой', () => {
    expect(withoutOffers(data).items.some(isPriced)).toBe(false);
  });
});

describe('статусы', () => {
  it('покупатель может выбрать только доступное действие', () => {
    expect(applyAction('decision', 'continue_without_item')).toBe('payment');
    expect(applyAction('decision', 'keep_searching')).toBe('matching');
    expect(applyAction('payment', 'report_payment')).toBe('checking');
    expect(applyAction('matching', 'report_payment')).toBe('matching');
  });

  it('работа над сборкой и отгрузка невозможны без оплаты', () => {
    for (const id of SNAPSHOT_ORDER) {
      const s = SNAPSHOTS[id];
      const started = (s.stage === 'assembly' && s.stageState !== 'waiting') || s.stage === 'shipping';
      expect(started).toBe(s.payment === 'paid');
    }
  });

  it('пройденные этапы идут перед текущим', () => {
    expect(stepStates(SNAPSHOTS.matching)).toEqual(['done', 'active', 'todo', 'todo', 'todo']);
    expect(stepStates(SNAPSHOTS.shipped)).toEqual(['done', 'done', 'done', 'done', 'done']);
  });

  it('неизвестное состояние в адресе заменяется исходным', () => {
    expect(parseSnapshotId('toString')).toBe('matching');
    expect(parseSnapshotId(null)).toBe('matching');
  });
});

describe('форматирование', () => {
  it('деньги, числа и сроки', () => {
    expect(formatMoney(13178600)).toBe('131\u00a0786\u00a0₽');
    expect(formatMoney(203850)).toBe('2\u00a0038,50\u00a0₽');
    expect(plural(9, 'позиция', 'позиции', 'позиций')).toBe('9\u00a0позиций');
    expect(formatEta('2-3 рабочих дня')).toBe('2–3 рабочих дня');
    expect(keepUnits('Труба, 3000 мм')).toBe('Труба, 3000\u00a0мм');
    expect(keepUnits('DN110 муфта')).toBe('DN110 муфта');
  });
});
