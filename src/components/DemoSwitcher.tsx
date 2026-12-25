import { SNAPSHOTS, SNAPSHOT_ORDER, type SnapshotId } from '../domain/statuses';

interface Props {
  current: SnapshotId;
  onChange: (id: SnapshotId) => void;
}

/** Инструмент проверяющего, а не часть кабинета, поэтому стоит над шапкой. */
export function DemoSwitcher({ current, onChange }: Props) {
  return (
    <aside className="demo" aria-label="Демонстрация состояний">
      <div className="wrap demo__row">
        <label className="demo__label" htmlFor="demo-state">
          Демо<span className="demo__label-rest">: состояние заявки</span>
        </label>
        <select
          id="demo-state"
          className="demo__select"
          value={current}
          onChange={(e) => onChange(e.target.value as SnapshotId)}
        >
          {SNAPSHOT_ORDER.map((id, i) => (
            <option key={id} value={id}>{i + 1}. {SNAPSHOTS[id].demoName}</option>
          ))}
        </select>
        <div className="demo__buttons">
          {SNAPSHOT_ORDER.map((id) => (
            <button key={id} type="button" aria-pressed={id === current} onClick={() => onChange(id)}>
              {SNAPSHOTS[id].demoName}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
