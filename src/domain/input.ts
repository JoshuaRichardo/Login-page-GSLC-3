export function parseWholeNumber(text: string): number | null {
  const value = text.trim();
  if (!/^(\d+|\d{1,3}(\.\d{3})+)$/.test(value)) return null;
  const result = Number(value.replace(/\./g, ''));
  return Number.isSafeInteger(result) ? result : null;
}

export function normalizeCode(text: string): string {
  return text.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateJoinCode(random: () => number = Math.random): string {
  return Array.from({ length: 6 }, () => ALPHABET[Math.floor(random() * ALPHABET.length)]).join('');
}

export function confirmPasswordError(password: string, confirmation: string): string | null {
  if (confirmation === '' || confirmation === password) return null;
  return 'Password tidak sama.';
}
