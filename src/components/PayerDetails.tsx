import type { Order } from '../domain/types';

export function PayerDetails({ payer }: { payer: Order['payer'] }) {
  return (
    <section className="payer" aria-labelledby="payer-title">
      <h2 id="payer-title">Покупатель и плательщик</h2>
      <p className="payer__name">{payer.name}</p>
      <dl>
        <div><dt>ИНН</dt><dd>{payer.inn}</dd></div>
        <div><dt>КПП</dt><dd>{payer.kpp}</dd></div>
        <div><dt>Адрес</dt><dd>{payer.address}</dd></div>
        <div><dt>Почта</dt><dd>{payer.email}</dd></div>
      </dl>
      <p className="payer__note">{payer.note}</p>
    </section>
  );
}
