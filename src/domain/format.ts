const NBSP = '\u00a0';

/** 13178600 → «131 786 ₽»; копейки показываем, только если они есть. */
export function formatMoney(kopecks: number): string {
  const fractionDigits = kopecks % 100 === 0 ? 0 : 2;
  const rubles = new Intl.NumberFormat('ru-RU', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
    useGrouping: true,
  }).format(kopecks / 100);
  return `${rubles.replace(/\s/g, NBSP)}${NBSP}₽`;
}

const rules = new Intl.PluralRules('ru-RU');

/** plural(3, 'позиция', 'позиции', 'позиций') → «3 позиции» */
export function plural(n: number, one: string, few: string, many: string): string {
  const rule = rules.select(n);
  const word = rule === 'one' ? one : rule === 'few' ? few : many;
  return `${n}${NBSP}${word}`;
}

/** Диапазоны в данных записаны дефисом: 2-3 → 2–3. */
export function formatEta(eta: string): string {
  return eta.replace(/(\d)-(\d)/g, '$1–$2');
}

/** Не отрываем единицу от числа при переносе: «3000 мм», «3 м». */
export function keepUnits(name: string): string {
  return name.replace(/(\d) (мм|м)(?![а-яё])/gi, `$1${NBSP}$2`);
}
