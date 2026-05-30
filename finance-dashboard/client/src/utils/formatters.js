import { format, parseISO } from 'date-fns';

export function formatCurrency(amount) {
  const value = Number.isFinite(Number(amount)) ? Number(amount) : 0;

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatDate(dateStr) {
  if (!dateStr) return '-';

  try {
    return format(parseISO(dateStr), 'dd MMM yyyy');
  } catch {
    return '-';
  }
}

export function formatDateShort(dateStr) {
  if (!dateStr) return '-';

  try {
    return format(parseISO(dateStr), 'dd MMM');
  } catch {
    return '-';
  }
}

export function truncateText(str, n) {
  if (!str) return '-';
  return str.length > n ? `${str.slice(0, n)}...` : str;
}

export function capitalizeFirst(str) {
  if (!str) return '';
  return `${str.charAt(0).toUpperCase()}${str.slice(1)}`;
}

export function formatK(amount) {
  const value = Number(amount || 0);

  if (Math.abs(value) >= 1000000) {
    return `${(value / 1000000).toFixed(1).replace(/\.0$/, '')}M`;
  }

  if (Math.abs(value) >= 1000) {
    return `${(value / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  }

  return `${Math.round(value)}`;
}
