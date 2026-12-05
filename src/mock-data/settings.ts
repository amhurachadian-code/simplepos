import type { Settings } from '@/types';

export const MOCK_SETTINGS: Settings = {
  store: {
    storeName: 'Toko Sejahtera',
    storeLogo: null,
    storeAddress: 'Jl. Merdeka No. 123, Jakarta',
    storePhone: '021-555-0123',
    storeEmail: 'halo@tokosejahtera.id',
    receiptFooter: 'Terima kasih telah berbelanja!',
  },
  transaction: {
    currency: 'IDR',
    taxRate: 0,
    defaultDiscount: 0,
    transactionPrefix: 'TRX',
    receiptSize: '80mm',
  },
  appearance: {
    lightMode: true,
    sidebarCollapsed: false,
  },
};
