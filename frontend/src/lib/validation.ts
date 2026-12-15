// Shared form validation. Messages are plain and say how to fix the field.
export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

export function emailError(v: string): string | null {
  if (!v.trim()) return 'Enter your email address.';
  if (!isEmail(v)) return 'Enter a valid email address, for example name@company.com.';
  return null;
}

export function passwordError(v: string, min = 12): string | null {
  if (!v) return 'Enter a password.';
  if (v.length < min) return `Use at least ${min} characters.`;
  if (!/[A-Za-z]/.test(v) || !/[0-9]/.test(v)) return 'Use letters and at least one number.';
  return null;
}

export function requiredError(v: string, label: string, max = 255): string | null {
  if (!v.trim()) return `Enter ${label}.`;
  if (v.trim().length > max) return `${label} must be ${max} characters or fewer.`;
  return null;
}

export function positiveNumberError(v: string, label: string, max = 1_000_000): string | null {
  if (!v.trim()) return `Enter ${label}.`;
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) return `${label} must be a number above zero.`;
  if (n > max) return `${label} looks too large. Check the unit and try again.`;
  return null;
}

export function percentError(v: string, label: string, max = 100): string | null {
  const n = Number(v);
  if (!v.trim() || !Number.isFinite(n) || n < 0 || n > max) return `${label} must be between 0 and ${max}.`;
  return null;
}

export function phoneError(v: string): string | null {
  if (!v.trim()) return null; // optional where used
  const digits = v.replace(/[\s()-]/g, '');
  if (!/^\+?[0-9]{7,15}$/.test(digits)) return 'Enter a valid phone number with country code.';
  return null;
}

export function hsCodeError(v: string): string | null {
  if (!v.trim()) return null;
  if (!/^\d{4}(\.\d{2}){0,2}$/.test(v.trim())) return 'HS code looks like 4202.92.10. Check the digits.';
  return null;
}

export function firstError(errors: Array<string | null>): string | null {
  return errors.find(Boolean) ?? null;
}
