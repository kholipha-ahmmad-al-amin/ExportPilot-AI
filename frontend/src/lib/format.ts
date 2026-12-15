// Number, money and date formatting for Bangla and English.
// Estimates must be labelled by callers; these helpers only format.
export function formatNumber(value: number, lang: 'bn' | 'en' = 'en'): string {
  if (!Number.isFinite(value)) return '-';
  return new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en-US').format(value);
}

export function formatBdt(value: number, lang: 'bn' | 'en' = 'en'): string {
  if (!Number.isFinite(value)) return '-';
  return `${formatNumber(Math.round(value), lang)} BDT`;
}

export function formatUsd(value: number): string {
  if (!Number.isFinite(value)) return '-';
  return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatDate(iso: string | null | undefined, lang: 'bn' | 'en' = 'en'): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function daysUntil(iso: string | null | undefined): number | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return Math.ceil((d.getTime() - Date.now()) / 86400000);
}

export function expiryLabel(iso: string | null | undefined): string {
  const days = daysUntil(iso);
  if (days === null) return 'No expiry date recorded';
  if (days < 0) return `Expired ${Math.abs(days)} days ago`;
  if (days === 0) return 'Expires today';
  if (days <= 30) return `Expires in ${days} days`;
  return `Valid for ${days} more days`;
}

export function maskPhone(phone: string | null | undefined): string {
  if (!phone) return 'Hidden until contact is agreed';
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 7) return 'Hidden until contact is agreed';
  return `${phone.slice(0, 4)}***${digits.slice(-2)}`;
}
