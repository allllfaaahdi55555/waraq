export function normalizeIsbn(raw: string) {
  return raw.normalize('NFKC').replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) % 16))
    .replace(/[\s\p{Pd}]/gu, '').toUpperCase();
}
function check13(prefix: string) {
  const sum = [...prefix].reduce((total, digit, i) => total + Number(digit) * (i % 2 ? 3 : 1), 0);
  return (10 - sum % 10) % 10;
}
export function isbn13(raw: string): string | undefined {
  const isbn = normalizeIsbn(raw);
  if (/^97[89]\d{10}$/.test(isbn) && check13(isbn.slice(0, -1)) === Number(isbn[12])) return isbn;
  if (!/^\d{9}[\dX]$/.test(isbn)) return;
  const sum = [...isbn].reduce((total, digit, i) => total + (digit === 'X' ? 10 : Number(digit)) * (10 - i), 0);
  if (sum % 11) return;
  const prefix = `978${isbn.slice(0, -1)}`;
  return `${prefix}${check13(prefix)}`;
}