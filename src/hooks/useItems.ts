import { useEffect, useState } from 'react';
import { useActiveSession } from '../context/SessionContext';
import { errorMessage } from '../domain/errors';
import { Item } from '../domain/stock';
import { watchItems } from '../services/items';

export function useItems(): { items: Item[]; loading: boolean; error: string | null } {
  const storeId = useActiveSession()?.storeId;
  const [state, setState] = useState<{ items: Item[]; loading: boolean; error: string | null }>({
    items: [], loading: true, error: null,
  });

  useEffect(() => {
    if (!storeId) return;
    setState({ items: [], loading: true, error: null });
    return watchItems(
      storeId,
      (items) => setState({ items, loading: false, error: null }),
      (e) => setState({ items: [], loading: false, error: errorMessage(e) }),
    );
  }, [storeId]);

  return state;
}
