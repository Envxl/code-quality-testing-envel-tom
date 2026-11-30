export const formatDate = (date?: string): string => {
  if (!date) return 'Invalid Date';
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime())
    ? 'Invalid Date'
    : `${parsed.getDate()}/${parsed.getMonth() + 1}/${parsed.getFullYear()}`;
};

export const formatPrice = (price: number | string): string => {
  if (!price) return '$0.00';

  try {
    const number_ = Number.parseFloat(String(price));
    if (Number.isNaN(number_)) return '$0.00';

    const parts = number_.toFixed(2).split('.');
    parts[0] = (parts[0] ?? '0').replaceAll(/\B(?=(\d{3})+(?!\d))/g, ',');

    return `$${parts.join('.')}`;
  } catch {
    return '$0.00';
  }
};

export const formatStock = (stock: number | string): string => {
  const stockNumber = Number.parseInt(String(stock), 10);

  if (Number.isNaN(stockNumber) || stockNumber === 0) {
    return 'Out of Stock';
  }
  if (stockNumber < 5) {
    return `Low Stock (${stockNumber} left)`;
  }
  return stockNumber < 10 ? `Limited Stock (${stockNumber} available)` : `In Stock (${stockNumber})`;
};

export const formatUserName = (firstname = '', lastname = ''): string => {
  if (!firstname && !lastname) return 'Unknown User';

  const first = (firstname || '').trim();
  const last = (lastname || '').trim();

  if (first && last) {
    return `${first.charAt(0).toUpperCase() + first.slice(1)} ${last.charAt(0).toUpperCase() + last.slice(1)}`;
  }
  if (first) {
    return first.charAt(0).toUpperCase() + first.slice(1);
  }
  return last ? last.charAt(0).toUpperCase() + last.slice(1) : 'Unknown User';
};

export const formatSearchTerm = (term = ''): string => {
  return term
    ? term
        .toLowerCase()
        .split(' ')
        .map((word) => word.trim())
        .filter((word) => word.length > 0)
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ')
    : '';
};
