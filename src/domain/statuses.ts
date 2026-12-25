/**
 * Два независимых процесса глазами покупателя.
 *
 * 1. Обработка заявки (stage) — что делает компания.
 * 2. Оплата (payment) — что происходит с деньгами.
 *
 * Они встречаются в одной точке: сборка начинается только после оплаты.
 * Состояние прототипа (Snapshot) — допустимая пара «этап + оплата»
 * плюс то, что стало с неподобранной позицией.
 */

export const STAGES = [
  { id: 'received', name: 'Заявка принята' },
  { id: 'matching', name: 'Подбор товаров' },
  { id: 'approval', name: 'Согласование' },
  { id: 'assembly', name: 'Сборка' },
  { id: 'shipping', name: 'Отгрузка' },
] as const;

export type StageId = (typeof STAGES)[number]['id'];

export type PaymentId = 'not_issued' | 'too_early' | 'awaiting' | 'checking' | 'paid';

export const PAYMENTS: Record<PaymentId, { name: string; hint: string }> = {
  not_issued: {
    name: 'Счёт ещё не готов',
    hint: 'Счёт появится здесь, когда подберём товары и узнаем цены.',
  },
  too_early: {
    name: 'Не оплачен, платить пока рано',
    hint: 'Счёт предварительный. Дождитесь окончательного: сумма может измениться.',
  },
  awaiting: {
    name: 'Ждём оплату',
    hint: 'Состав заказа согласован, сумма окончательная. После оплаты начнём сборку.',
  },
  checking: {
    name: 'Проверяем поступление',
    hint: 'Вы сообщили об оплате. Статус изменится, когда деньги поступят на счёт.',
  },
  paid: { name: 'Оплачен', hint: 'Деньги получены, доплачивать ничего не нужно.' },
};

/** Что стало со строками, для которых нет предложения. */
export type UnpricedReason = 'queued' | 'searching' | 'not_found' | 'excluded';

export type SnapshotId =
  | 'received'
  | 'matching'
  | 'decision'
  | 'payment'
  | 'checking'
  | 'assembly'
  | 'shipped';

export interface Snapshot {
  id: SnapshotId;
  /** Подпись в переключателе демонстрации. */
  demoName: string;
  stage: StageId;
  /** waiting: этап стоит, пока покупатель не сделает свою часть. */
  stageState: 'active' | 'waiting' | 'done';
  payment: PaymentId;
  unpriced: UnpricedReason;
  hasOffers: boolean;
}

export const SNAPSHOTS: Record<SnapshotId, Snapshot> = {
  received: {
    id: 'received', demoName: 'Заявка принята',
    stage: 'received', stageState: 'active', payment: 'not_issued', unpriced: 'queued', hasOffers: false,
  },
  matching: {
    id: 'matching', demoName: 'Подобрано 9 из 10',
    stage: 'matching', stageState: 'active', payment: 'too_early', unpriced: 'searching', hasOffers: true,
  },
  decision: {
    id: 'decision', demoName: 'Нужно решение',
    stage: 'approval', stageState: 'waiting', payment: 'too_early', unpriced: 'not_found', hasOffers: true,
  },
  payment: {
    id: 'payment', demoName: 'Ждём оплату',
    stage: 'assembly', stageState: 'waiting', payment: 'awaiting', unpriced: 'excluded', hasOffers: true,
  },
  checking: {
    id: 'checking', demoName: 'Проверяем платёж',
    stage: 'assembly', stageState: 'waiting', payment: 'checking', unpriced: 'excluded', hasOffers: true,
  },
  assembly: {
    id: 'assembly', demoName: 'Собираем заказ',
    stage: 'assembly', stageState: 'active', payment: 'paid', unpriced: 'excluded', hasOffers: true,
  },
  shipped: {
    id: 'shipped', demoName: 'Отгружено',
    stage: 'shipping', stageState: 'done', payment: 'paid', unpriced: 'excluded', hasOffers: true,
  },
};

export const SNAPSHOT_ORDER = Object.keys(SNAPSHOTS) as SnapshotId[];

/** Состояние из учебных данных: 9 из 10 подобраны, счёт не оплачен. */
export const DEFAULT_SNAPSHOT: SnapshotId = 'matching';

export type BuyerAction = 'continue_without_item' | 'keep_searching' | 'report_payment';

/** Переходы, которые запускает сам покупатель. Остальные делает компания. */
const BUYER_TRANSITIONS: Partial<Record<SnapshotId, Partial<Record<BuyerAction, SnapshotId>>>> = {
  decision: { continue_without_item: 'payment', keep_searching: 'matching' },
  payment: { report_payment: 'checking' },
};

/** Недопустимое действие не меняет состояние. */
export function applyAction(from: SnapshotId, action: BuyerAction): SnapshotId {
  return BUYER_TRANSITIONS[from]?.[action] ?? from;
}

export type StepState = 'done' | 'active' | 'waiting' | 'todo';

export function stepStates(snapshot: Snapshot): StepState[] {
  const current = STAGES.findIndex((stage) => stage.id === snapshot.stage);
  return STAGES.map((_, i) => (i < current ? 'done' : i === current ? snapshot.stageState : 'todo'));
}

export function parseSnapshotId(value: string | null): SnapshotId {
  return SNAPSHOT_ORDER.find((id) => id === value) ?? DEFAULT_SNAPSHOT;
}
