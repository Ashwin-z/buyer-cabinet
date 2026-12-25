import type { RefObject } from 'react';
import { STAGES, stepStates, type BuyerAction, type Snapshot, type StepState } from '../domain/statuses';
import type { Order } from '../domain/types';
import { getStatusCopy } from './statusCopy';

interface Props {
  snapshot: Snapshot;
  order: Order;
  onAction: (action: BuyerAction) => void;
  headlineRef: RefObject<HTMLHeadingElement | null>;
}

const STEP_LABEL: Record<StepState, string> = {
  done: 'Готово',
  active: 'Сейчас',
  waiting: 'Ждёт вас',
  todo: 'Впереди',
};

export function StatusPanel({ snapshot, order, onAction, headlineRef }: Props) {
  const copy = getStatusCopy(snapshot.id, order);
  const steps = stepStates(snapshot);

  // Пока банк подтверждает платёж, этап стоит, но уже не из-за покупателя.
  const label = (state: StepState) =>
    state === 'waiting' && snapshot.payment === 'checking' ? 'Ждёт оплату' : STEP_LABEL[state];

  return (
    <section className="status" aria-labelledby="status-title">
      <div aria-live="polite">
        <h2 id="status-title" className="status__now" ref={headlineRef} tabIndex={-1}>{copy.now}</h2>
        <p className="status__details">{copy.details}</p>
      </div>

      <h3 className="visually-hidden">Этапы обработки заявки</h3>
      <ol className="pipe">
        {STAGES.map((stage, i) => (
          <li
            key={stage.id}
            className={`pipe__step pipe__step--${steps[i]}`}
            aria-current={steps[i] === 'active' || steps[i] === 'waiting' ? 'step' : undefined}
          >
            <span className="pipe__tube" aria-hidden="true" />
            <span className="pipe__name">{stage.name}</span>
            <span className="pipe__state">{label(steps[i])}</span>
          </li>
        ))}
      </ol>

      <div className="status__guide">
        <div className={copy.todo ? 'todo todo--needed' : 'todo'}>
          <h3>Что нужно от вас</h3>
          <p>{copy.todo ?? 'Сейчас ничего делать не нужно'}</p>
          {snapshot.id === 'decision' && (
            <div className="actions">
              <button type="button" className="button button--primary" onClick={() => onAction('continue_without_item')}>
                Продолжить без неё
              </button>
              <button type="button" className="button" onClick={() => onAction('keep_searching')}>
                Искать дальше
              </button>
            </div>
          )}
          {snapshot.id === 'payment' && <a className="button button--primary" href="#payment">К счёту и оплате</a>}
        </div>
        <div>
          <h3>Что будет дальше</h3>
          <p>{copy.next}</p>
        </div>
      </div>
    </section>
  );
}
