import { APP_CONFIG } from '@config';

export const formatCurrency = (amount: number): string => {
    if (!amount && amount !== 0) return '';
    
    return new Intl.NumberFormat(APP_CONFIG.LOCALE, {
        style: 'currency',
        currency: APP_CONFIG.CURRENCY,
    }).format(amount);
}

