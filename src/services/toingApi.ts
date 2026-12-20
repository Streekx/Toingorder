import { API_CONFIG } from '../config/api';
import { ApiError, apiRequest } from './apiClient';
import type {
  AccountUsageStatus,
  Address,
  ApiResult,
  BillSummary,
  BulkOrderResultItem,
  CartItem,
  CouponOffer,
  FoodItem,
  OrderRecord,
  PaymentSession,
  Restaurant,
  RestaurantFilters,
  SavedAccount,
  UserProfileDetails,
} from '../types';

/**
 * Pure live API service layer for the Python backend hosted on Render + Supabase PostgreSQL.
 * Zero demo/mock data is returned anywhere in this module.
 */

const BACKEND_MISSING_MSG =
  'Backend API is not configured. Set VITE_API_BASE_URL to your Render Python server URL.';

export async function fetchUserProfile(): Promise<ApiResult<UserProfileDetails>> {
  if (!API_CONFIG.isBackendConfigured) {
    return { ok: false, unavailable: true, error: BACKEND_MISSING_MSG };
  }
  try {
    const data = await apiRequest<UserProfileDetails>(API_CONFIG.endpoints.userProfile);
    return { ok: true, data };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof ApiError ? err.message : 'Unable to fetch profile.',
      unavailable: err instanceof ApiError ? err.unavailable : true,
    };
  }
}

export async function updateUserProfile(
  profile: UserProfileDetails
): Promise<ApiResult<UserProfileDetails>> {
  if (!API_CONFIG.isBackendConfigured) {
    return { ok: false, unavailable: true, error: BACKEND_MISSING_MSG };
  }
  try {
    const data = await apiRequest<UserProfileDetails>(API_CONFIG.endpoints.userProfile, {
      method: 'PUT',
      body: JSON.stringify(profile),
    });
    return { ok: true, data };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof ApiError ? err.message : 'Unable to save profile.',
    };
  }
}

export async function fetchAccounts(): Promise<ApiResult<SavedAccount[]>> {
  if (!API_CONFIG.isBackendConfigured) {
    return { ok: true, data: [], unavailable: true };
  }
  try {
    const data = await apiRequest<SavedAccount[]>(API_CONFIG.endpoints.accounts);
    return { ok: true, data };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof ApiError ? err.message : 'Unable to load saved accounts.',
    };
  }
}

export async function loginAccountWithPhone(
  phoneE164: string
): Promise<ApiResult<{ status: string; message: string; account?: SavedAccount }>> {
  if (!API_CONFIG.isBackendConfigured) {
    return { ok: false, unavailable: true, error: BACKEND_MISSING_MSG };
  }
  try {
    const data = await apiRequest<{ status: string; message: string; account?: SavedAccount }>(
      API_CONFIG.endpoints.loginByPhone,
      {
        method: 'POST',
        body: JSON.stringify({ phone: phoneE164, country_code: '+91' }),
      }
    );
    return { ok: true, data };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof ApiError ? err.message : 'Phone login request failed.',
    };
  }
}

export async function loginAccountWithJson(
  sessionPayload: Record<string, unknown>
): Promise<ApiResult<SavedAccount>> {
  if (!API_CONFIG.isBackendConfigured) {
    return { ok: false, unavailable: true, error: BACKEND_MISSING_MSG };
  }
  try {
    const data = await apiRequest<SavedAccount>(API_CONFIG.endpoints.loginByJson, {
      method: 'POST',
      body: JSON.stringify(sessionPayload),
    });
    return { ok: true, data };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof ApiError ? err.message : 'JSON login failed.',
    };
  }
}

export async function updateAccountUsageStatus(
  accountId: string,
  status: AccountUsageStatus
): Promise<ApiResult<SavedAccount>> {
  if (!API_CONFIG.isBackendConfigured) {
    return { ok: false, unavailable: true, error: BACKEND_MISSING_MSG };
  }
  try {
    const data = await apiRequest<SavedAccount>(API_CONFIG.endpoints.accountStatus(accountId), {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    return { ok: true, data };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof ApiError ? err.message : 'Unable to update account status.',
    };
  }
}

export async function deleteAccount(accountId: string): Promise<ApiResult<void>> {
  if (!API_CONFIG.isBackendConfigured) {
    return { ok: false, unavailable: true, error: BACKEND_MISSING_MSG };
  }
  try {
    await apiRequest<void>(API_CONFIG.endpoints.accountById(accountId), { method: 'DELETE' });
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof ApiError ? err.message : 'Unable to remove account.',
    };
  }
}

