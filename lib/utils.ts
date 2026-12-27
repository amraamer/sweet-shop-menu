import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency: string = 'EGP'): string {
  const currencyLabels: Record<string, string> = {
    EGP: 'ج.م',
    SAR: 'ر.س',
    AED: 'د.إ',
    KWD: 'د.ك',
    USD: '$',
    EUR: '€',
    GBP: '£',
    INR: '₹',
  };

  const formattedNumber = amount.toLocaleString('en-US', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  });

  const label = currencyLabels[currency] || currency;

  if (['USD', 'EUR', 'GBP', 'INR'].includes(currency)) {
    return `${label}${formattedNumber}`;
  }

  return `${formattedNumber} ${label}`;
}
