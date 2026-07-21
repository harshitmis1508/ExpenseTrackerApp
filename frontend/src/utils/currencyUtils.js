import { CURRENCY_SYMBOL } from '../constants/config';

export const formatCurrency = (amount) => {
  const numeric = Number(amount) || 0;
  return `${CURRENCY_SYMBOL}${numeric.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};