export async function fetchRestaurants(
  filters: RestaurantFilters = {},
  activeAccountId?: string | null
): Promise<ApiResult<Restaurant[]>> {
  if (!API_CONFIG.isBackendConfigured) {
    return { ok: true, data: [], unavailable: true };
  }

  try {
    const params = new URLSearchParams();
    if (filters.query) params.set('q', filters.query);
    if (filters.category && filters.category !== 'all') params.set('category', filters.category);
    if (filters.maxDistanceKm != null) params.set('max_distance', String(filters.maxDistanceKm));
    if (filters.minRating != null) params.set('min_rating', String(filters.minRating));
    if (filters.maxDeliveryMins != null) {
      params.set('max_delivery_mins', String(filters.maxDeliveryMins));
    }
    if (filters.openOnly) params.set('open_only', 'true');
    if (activeAccountId) params.set('account_id', activeAccountId);

    const qs = params.toString();
    const url = qs ? `${API_CONFIG.endpoints.restaurants}?${qs}` : API_CONFIG.endpoints.restaurants;
    const data = await apiRequest<Restaurant[]>(url);
    return { ok: true, data };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof ApiError ? err.message : 'Unable to load restaurants.',
    };
  }
}

export async function fetchRestaurantMenu(
  restaurantId: string,
  activeAccountId?: string | null
): Promise<ApiResult<Restaurant>> {
  if (!API_CONFIG.isBackendConfigured) {
    return { ok: false, unavailable: true, error: BACKEND_MISSING_MSG };
  }
  try {
    const base = API_CONFIG.endpoints.restaurantMenu(restaurantId);
    const url = activeAccountId ? `${base}?account_id=${encodeURIComponent(activeAccountId)}` : base;
    const data = await apiRequest<Restaurant>(url);
    return { ok: true, data };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof ApiError ? err.message : 'Unable to load restaurant menu.',
    };
  }
}

export async function fetchFoodDetails(
  restaurantId: string,
  itemId: string
): Promise<ApiResult<FoodItem>> {
  if (!API_CONFIG.isBackendConfigured) {
    return { ok: false, unavailable: true, error: BACKEND_MISSING_MSG };
  }
  try {
    const data = await apiRequest<FoodItem>(API_CONFIG.endpoints.foodDetails(restaurantId, itemId));
    return { ok: true, data };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof ApiError ? err.message : 'Unable to load food item details.',
    };
  }
}

export async function fetchCoupons(restaurantId?: string): Promise<ApiResult<CouponOffer[]>> {
  if (!API_CONFIG.isBackendConfigured) {
    return { ok: true, data: [], unavailable: true };
  }
  try {
    const url = restaurantId
      ? `${API_CONFIG.endpoints.coupons}?restaurant_id=${encodeURIComponent(restaurantId)}`
      : API_CONFIG.endpoints.coupons;
    const data = await apiRequest<CouponOffer[]>(url);
    return { ok: true, data };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof ApiError ? err.message : 'Unable to load coupons.',
    };
  }
}

export async function syncCartToBackend(
  items: CartItem[],
  activeAccountId?: string | null
): Promise<ApiResult<BillSummary>> {
  if (!API_CONFIG.isBackendConfigured) {
    return { ok: false, unavailable: true, error: BACKEND_MISSING_MSG };
  }
  try {
    const data = await apiRequest<BillSummary>(API_CONFIG.endpoints.cart, {
      method: 'PUT',
      body: JSON.stringify({
        account_id: activeAccountId ?? null,
        items: items.map((i) => ({
          restaurant_id: i.food.restaurantId,
          item_id: i.food.id,
          quantity: i.quantity,
          selected_options: i.selectedOptions,
        })),
      }),
    });
    return { ok: true, data };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof ApiError ? err.message : 'Could not sync cart.',
    };
  }
}

export async function fetchAddresses(activeAccountId?: string | null): Promise<ApiResult<Address[]>> {
  if (!API_CONFIG.isBackendConfigured) {
    return { ok: true, data: [], unavailable: true };
  }
  try {
    const url = activeAccountId
      ? `${API_CONFIG.endpoints.addresses}?account_id=${encodeURIComponent(activeAccountId)}`
      : API_CONFIG.endpoints.addresses;
    const data = await apiRequest<Address[]>(url);
    return { ok: true, data };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof ApiError ? err.message : 'Unable to load addresses.',
    };
  }
}

export async function saveAddressToBackend(address: Address): Promise<ApiResult<Address>> {
  if (!API_CONFIG.isBackendConfigured) {
    return { ok: false, unavailable: true, error: BACKEND_MISSING_MSG };
  }
  try {
    const saved = await apiRequest<Address>(API_CONFIG.endpoints.addresses, {
      method: 'POST',
      body: JSON.stringify(address),
    });
    return { ok: true, data: saved };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof ApiError ? err.message : 'Unable to save address.',
    };
  }
}

