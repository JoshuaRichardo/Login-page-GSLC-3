import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { doc, DocumentSnapshot, onSnapshot } from 'firebase/firestore';
import { auth, db, isConfigured } from '../firebase/config';
import { errorMessage } from '../domain/errors';

export type Session =
  | { state: 'loading'; error?: string }
  | { state: 'signedOut' }
  | { state: 'noStore'; user: User; name: string }
  | { state: 'pending'; user: User; name: string }
  | {
      state: 'active'; user: User; name: string;
      storeId: string; storeName: string; joinCode: string; role: 'owner' | 'cashier';
    };

interface SessionValue {
  session: Session;
  /** Pesan dari penyimpanan toko yang gagal, ditampilkan di layar berikutnya. */
  notice: string | null;
  /** Menahan layar selama toko dibuat atau digabungi setelah login. */
  runSetup: (task: () => Promise<void>) => Promise<void>;
}

const SessionContext = createContext<SessionValue | null>(null);

type Data<T> = { key: string; value: T | null } | null;

/** Mendengarkan satu dokumen. undefined = belum diketahui, null = tidak ada. */
function useDocument<T>(path: string | null, onError: (error: unknown) => void): T | null | undefined {
  const [data, setData] = useState<Data<T>>(null);

  useEffect(() => {
    if (!path) return;
    return onSnapshot(
      doc(db, path),
      { includeMetadataChanges: true },
      (snapshot: DocumentSnapshot) => {
        if (!snapshot.exists() && snapshot.metadata.fromCache) return;
        setData({ key: path, value: snapshot.exists() ? (snapshot.data() as T) : null });
      },
      onError,
    );
  }, [path, onError]);
  
  return path && data?.key === path ? data.value : undefined;
}

interface Profile { name: string; storeId: string }
interface Membership { role: 'owner' | 'cashier'; status: 'pending' | 'active' }
interface Store { name: string; joinCode: string }

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null | undefined>(isConfigured ? undefined : null);
  const [error, setError] = useState<string | undefined>();
  const [notice, setNotice] = useState<string | null>(null);
  const [settingUp, setSettingUp] = useState(false);

  useEffect(() => {
    if (!isConfigured) return;
    return onAuthStateChanged(auth, (next) => {
      setUser(next);
      setError(undefined);
      if (!next) setNotice(null);
    });
  }, []);

  const onError = useCallback((e: unknown) => setError(errorMessage(e)), []);
  // toko bisa ditolak sesaat ketika akses dicabut; status anggota yang menentukan.
  const ignore = useCallback(() => {}, []);

  const profile = useDocument<Profile>(user ? `users/${user.uid}` : null, onError);
  const storeId = profile?.storeId;
  const member = useDocument<Membership>(user && storeId ? `stores/${storeId}/members/${user.uid}` : null, onError);
  const active = member?.status === 'active';
  const store = useDocument<Store>(storeId && active ? `stores/${storeId}` : null, ignore);

  const runSetup = useCallback(async (task: () => Promise<void>) => {
    setSettingUp(true);
    setNotice(null);
    try {
      await task();
    } catch (e) {
      setNotice(errorMessage(e));
      throw e;
    } finally {
      setSettingUp(false);
    }
  }, []);

  let session: Session;
  const name = profile?.name ?? user?.displayName ?? '';
  if (user === null) session = { state: 'signedOut' };
  else if (user === undefined || settingUp) session = { state: 'loading' };
  else if (error) session = { state: 'loading', error };
  else if (profile === undefined) session = { state: 'loading' };
  else if (profile === null) session = { state: 'noStore', user, name };
  else if (member === undefined) session = { state: 'loading' };
  else if (member === null) session = { state: 'noStore', user, name };
  else if (!active) session = { state: 'pending', user, name };
  else if (!store) session = { state: 'loading' };
  else {
    session = {
      state: 'active', user, name, storeId: profile.storeId,
      storeName: store.name, joinCode: store.joinCode, role: member.role,
    };
  }

  return <SessionContext.Provider value={{ session, notice, runSetup }}>{children}</SessionContext.Provider>;
}

function useSessionValue(): SessionValue {
  const value = useContext(SessionContext);
  if (!value) throw new Error('SessionProvider belum dipasang');
  return value;
}

export const useSession = () => useSessionValue().session;
export const useSetup = () => {
  const { notice, runSetup } = useSessionValue();
  return { notice, runSetup };
};

/** Khusus layar yang hanya tampil untuk anggota aktif. */
export function useActiveSession() {
  const session = useSession();
  return session.state === 'active' ? session : null;
}
