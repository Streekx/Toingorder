export function formatInr(amount: number, showDecimals = false): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (showDecimals) {
    const rounded = Math.round(safe * 100) / 100;
    const isInt = Number.isInteger(rounded);
    return `₹${isInt ? rounded : rounded.toFixed(2)}`;
  }
  return `₹${Math.round(safe)}`;
}

export function normalizeIndianPhoneDigits(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, 10);
}

export function validateIndianMobile(digits: string): { valid: boolean; error?: string } {
  const cleaned = digits.replace(/\D/g, '');
  if (!cleaned) {
    return { valid: false, error: 'Enter your 10-digit mobile number.' };
  }
  if (cleaned.length !== 10) {
    return { valid: false, error: 'Mobile number must be exactly 10 digits.' };
  }
  if (!/^[6-9]\d{9}$/.test(cleaned)) {
    return { valid: false, error: 'Enter a valid Indian mobile number starting with 6, 7, 8, or 9.' };
  }
  return { valid: true };
}

export function formatE164India(digits: string): string {
  return `+91${digits.replace(/\D/g, '').slice(0, 10)}`;
}

export function maskPhoneNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 4) return phone;
  const last4 = digits.slice(-4);
  return `+91 ••••••${last4}`;
}

export function formatOrderDate(iso: string): string {
  try {
    const date = new Date(iso);
    return date.toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}
