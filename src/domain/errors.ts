const OFFLINE = 'Tidak ada koneksi internet.';

const MESSAGES: Record<string, string> = {
  'auth/email-already-in-use': 'Email sudah terdaftar.',
  'auth/invalid-credential': 'Email atau password salah.',
  'auth/invalid-email': 'Format email tidak valid.',
  'auth/weak-password': 'Password minimal 6 karakter.',
  'auth/too-many-requests': 'Terlalu banyak percobaan. Coba lagi nanti.',
  'auth/network-request-failed': OFFLINE,
  unavailable: OFFLINE,
  'permission-denied': 'Kamu tidak punya akses untuk ini.',
  'store/code-not-found': 'Kode toko tidak ditemukan.',
  'stock/negative': 'Stok tidak boleh kurang dari 0.',
  'item/not-found': 'Barang sudah dihapus.',
};

export function errorMessage(error: unknown): string {
  const { code, message } = (error ?? {}) as { code?: string; message?: string };
  return MESSAGES[code ?? ''] ?? MESSAGES[message ?? ''] ?? 'Terjadi kesalahan. Coba lagi.';
}
