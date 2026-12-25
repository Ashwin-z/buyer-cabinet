import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_SNAPSHOT, parseSnapshotId, type SnapshotId } from './domain/statuses';

const read = () => parseSnapshotId(new URLSearchParams(window.location.search).get('state'));

/** Состояние хранится в адресе (?state=payment): на любое можно дать ссылку, «Назад» работает. */
export function useSnapshot(): [SnapshotId, (id: SnapshotId) => void] {
  const [id, setId] = useState(read);

  useEffect(() => {
    const onPopState = () => setId(read());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const change = useCallback((next: SnapshotId) => {
    const url = new URL(window.location.href);
    if (next === DEFAULT_SNAPSHOT) url.searchParams.delete('state');
    else url.searchParams.set('state', next);
    window.history.pushState(null, '', url);
    setId(next);
  }, []);

  return [id, change];
}
