import test, { before, beforeEach, after } from 'node:test';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, collection, writeBatch, serverTimestamp, runTransaction } from 'firebase/firestore';

let env;
const item = (uid, extra = {}) => ({ name: 'Beras', sku: 'B1', unit: 'Karung', icon: 'rice-bowl', quantity: 5, minStock: 10, price: 1000, updatedAt: serverTimestamp(), updatedBy: uid, ...extra });
const member = (role, status, joinCode) => ({ name: 'N', email: 'n@x.id', role, status, joinCode });
const as = (uid) => env.authenticatedContext(uid, { email: 'n@x.id' }).firestore();

function newStore(db, uid, s, code) {
  const b = writeBatch(db);
  b.set(doc(db, 'stores', s), { name: 'Toko', ownerId: uid, joinCode: code, createdAt: serverTimestamp() });
  b.set(doc(db, 'storeCodes', code), { storeId: s });
  b.set(doc(db, 'stores', s, 'members', uid), member('owner', 'active', code));
  b.set(doc(db, 'users', uid), { name: 'N', email: 'n@x.id', storeId: s });
  return b.commit();
}

before(async () => {
  env = await initializeTestEnvironment({ projectId: 'demo-kasir', firestore: { rules: readFileSync('firestore.rules', 'utf8') } });
});
beforeEach(async () => {
  await env.clearFirestore();
  await newStore(as('oa'), 'oa', 'A', 'AAAAAA');
  await newStore(as('ob'), 'ob', 'B', 'BBBBBB');
  await env.withSecurityRulesDisabled(async (c) => {
    const db = c.firestore();
    await setDoc(doc(db, 'stores/A/members/ka'), member('cashier', 'active', 'AAAAAA'));
    await setDoc(doc(db, 'stores/A/members/pa'), member('cashier', 'pending', 'AAAAAA'));
    await setDoc(doc(db, 'stores/A/items/i1'), item('oa'));
  });
});
after(() => env.cleanup());

const i1 = (uid) => doc(as(uid), 'stores/A/items/i1');
const touch = (uid, extra) => updateDoc(i1(uid), { updatedAt: serverTimestamp(), updatedBy: uid, ...extra });

test('orang luar dan kasir menunggu tidak bisa membaca', async () => {
  await assertFails(getDoc(i1('pa')));
  await assertFails(getDoc(i1('ob')));
  await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), 'storeCodes/AAAAAA')));
  await assertFails(getDocs(collection(as('oa'), 'storeCodes')));
});
test('kasir dibatasi', async () => {
  await assertFails(touch('ka', { price: 1 }));
  await assertFails(deleteDoc(i1('ka')));
  await assertFails(updateDoc(doc(as('ka'), 'stores/A/members/ka'), { role: 'owner' }));
  await assertFails(updateDoc(doc(as('pa'), 'stores/A/members/pa'), { status: 'active' }));
  await assertFails(setDoc(doc(as('ka'), 'stores/A/items/baru'), item('ka')));
});
test('pendaftaran curang ditolak', async () => {
  await assertFails(setDoc(doc(as('x'), 'stores/A/members/x'), member('owner', 'active', 'AAAAAA')));
  await assertFails(setDoc(doc(as('x'), 'stores/A/members/x'), member('cashier', 'pending', 'BBBBBB')));
  await assertFails(setDoc(doc(as('x'), 'stores/A/members/x'), member('cashier', 'active', 'AAAAAA')));
  await assertFails(newStore(as('x'), 'x', 'C', 'AAAAAA'));
  await assertFails(setDoc(doc(as('x'), 'stores/A/members/x'), { ...member('cashier', 'pending', 'AAAAAA'), email: 'palsu@x.id' }));
});
test('angka tidak valid ditolak', async () => {
  await assertFails(touch('ka', { quantity: -1 }));
  await assertFails(touch('oa', { quantity: 1.5 }));
});
test('aksi yang sah berhasil', async () => {
  await assertSucceeds(getDoc(i1('ka')));
  await assertSucceeds(touch('ka', { quantity: 7 }));
  await assertSucceeds(setDoc(doc(as('oa'), 'stores/A/items/i2'), item('oa')));
  await assertSucceeds(deleteDoc(doc(as('oa'), 'stores/A/items/i2')));
  await assertSucceeds(updateDoc(doc(as('oa'), 'stores/A/members/pa'), { status: 'active' }));
  await assertSucceeds(newStore(as('n'), 'n', 'N', 'CCCCCC'));
  await assertSucceeds(setDoc(doc(as('j'), 'stores/A/members/j'), member('cashier', 'pending', 'AAAAAA')));
  await assertSucceeds(getDoc(doc(as('z'), 'stores/A/members/z')));
});
test('kasir yang dikeluarkan kehilangan akses', async () => {
  await assertSucceeds(deleteDoc(doc(as('oa'), 'stores/A/members/ka')));
  await assertFails(getDoc(i1('ka')));
});

// Bentuk transaksi yang sama dengan src/services/store.ts.
test('transaksi buat toko seperti di aplikasi', async () => {
  const db = as('n');
  await assertSucceeds(runTransaction(db, async (tx) => {
    await tx.get(doc(db, 'storeCodes/DDDDDD'));
    tx.set(doc(db, 'stores/D'), { name: 'Toko', ownerId: 'n', joinCode: 'DDDDDD', createdAt: serverTimestamp() });
    tx.set(doc(db, 'storeCodes/DDDDDD'), { storeId: 'D' });
    tx.set(doc(db, 'stores/D/members/n'), member('owner', 'active', 'DDDDDD'));
    tx.set(doc(db, 'users/n'), { name: 'N', email: 'n@x.id', storeId: 'D' });
  }));
});
test('transaksi gabung toko seperti di aplikasi', async () => {
  const db = as('j');
  await assertSucceeds(runTransaction(db, async (tx) => {
    await tx.get(doc(db, 'storeCodes/AAAAAA'));
    await tx.get(doc(db, 'stores/A/members/j'));
    tx.set(doc(db, 'stores/A/members/j'), member('cashier', 'pending', 'AAAAAA'));
    tx.set(doc(db, 'users/j'), { name: 'N', email: 'n@x.id', storeId: 'A' });
  }));
});
test('daftar anggota, toko, dan profil dibatasi', async () => {
  await assertSucceeds(getDocs(collection(as('oa'), 'stores/A/members')));
  await assertFails(getDocs(collection(as('ka'), 'stores/A/members')));
  await assertFails(getDocs(collection(as('pa'), 'stores/A/members')));
  await assertSucceeds(getDoc(doc(as('oa'), 'stores/A')));
  await assertSucceeds(getDoc(doc(as('ka'), 'stores/A')));
  await assertFails(getDoc(doc(as('pa'), 'stores/A')));
  await assertFails(getDoc(doc(as('ob'), 'stores/A')));
  await assertFails(getDoc(doc(as('ob'), 'users/oa')));
  await assertFails(setDoc(doc(as('ob'), 'users/oa'), { storeId: 'B' }));
});
test('pemilik mengubah data barang tanpa mengirim quantity', async () => {
  await assertSucceeds(touch('oa', { price: 2000 }));
});
