const rawBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, '');

export const API_CONFIG = {
  baseUrl: rawBaseUrl,
  isBackendConfigured: rawBaseUrl.length > 0,
  paymentProviderName: (import.meta.env.VITE_PAYMENT_PROVIDER_NAME ?? '').trim(),
  requestTimeoutMs: 12000,
  endpoints: {
    userProfile: '/api/v1/user/profile',
    accounts: '/api/v1/accounts',
    accountById: (accountId: string) => `/api/v1/accounts/${encodeURIComponent(accountId)}`,
    accountStatus: (accountId: string) =>
      `/api/v1/accounts/${encodeURIComponent(accountId)}/status`,
    loginByPhone: '/api/v1/accounts/login/phone',
    loginByJson: '/api/v1/accounts/login/json',
    restaurants: '/api/v1/restaurants',
    restaurantMenu: (restaurantId: string) =>
      `/api/v1/restaurants/${encodeURIComponent(restaurantId)}/menu`,
    foodDetails: (restaurantId: string, itemId: string) =>
      `/api/v1/restaurants/${encodeURIComponent(restaurantId)}/items/${encodeURIComponent(itemId)}`,
    cart: '/api/v1/cart',
    coupons: '/api/v1/coupons',
    addresses: '/api/v1/addresses',
    addressById: (addressId: string) => `/api/v1/addresses/${encodeURIComponent(addressId)}`,
    orders: '/api/v1/orders',
    bulkOrders: '/api/v1/orders/bulk',
    orderById: (orderId: string) => `/api/v1/orders/${encodeURIComponent(orderId)}`,
    orderCancel: (orderId: string) => `/api/v1/orders/${encodeURIComponent(orderId)}/cancel`,
    paymentStatus: (orderId: string) =>
      `/api/v1/payments/${encodeURIComponent(orderId)}/status`,
  },
} as const;
