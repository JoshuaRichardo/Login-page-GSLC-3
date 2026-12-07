import { User } from 'firebase/auth';
import { collection, doc, onSnapshot, runTransaction, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';
import { generateJoinCode, normalizeCode } from '../domain/input';

export interface Member {
  uid: string;
  name: string;
  email: string;
  role: 'owner' | 'cashier';
  status: 'pending' | 'active';
}

export async function createStore(user: User, name: string, storeName: string): Promise<void> {
  const storeRef = doc(collection(db, 'stores'));
  const profile = { name: name.trim(), email: user.email };

  for (let attempt = 0; attempt < 3; attempt++) {
    const joinCode = generateJoinCode();
    const created = await runTransaction(db, async (tx) => {
      const codeRef = doc(db, 'storeCodes', joinCode);
      if ((await tx.get(codeRef)).exists()) return false;
      tx.set(storeRef, { name: storeName.trim(), ownerId: user.uid, joinCode, createdAt: serverTimestamp() });
      tx.set(codeRef, { storeId: storeRef.id });
      tx.set(doc(storeRef, 'members', user.uid), { ...profile, role: 'owner', status: 'active', joinCode });
      tx.set(doc(db, 'users', user.uid), { ...profile, storeId: storeRef.id });
      return true;
    });
    if (created) return;
  }
  throw new Error('store/code-taken');
}

export async function joinStore(user: User, name: string, code: string): Promise<void> {
  const joinCode = normalizeCode(code);
  if (!joinCode) throw new Error('store/code-not-found');
  const profile = { name: name.trim(), email: user.email };

  await runTransaction(db, async (tx) => {
    const found = await tx.get(doc(db, 'storeCodes', joinCode));
    if (!found.exists()) throw new Error('store/code-not-found');
    const storeId: string = found.data().storeId;
    const memberRef = doc(db, 'stores', storeId, 'members', user.uid);
    const existing = await tx.get(memberRef);
    if (!existing.exists()) {
      tx.set(memberRef, { ...profile, role: 'cashier', status: 'pending', joinCode });
    }
    tx.set(doc(db, 'users', user.uid), { ...profile, storeId });
  });
}

export function watchMembers(
  storeId: string,
  onData: (members: Member[]) => void,
  onError: (error: unknown) => void,
): () => void {
  return onSnapshot(
    collection(db, 'stores', storeId, 'members'),
    (snapshot) => onData(snapshot.docs.map((d) => ({ ...(d.data() as Omit<Member, 'uid'>), uid: d.id }))),
    onError,
  );
}

export function approveMember(storeId: string, uid: string): Promise<void> {
  return runTransaction(db, async (tx) => {
    tx.update(doc(db, 'stores', storeId, 'members', uid), { status: 'active' });
  });
}

export function removeMember(storeId: string, uid: string): Promise<void> {
  return runTransaction(db, async (tx) => {
    tx.delete(doc(db, 'stores', storeId, 'members', uid));
  });
}
