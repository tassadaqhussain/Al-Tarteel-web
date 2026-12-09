export const CURRENCIES = [
  'USD', 'EUR', 'GBP', 'SAR', 'AED', 'QAR', 'KWD', 'BHD', 'OMR', 'PKR', 'INR', 'BDT', 'AFN', 'IRR',
  'TRY', 'EGP', 'JOD', 'SYP', 'LBP', 'IQD', 'YER', 'MAD', 'DZD', 'TND', 'NGN', 'ZAR', 'KES', 'MYR', 'IDR', 'SGD', 'CAD', 'AUD', 'RUB', 'CNY', 'JPY',
] as const;

/** Money for display. Falls back to plain digits if Intl rejects the currency. */
export function formatMoney(locale: string, currency: string, value: number): string {
  try {
    return new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 2 }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
}

export function formatNumber(locale: string, value: number, digits = 2): string {
  try {
    return new Intl.NumberFormat(locale, { maximumFractionDigits: digits }).format(value);
  } catch {
    return value.toFixed(digits);
  }
}

export function formatDate(locale: string, iso: string): string {
  try {
    return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export function formatPercent(locale: string, value: number): string {
  try {
    return new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(value) + '%';
  } catch {
    return `${value.toFixed(2)}%`;
  }
}

/** Save a text file entirely client-side (nothing is uploaded). */
export function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
