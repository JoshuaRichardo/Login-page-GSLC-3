import { collection, doc, onSnapshot, runTransaction, serverTimestamp, Timestamp } from 'firebase/firestore';
import { db } from '../firebase/config';
import { applyDelta, Item, ItemInput, SAMPLE_ITEMS } from '../domain/stock';

const itemsRef = (storeId: string) => collection(db, 'stores', storeId, 'items');
const stamp = (uid: string) => ({ updatedAt: serverTimestamp(), updatedBy: uid });

export function watchItems(
  storeId: string,
  onData: (items: Item[]) => void,
  onError: (error: unknown) => void,
): () => void {
  return onSnapshot(
    itemsRef(storeId),
    { includeMetadataChanges: true },
    (snapshot) => {
      if (snapshot.empty && snapshot.metadata.fromCache) return;
      const items = snapshot.docs.map((d) => {
        const data = d.data();
        const updatedAt = data.updatedAt as Timestamp | null;
        return { ...(data as ItemInput & { updatedBy: string }), id: d.id, updatedAt: updatedAt?.toDate() ?? null };
      });
      onData(items.sort((a, b) => a.name.localeCompare(b.name)));
    },
    onError,
  );
}

export function saveItem(storeId: string, uid: string, input: ItemInput, itemId?: string): Promise<void> {
  const ref = itemId ? doc(itemsRef(storeId), itemId) : doc(itemsRef(storeId));
  return runTransaction(db, async (tx) => {
    if (!itemId) {
      tx.set(ref, { ...input, ...stamp(uid) });
      return;
    }
    if (!(await tx.get(ref)).exists()) throw new Error('item/not-found');
    const { quantity: _quantity, ...details } = input;
    tx.update(ref, { ...details, ...stamp(uid) });
  });
}

export function adjustQuantity(storeId: string, uid: string, itemId: string, delta: number): Promise<void> {
  const ref = doc(itemsRef(storeId), itemId);
  return runTransaction(db, async (tx) => {
    const current = await tx.get(ref);
    if (!current.exists()) throw new Error('item/not-found');
    tx.update(ref, { quantity: applyDelta(current.data().quantity, delta), ...stamp(uid) });
  });
}

export function deleteItem(storeId: string, itemId: string): Promise<void> {
  return runTransaction(db, async (tx) => {
    tx.delete(doc(itemsRef(storeId), itemId));
  });
}

export function addSampleItems(storeId: string, uid: string): Promise<void> {
  const refs = SAMPLE_ITEMS.map((_, i) => doc(itemsRef(storeId), `sample-${i + 1}`));
  return runTransaction(db, async (tx) => {
    const existing = await Promise.all(refs.map((ref) => tx.get(ref)));
    refs.forEach((ref, i) => {
      if (!existing[i].exists()) tx.set(ref, { ...SAMPLE_ITEMS[i], ...stamp(uid) });
    });
  });
}
