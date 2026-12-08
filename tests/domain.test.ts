import test from 'node:test';
import assert from 'node:assert/strict';
import { getStatus, describeStock, formatRupiah, formatDate, applyDelta, SAMPLE_ITEMS } from '../src/domain/stock.ts';
import { parseWholeNumber, normalizeCode, generateJoinCode, confirmPasswordError } from '../src/domain/input.ts';
import { errorMessage } from '../src/domain/errors.ts';

test('status', () => {
  assert.equal(getStatus(0, 10), 'HABIS');
  assert.equal(getStatus(10, 10), 'MENIPIS');
  assert.equal(getStatus(11, 10), 'AMAN');
  assert.equal(getStatus(0, 0), 'HABIS');
});
test('teks', () => {
  assert.equal(describeStock(42, 'Karung'), 'Sisa 42 Karung');
  assert.equal(describeStock(0, 'Dus'), 'Stok Habis (0 Dus)');
  assert.equal(formatRupiah(75000), 'Rp 75.000');
  assert.equal(formatRupiah(0), 'Rp 0');
  assert.equal(formatDate(new Date(2026, 9, 12)), '12 Okt 2026');
  assert.equal(formatDate(null), '-');
});
test('delta', () => {
  assert.equal(applyDelta(5, -5), 0);
  assert.throws(() => applyDelta(5, -6), /stock\/negative/);
});
test('barang contoh', () => {
  assert.deepEqual(SAMPLE_ITEMS.map(i => [i.quantity, i.unit, i.price, i.minStock]),
    [[42, 'Karung', 75000, 10], [5, 'Pouch', 32000, 10], [0, 'Dus', 12500, 10]]);
});
test('input', () => {
  assert.equal(parseWholeNumber(' 75.000 '), 75000);
  for (const bad of ['', '-1', '1,5', 'abc', '1.5', '99999999999999999999']) assert.equal(parseWholeNumber(bad), null);
  assert.equal(normalizeCode(' ab c2-3x '), 'ABC23X');
  assert.match(generateJoinCode(), /^[A-HJ-NP-Z2-9]{6}$/);
  assert.equal(generateJoinCode(() => 0), 'AAAAAA');
});
test('pesan galat', () => {
  assert.equal(errorMessage({ code: 'auth/email-already-in-use' }), 'Email sudah terdaftar.');
  assert.equal(errorMessage({ code: 'auth/invalid-credential' }), 'Email atau password salah.');
  assert.equal(errorMessage({ code: 'auth/invalid-email' }), 'Format email tidak valid.');
  assert.equal(errorMessage({ code: 'auth/weak-password' }), 'Password minimal 6 karakter.');
  assert.equal(errorMessage({ code: 'auth/network-request-failed' }), 'Tidak ada koneksi internet.');
  assert.equal(errorMessage({ code: 'unavailable' }), 'Tidak ada koneksi internet.');
  assert.equal(errorMessage(new Error('store/code-not-found')), 'Kode toko tidak ditemukan.');
  assert.equal(errorMessage(new Error('stock/negative')), 'Stok tidak boleh kurang dari 0.');
  assert.equal(errorMessage({ code: 'permission-denied' }), 'Kamu tidak punya akses untuk ini.');
  assert.equal(errorMessage(null), 'Terjadi kesalahan. Coba lagi.');
});
test('konfirmasi password', () => {
  assert.equal(confirmPasswordError('rahasia1', ''), null);
  assert.equal(confirmPasswordError('rahasia1', 'rahasia1'), null);
  assert.equal(confirmPasswordError('rahasia1', 'rahasia2'), 'Password tidak sama.');
  assert.equal(confirmPasswordError('rahasia1', 'Rahasia1'), 'Password tidak sama.');
  assert.equal(confirmPasswordError('rahasia1', 'rahasia1 '), 'Password tidak sama.');
});