export async function deleteAddressFromBackend(addressId: string): Promise<ApiResult<void>> {
  if (!API_CONFIG.isBackendConfigured) {
    return { ok: false, unavailable: true, error: BACKEND_MISSING_MSG };
  }
  try {
    await apiRequest<void>(API_CONFIG.endpoints.addressById(addressId), { method: 'DELETE' });
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof ApiError ? err.message : 'Unable to delete address.',
    };
  }
}

export async function createOrder(payload: {
  accountId?: string | null;
  items: CartItem[];
  address: Address;
  paymentMethod: string;
  couponCode?: string;
  cookingRequest?: string;
}): Promise<ApiResult<{ order: OrderRecord; payment: PaymentSession }>> {
  if (!API_CONFIG.isBackendConfigured) {
    return { ok: false, unavailable: true, error: BACKEND_MISSING_MSG };
  }
  try {
    const data = await apiRequest<{ order: OrderRecord; payment: PaymentSession }>(
      API_CONFIG.endpoints.orders,
      {
        method: 'POST',
        body: JSON.stringify({
          account_id: payload.accountId ?? null,
          items: payload.items.map((i) => ({
            restaurant_id: i.food.restaurantId,
            item_id: i.food.id,
            quantity: i.quantity,
            selected_options: i.selectedOptions,
          })),
          address_id: payload.address.id,
          payment_method: payload.paymentMethod,
          coupon_code: payload.couponCode ?? null,
          cooking_request: payload.cookingRequest ?? null,
        }),
      }
    );
    return { ok: true, data };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof ApiError ? err.message : 'Order creation failed.',
    };
  }
}

export async function createBulkOrders(payload: {
  accountIds: string[];
  items: CartItem[];
  addressId: string;
  paymentMethod: string;
  couponCode?: string;
  cookingRequest?: string;
}): Promise<ApiResult<BulkOrderResultItem[]>> {
  if (!API_CONFIG.isBackendConfigured) {
    return { ok: false, unavailable: true, error: BACKEND_MISSING_MSG };
  }
  try {
    const data = await apiRequest<BulkOrderResultItem[]>(API_CONFIG.endpoints.bulkOrders, {
      method: 'POST',
      body: JSON.stringify({
        account_ids: payload.accountIds,
        items: payload.items.map((i) => ({
          restaurant_id: i.food.restaurantId,
          item_id: i.food.id,
          quantity: i.quantity,
          selected_options: i.selectedOptions,
        })),
        address_id: payload.addressId,
        payment_method: payload.paymentMethod,
        coupon_code: payload.couponCode ?? null,
        cooking_request: payload.cookingRequest ?? null,
      }),
    });
    return { ok: true, data };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof ApiError ? err.message : 'Bulk order submission failed.',
    };
  }
}

export async function fetchOrderHistory(
  activeAccountId?: string | null
): Promise<ApiResult<OrderRecord[]>> {
  if (!API_CONFIG.isBackendConfigured) {
    return { ok: true, data: [], unavailable: true };
  }
  try {
    const url = activeAccountId
      ? `${API_CONFIG.endpoints.orders}?account_id=${encodeURIComponent(activeAccountId)}`
      : API_CONFIG.endpoints.orders;
    const data = await apiRequest<OrderRecord[]>(url);
    return { ok: true, data };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof ApiError ? err.message : 'Unable to load orders.',
    };
  }
}

export async function cancelOrder(orderId: string): Promise<ApiResult<OrderRecord>> {
  if (!API_CONFIG.isBackendConfigured) {
    return { ok: false, unavailable: true, error: BACKEND_MISSING_MSG };
  }
  try {
    const data = await apiRequest<OrderRecord>(API_CONFIG.endpoints.orderCancel(orderId), {
      method: 'POST',
    });
    return { ok: true, data };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof ApiError ? err.message : 'Unable to cancel order.',
    };
  }
}

export async function fetchPaymentStatus(orderId: string): Promise<ApiResult<PaymentSession>> {
  if (!API_CONFIG.isBackendConfigured) {
    return { ok: false, unavailable: true, error: BACKEND_MISSING_MSG };
  }
  try {
    const data = await apiRequest<PaymentSession>(API_CONFIG.endpoints.paymentStatus(orderId));
    return { ok: true, data };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof ApiError ? err.message : 'Unable to check payment status.',
    };
  }
}
