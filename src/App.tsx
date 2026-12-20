/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AddressSheet } from './components/AddressSheet';
import { AppHeader } from './components/AppHeader';
import { BottomNav } from './components/BottomNav';
import { ConfirmDialog } from './components/ConfirmDialog';
import { FloatingCartBar } from './components/FloatingCartBar';
import { ToastStack } from './components/Toast';
import { API_CONFIG } from './config/api';
import { AccountsScreen } from './screens/AccountsScreen';
import { BulkOrderScreen } from './screens/BulkOrderScreen';
import { CartScreen } from './screens/CartScreen';
import { CheckoutScreen } from './screens/CheckoutScreen';
import { FoodDetailScreen } from './screens/FoodDetailScreen';
import { HomeScreen } from './screens/HomeScreen';
import { OrdersScreen } from './screens/OrdersScreen';
import { PaymentScreen } from './screens/PaymentScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { RestaurantScreen } from './screens/RestaurantScreen';
import { SearchScreen } from './screens/SearchScreen';
import {
  applyTelegramChromeColors,
  getTelegramUserContext,
  initTelegramWebApp,
  syncTelegramBackButton,
  syncTelegramMainButton,
  triggerHaptic,
} from './services/telegram';
import {
  cancelOrder,
  createBulkOrders,
  createOrder,
  deleteAccount,
  deleteAddressFromBackend,
  fetchAccounts,
  fetchAddresses,
  fetchCoupons,
  fetchOrderHistory,
  fetchPaymentStatus,
  fetchRestaurants,
  fetchUserProfile,
  loginAccountWithJson,
  loginAccountWithPhone,
  saveAddressToBackend,
  syncCartToBackend,
  updateAccountUsageStatus,
  updateUserProfile,
} from './services/toingApi';
import type {
  AccountUsageStatus,
  Address,
  BillSummary,
  BulkOrderResultItem,
  CartItem,
  CouponOffer,
  FoodItem,
  OrderRecord,
  PaymentSession,
  Restaurant,
  SavedAccount,
  ScreenId,
  TelegramUserContext,
  ToastMessage,
  UserProfileDetails,
} from './types';
import {
  buildCartItemKey,
  calculateBill,
  computeFoodOptions,
  getDefaultOptions,
} from './utils/billing';

const STORAGE_KEYS = {
  cart: 'toing_mini_cart_v2',
  addresses: 'toing_mini_addresses_v2',
  selectedAddressId: 'toing_mini_selected_address_v2',
  recentIds: 'toing_mini_recent_restaurants_v2',
  theme: 'toing_mini_theme_v2',
  profile: 'toing_mini_profile_v2',
  activeAccountId: 'toing_mini_active_account_v2',
};

const ROOT_SCREENS = new Set<ScreenId>(['home', 'search', 'cart', 'orders', 'profile']);

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [screen, setScreen] = useState<ScreenId>('home');
  const [, setHistory] = useState<ScreenId[]>([]);
  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = window.localStorage.getItem(STORAGE_KEYS.theme);
    return saved === 'dark';
  });

  const [telegramUser, setTelegramUser] = useState<TelegramUserContext>(() =>
    getTelegramUserContext()
  );
  const [profile, setProfile] = useState<UserProfileDetails>(() =>
    loadJson<UserProfileDetails>(STORAGE_KEYS.profile, {
      displayName: getTelegramUserContext().firstName,
      shortDetails: '',
    })
  );
  const [savingProfile, setSavingProfile] = useState(false);

  const [accounts, setAccounts] = useState<SavedAccount[]>([]);
  const [accountsLoading, setAccountsLoading] = useState(false);
  const [activeAccountId, setActiveAccountId] = useState<string | null>(() =>
    window.localStorage.getItem(STORAGE_KEYS.activeAccountId)
  );

  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [restaurantsLoading, setRestaurantsLoading] = useState(false);
  const [restaurantsError, setRestaurantsError] = useState<string | null>(null);
  const [coupons, setCoupons] = useState<CouponOffer[]>([]);
  const [searchSeed, setSearchSeed] = useState('');

  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string | null>(null);
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [recentIds, setRecentIds] = useState<string[]>(() =>
    loadJson<string[]>(STORAGE_KEYS.recentIds, [])
  );

  const [cartItems, setCartItems] = useState<CartItem[]>(() =>
    loadJson<CartItem[]>(STORAGE_KEYS.cart, [])
  );
  const [appliedCoupon, setAppliedCoupon] = useState<CouponOffer | null>(null);
  const [cookingRequest, setCookingRequest] = useState('');
  const [backendBill, setBackendBill] = useState<BillSummary | null>(null);

  const [addresses, setAddresses] = useState<Address[]>(() =>
    loadJson<Address[]>(STORAGE_KEYS.addresses, [])
  );
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(() =>
    window.localStorage.getItem(STORAGE_KEYS.selectedAddressId)
  );
  const [addressSheetOpen, setAddressSheetOpen] = useState(false);

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);

  const [bulkSubmitting, setBulkSubmitting] = useState(false);
  const [bulkResults, setBulkResults] = useState<BulkOrderResultItem[] | null>(null);

  const [paymentSession, setPaymentSession] = useState<PaymentSession | null>(null);
  const [paymentRefreshing, setPaymentRefreshing] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);

  const [pendingCartReplace, setPendingCartReplace] = useState<{
    food: FoodItem;
    quantity: number;
    selectedOptions: Record<string, string[]>;
  } | null>(null);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const toastCounter = useRef(0);

  const pushToast = useCallback((message: string, type: ToastMessage['type'] = 'info') => {
    const id = `t-${++toastCounter.current}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  useEffect(() => {
    initTelegramWebApp((scheme) => {
      const saved = window.localStorage.getItem(STORAGE_KEYS.theme);
      if (!saved) setIsDark(scheme === 'dark');
    });
    const tg = getTelegramUserContext();
    setTelegramUser(tg);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
    window.localStorage.setItem(STORAGE_KEYS.theme, isDark ? 'dark' : 'light');
    applyTelegramChromeColors(isDark);
  }, [isDark]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.addresses, JSON.stringify(addresses));
  }, [addresses]);

  useEffect(() => {
    if (selectedAddressId) {
      window.localStorage.setItem(STORAGE_KEYS.selectedAddressId, selectedAddressId);
    } else {
      window.localStorage.removeItem(STORAGE_KEYS.selectedAddressId);
    }
  }, [selectedAddressId]);

  useEffect(() => {
    if (activeAccountId) {
      window.localStorage.setItem(STORAGE_KEYS.activeAccountId, activeAccountId);
    } else {
      window.localStorage.removeItem(STORAGE_KEYS.activeAccountId);
    }
  }, [activeAccountId]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.recentIds, JSON.stringify(recentIds));
  }, [recentIds]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
  }, [profile]);

  const refreshAccounts = useCallback(async () => {
    setAccountsLoading(true);
    const res = await fetchAccounts();
    if (res.ok && res.data) {
      setAccounts(res.data);
      setActiveAccountId((curr) =>
        curr && res.data!.some((a) => a.id === curr) ? curr : res.data![0]?.id ?? null
      );
    }
    setAccountsLoading(false);
  }, []);

  const refreshRestaurants = useCallback(async () => {
    setRestaurantsLoading(true);
    setRestaurantsError(null);
    const res = await fetchRestaurants({}, activeAccountId);
    if (res.ok && res.data) {
      setRestaurants(res.data);
    } else if (!res.ok) {
      setRestaurantsError(res.error ?? 'Unable to load restaurants.');
    }
    setRestaurantsLoading(false);
  }, [activeAccountId]);

  const refreshOrders = useCallback(async () => {
    setOrdersLoading(true);
    setOrdersError(null);
    const res = await fetchOrderHistory(activeAccountId);
    if (res.ok && res.data) {
      setOrders(res.data);
    } else if (!res.ok) {
      setOrdersError(res.error ?? 'Unable to load orders.');
    }
    setOrdersLoading(false);
  }, [activeAccountId]);

  useEffect(() => {
    if (!API_CONFIG.isBackendConfigured) return;
    void fetchUserProfile().then((res) => {
      if (res.ok && res.data) setProfile(res.data);
    });
    void refreshAccounts();
    void fetchCoupons().then((res) => {
      if (res.ok && res.data) setCoupons(res.data);
    });
    void fetchAddresses(activeAccountId).then((res) => {
      if (res.ok && res.data) {
        setAddresses(res.data);
        setSelectedAddressId((curr) =>
          curr && res.data!.some((a) => a.id === curr) ? curr : res.data![0]?.id ?? null
        );
      }
    });
  }, [refreshAccounts, activeAccountId]);

  useEffect(() => {
    if (!API_CONFIG.isBackendConfigured) return;
    void refreshRestaurants();
    void refreshOrders();
  }, [refreshRestaurants, refreshOrders]);

  useEffect(() => {
    if (!API_CONFIG.isBackendConfigured || cartItems.length === 0) {
      setBackendBill(null);
      return;
    }
    let active = true;
    void syncCartToBackend(cartItems, activeAccountId).then((res) => {
      if (active && res.ok && res.data) setBackendBill(res.data);
    });
    return () => {
      active = false;
    };
  }, [cartItems, activeAccountId]);

  const navigateTo = useCallback((next: ScreenId, options?: { resetHistory?: boolean }) => {
    setScreen((current) => {
      if (current === next) return current;
      if (options?.resetHistory || ROOT_SCREENS.has(next)) {
        setHistory([]);
      } else {
        setHistory((prev) => [...prev, current]);
        window.history.pushState({ screen: next }, '');
      }
      return next;
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleBack = useCallback(() => {
    setHistory((prev) => {
      if (prev.length === 0) {
        setScreen('home');
        return [];
      }
      const next = prev[prev.length - 1];
      setScreen(next);
      return prev.slice(0, -1);
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onPopState = () => handleBack();
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [handleBack]);

  const showBack = !ROOT_SCREENS.has(screen);

  useEffect(() => {
    return syncTelegramBackButton(showBack, handleBack);
  }, [showBack, handleBack]);

  const activeAccount = useMemo(
    () => accounts.find((a) => a.id === activeAccountId) ?? null,
    [accounts, activeAccountId]
  );

  const activeRestaurant = useMemo(
    () => restaurants.find((r) => r.id === selectedRestaurantId) ?? null,
    [restaurants, selectedRestaurantId]
  );

  const cartRestaurant = useMemo(() => {
    if (cartItems.length === 0) return null;
    const rid = cartItems[0].food.restaurantId;
    return restaurants.find((r) => r.id === rid) ?? null;
  }, [cartItems, restaurants]);

  const recentlyViewed = useMemo(
    () =>
      recentIds
        .map((id) => restaurants.find((r) => r.id === id))
        .filter((r): r is Restaurant => Boolean(r)),
    [recentIds, restaurants]
  );

  const recommendedItems = useMemo(
    () => restaurants.flatMap((r) => r.menu.filter((m) => m.recommended)),
    [restaurants]
  );

  const selectedAddress = useMemo(
    () => addresses.find((a) => a.id === selectedAddressId) ?? null,
    [addresses, selectedAddressId]
  );

  const bill = useMemo(
    () => calculateBill(cartItems, cartRestaurant, appliedCoupon, backendBill),
    [cartItems, cartRestaurant, appliedCoupon, backendBill]
  );

  const cartItemCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  useEffect(() => {
    if (screen === 'cart' && cartItems.length > 0) {
      return syncTelegramMainButton({
        visible: true,
        text: selectedAddress
          ? `Checkout · ₹${Math.round(bill.total)}`
          : 'Select Delivery Address',
        onClick: () => {
          if (selectedAddress) navigateTo('checkout');
          else setAddressSheetOpen(true);
        },
      });
    }
    return undefined;
  }, [screen, cartItems.length, selectedAddress, bill.total, navigateTo]);

  const openRestaurant = useCallback(
    (restaurant: Restaurant) => {
      setSelectedRestaurantId(restaurant.id);
      setRecentIds((prev) =>
        [restaurant.id, ...prev.filter((id) => id !== restaurant.id)].slice(0, 6)
      );
      navigateTo('restaurant');
    },
    [navigateTo]
  );

  const openFoodDetail = useCallback(
    (food: FoodItem) => {
      setSelectedRestaurantId(food.restaurantId);
      setSelectedFood(food);
      navigateTo('food');
    },
    [navigateTo]
  );

  const commitAddToCart = useCallback(
    (food: FoodItem, quantity: number, selectedOptions: Record<string, string[]>, replace = false) => {
      const { unitPrice, summary } = computeFoodOptions(food, selectedOptions);
      const cartItemKey = buildCartItemKey(food.id, selectedOptions);

      setCartItems((prev) => {
        const base = replace ? [] : prev;
        const existingIndex = base.findIndex((i) => i.cartItemKey === cartItemKey);
        if (existingIndex >= 0) {
          return base.map((item, idx) =>
            idx === existingIndex ? { ...item, quantity: item.quantity + quantity } : item
          );
        }
        return [
          ...base,
          {
            cartItemKey,
            food,
            quantity,
            selectedOptions,
            unitPriceWithOptions: unitPrice,
            optionsSummary: summary,
          },
        ];
      });

      if (replace) setAppliedCoupon(null);
      triggerHaptic('success');
      pushToast(`Added ${food.name} to cart`, 'success');
    },
    [pushToast]
  );

  const handleAddToCart = useCallback(
    (food: FoodItem, quantity = 1, selectedOptions?: Record<string, string[]>) => {
      const opts = selectedOptions ?? getDefaultOptions(food);
      if (!food.available) {
        pushToast('This item is currently unavailable.', 'error');
        return;
      }
      const rest = restaurants.find((r) => r.id === food.restaurantId);
      if (rest && !rest.isOpen) {
        pushToast(`${rest.name} is currently closed.`, 'error');
        return;
      }
      if (cartItems.length > 0 && cartItems[0].food.restaurantId !== food.restaurantId) {
        setPendingCartReplace({ food, quantity, selectedOptions: opts });
        return;
      }
      commitAddToCart(food, quantity, opts, false);
    },
    [cartItems, restaurants, commitAddToCart, pushToast]
  );

  const handleUpdateCartQty = useCallback((cartItemKey: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.cartItemKey === cartItemKey ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
    triggerHaptic('light');
  }, []);

  const handleUpdateSimpleFoodQty = useCallback(
    (foodId: string, delta: number) => {
      const target = cartItems.find((i) => i.food.id === foodId);
      if (!target) return;
      handleUpdateCartQty(target.cartItemKey, delta);
    },
    [cartItems, handleUpdateCartQty]
  );

  const handleSaveAddress = useCallback(
    async (address: Address) => {
      if (API_CONFIG.isBackendConfigured) {
        const res = await saveAddressToBackend(address);
        if (res.ok && res.data) {
          setAddresses((prev) => {
            const exists = prev.some((a) => a.id === res.data!.id);
            return exists
              ? prev.map((a) => (a.id === res.data!.id ? res.data! : a))
              : [res.data!, ...prev];
          });
          setSelectedAddressId(res.data.id);
          pushToast('Delivery address saved', 'success');
        } else {
          pushToast(res.error ?? 'Could not save address.', 'error');
        }
        return;
      }

      setAddresses((prev) => {
        const exists = prev.some((a) => a.id === address.id);
        return exists ? prev.map((a) => (a.id === address.id ? address : a)) : [address, ...prev];
      });
      setSelectedAddressId(address.id);
      pushToast('Address saved locally', 'success');
    },
    [pushToast]
  );

  const handleDeleteAddress = useCallback(
    async (id: string) => {
      if (API_CONFIG.isBackendConfigured) {
        const res = await deleteAddressFromBackend(id);
        if (!res.ok) {
          pushToast(res.error ?? 'Unable to delete address.', 'error');
          return;
        }
      }
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      setSelectedAddressId((curr) => (curr === id ? null : curr));
      pushToast('Address removed');
    },
    [pushToast]
  );

  const handleSaveProfile = useCallback(
    async (details: UserProfileDetails) => {
      setSavingProfile(true);
      if (API_CONFIG.isBackendConfigured) {
        const res = await updateUserProfile(details);
        if (res.ok && res.data) {
          setProfile(res.data);
          pushToast('Profile updated', 'success');
        } else {
          setProfile(details);
          pushToast(res.error ?? 'Saved locally; backend sync unavailable.', 'info');
        }
      } else {
        setProfile(details);
        pushToast('Profile updated', 'success');
      }
      setSavingProfile(false);
    },
    [pushToast]
  );

  const handleLoginPhone = useCallback(
    async (phoneE164: string) => {
      const res = await loginAccountWithPhone(phoneE164);
      if (res.ok && res.data) {
        if (res.data.account) {
          setAccounts((prev) => [
            res.data!.account!,
            ...prev.filter((a) => a.id !== res.data!.account!.id),
          ]);
          setActiveAccountId(res.data.account.id);
        }
        return { ok: true, message: res.data.message };
      }
      return { ok: false, message: res.error ?? 'Phone login failed.' };
    },
    []
  );

  const handleLoginJson = useCallback(async (payload: Record<string, unknown>) => {
    const res = await loginAccountWithJson(payload);
    if (res.ok && res.data) {
      setAccounts((prev) => [res.data!, ...prev.filter((a) => a.id !== res.data!.id)]);
      setActiveAccountId(res.data.id);
      return { ok: true, message: `Added ${res.data.name} (${res.data.phone}).` };
    }
    return { ok: false, message: res.error ?? 'JSON login failed.' };
  }, []);

  const handleToggleAccountStatus = useCallback(
    async (accountId: string, nextStatus: AccountUsageStatus) => {
      const res = await updateAccountUsageStatus(accountId, nextStatus);
      if (res.ok && res.data) {
        setAccounts((prev) => prev.map((a) => (a.id === accountId ? res.data! : a)));
        pushToast(`Marked as ${nextStatus}`, 'success');
      } else {
        pushToast(res.error ?? 'Unable to update status.', 'error');
      }
    },
    [pushToast]
  );

  const handleDeleteAccount = useCallback(
    async (accountId: string) => {
      const res = await deleteAccount(accountId);
      if (res.ok) {
        setAccounts((prev) => prev.filter((a) => a.id !== accountId));
        setActiveAccountId((curr) => (curr === accountId ? null : curr));
        pushToast('Account removed', 'success');
      } else {
        pushToast(res.error ?? 'Unable to remove account.', 'error');
      }
    },
    [pushToast]
  );

  const handlePlaceOrder = useCallback(
    async (paymentMethod: string) => {
      if (!selectedAddress || cartItems.length === 0) return;
      setPlacingOrder(true);
      try {
        const res = await createOrder({
          accountId: activeAccountId,
          items: cartItems,
          address: selectedAddress,
          paymentMethod,
          couponCode: appliedCoupon?.code,
          cookingRequest: cookingRequest.trim() || undefined,
        });

        if (res.ok && res.data) {
          setOrders((prev) => [res.data!.order, ...prev]);
          setPaymentSession(res.data.payment);
          setCartItems([]);
          setAppliedCoupon(null);
          setCookingRequest('');
          triggerHaptic('success');
          navigateTo('payment');
        } else {
          setPaymentSession({
            orderId: 'UNAVAILABLE',
            providerName: API_CONFIG.paymentProviderName || undefined,
            status: 'UNAVAILABLE',
            amount: bill.total,
            currency: 'INR',
            message: res.error ?? 'Backend ordering API is unavailable.',
          });
          navigateTo('payment');
        }
      } finally {
        setPlacingOrder(false);
      }
    },
    [selectedAddress, cartItems, activeAccountId, appliedCoupon, cookingRequest, bill.total, navigateTo]
  );

  const handleSubmitBulkOrder = useCallback(
    async (accountIds: string[], paymentMethod: string) => {
      if (!selectedAddress || cartItems.length === 0 || accountIds.length === 0) return;
      setBulkSubmitting(true);
      setBulkResults(null);
      try {
        const res = await createBulkOrders({
          accountIds,
          items: cartItems,
          addressId: selectedAddress.id,
          paymentMethod,
          couponCode: appliedCoupon?.code,
          cookingRequest: cookingRequest.trim() || undefined,
        });
        if (res.ok && res.data) {
          setBulkResults(res.data);
          void refreshOrders();
          pushToast('Bulk order batch processed', 'success');
        } else {
          pushToast(res.error ?? 'Bulk order failed.', 'error');
        }
      } finally {
        setBulkSubmitting(false);
      }
    },
    [selectedAddress, cartItems, appliedCoupon, cookingRequest, refreshOrders, pushToast]
  );

  const handleRefreshPayment = useCallback(async () => {
    if (!paymentSession) return;
    setPaymentRefreshing(true);
    const res = await fetchPaymentStatus(paymentSession.orderId);
    if (res.ok && res.data) {
      setPaymentSession(res.data);
      if (res.data.status === 'SUCCESS') {
        void refreshOrders();
        pushToast('Payment verified', 'success');
      }
    } else {
      pushToast(res.error ?? 'Unable to verify payment status.', 'error');
    }
    setPaymentRefreshing(false);
  }, [paymentSession, refreshOrders, pushToast]);

  const handleCancelOrder = useCallback(
    async (orderId: string) => {
      const res = await cancelOrder(orderId);
      if (res.ok && res.data) {
        setOrders((prev) => prev.map((o) => (o.id === orderId ? res.data! : o)));
        pushToast('Order cancelled', 'success');
      } else {
        pushToast(res.error ?? 'Could not cancel order.', 'error');
      }
    },
    [pushToast]
  );

  const handleReorder = useCallback(
    (order: OrderRecord) => {
      const rest = restaurants.find((r) => r.id === order.restaurantId);
      if (!rest || !rest.isOpen) {
        pushToast('This restaurant is currently unavailable.', 'error');
        return;
      }
      const nextItems: CartItem[] = [];
      for (const ordered of order.items) {
        const food = rest.menu.find((m) => m.id === ordered.foodId && m.available);
        if (!food) {
          pushToast(`${ordered.name} is no longer available.`, 'error');
          return;
        }
        const defaultOpts = getDefaultOptions(food);
        const { unitPrice, summary } = computeFoodOptions(food, defaultOpts);
        nextItems.push({
          cartItemKey: buildCartItemKey(food.id, defaultOpts),
          food,
          quantity: ordered.quantity,
          selectedOptions: defaultOpts,
          unitPriceWithOptions: unitPrice,
          optionsSummary: summary,
        });
      }
      setCartItems(nextItems);
      setAppliedCoupon(null);
      navigateTo('cart');
    },
    [restaurants, navigateTo, pushToast]
  );

  const headerTitle: string | undefined =
    screen === 'restaurant'
      ? activeRestaurant?.name ?? 'Restaurant'
      : screen === 'food'
        ? selectedFood?.name ?? 'Item Details'
        : screen === 'checkout'
          ? 'Checkout'
          : screen === 'payment'
            ? 'Payment Status'
            : screen === 'accounts'
              ? 'Accounts'
              : screen === 'bulk'
                ? 'Bulk Order'
                : undefined;

  const showFloatingCart =
    cartItemCount > 0 && (screen === 'home' || screen === 'search' || screen === 'restaurant');

  return (
    <div className="min-h-screen bg-white dark:bg-[#0F1117] text-[#111827] dark:text-[#F3F4F8] transition-colors">
      <AppHeader
        screen={screen}
        title={headerTitle}
        showBack={showBack}
        onBack={handleBack}
        onLogoClick={() => navigateTo('home', { resetHistory: true })}
        onAccountClick={() => navigateTo('accounts')}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        activeAccount={activeAccount}
      />

      <main className="max-w-5xl mx-auto px-4 pt-4">
        {screen === 'home' && (
          <HomeScreen
            selectedAddress={selectedAddress}
            onOpenAddresses={() => setAddressSheetOpen(true)}
            onOpenSearch={(q) => {
              setSearchSeed(q ?? '');
              navigateTo('search');
            }}
            restaurants={restaurants}
            coupons={coupons}
            loading={restaurantsLoading}
            error={restaurantsError}
            onRefresh={() => void refreshRestaurants()}
            recentlyViewed={recentlyViewed}
            recommendedItems={recommendedItems}
            onSelectRestaurant={openRestaurant}
            onSelectFood={openFoodDetail}
            onQuickAddFood={(food) => handleAddToCart(food, 1)}
            onOpenOffers={() =>
              cartItems.length > 0
                ? navigateTo('cart')
                : pushToast('Add items to apply coupons in cart')
            }
            onOpenCart={() => navigateTo('cart')}
          />
        )}

        {screen === 'search' && (
          <SearchScreen
            initialQuery={searchSeed}
            activeAccountId={activeAccountId}
            selectedAddress={selectedAddress}
            onOpenAddresses={() => setAddressSheetOpen(true)}
            onSelectRestaurant={openRestaurant}
          />
        )}

        {screen === 'restaurant' && activeRestaurant && (
          <RestaurantScreen
            restaurant={activeRestaurant}
            cartItems={cartItems}
            onSelectFood={openFoodDetail}
            onQuickAdd={(food) => handleAddToCart(food, 1)}
            onUpdateSimpleQuantity={handleUpdateSimpleFoodQty}
          />
        )}

        {screen === 'food' && selectedFood && (
          <FoodDetailScreen
            food={selectedFood}
            restaurantIsOpen={
              restaurants.find((r) => r.id === selectedFood.restaurantId)?.isOpen ?? true
            }
            onAddToCart={(food, qty, opts) => {
              handleAddToCart(food, qty, opts);
              if (cartItems.length === 0 || cartItems[0].food.restaurantId === food.restaurantId) {
                handleBack();
              }
            }}
          />
        )}

        {screen === 'cart' && (
          <CartScreen
            items={cartItems}
            restaurant={cartRestaurant}
            coupons={coupons}
            bill={bill}
            selectedAddress={selectedAddress}
            appliedCoupon={appliedCoupon}
            cookingRequest={cookingRequest}
            onChangeCookingRequest={setCookingRequest}
            onApplyCoupon={setAppliedCoupon}
            onUpdateQuantity={handleUpdateCartQty}
            onRemoveItem={(key) => {
              setCartItems((prev) => prev.filter((item) => item.cartItemKey !== key));
              pushToast('Item removed from cart');
            }}
            onClearCart={() => {
              setCartItems([]);
              setAppliedCoupon(null);
              setCookingRequest('');
              pushToast('Cart cleared');
            }}
            onOpenAddresses={() => setAddressSheetOpen(true)}
            onContinueShopping={() => navigateTo('home')}
            onProceedToCheckout={() => navigateTo('checkout')}
          />
        )}

        {screen === 'checkout' && (
          <CheckoutScreen
            items={cartItems}
            restaurant={cartRestaurant}
            bill={bill}
            selectedAddress={selectedAddress}
            cookingRequest={cookingRequest}
            submitting={placingOrder}
            onOpenAddresses={() => setAddressSheetOpen(true)}
            onPlaceOrder={handlePlaceOrder}
          />
        )}

        {screen === 'payment' && paymentSession && (
          <PaymentScreen
            session={paymentSession}
            refreshing={paymentRefreshing}
            onRefreshStatus={handleRefreshPayment}
            onGoToOrders={() => navigateTo('orders', { resetHistory: true })}
            onBackToCart={() => navigateTo('cart', { resetHistory: true })}
          />
        )}

        {screen === 'orders' && (
          <OrdersScreen
            orders={orders}
            loading={ordersLoading}
            error={ordersError}
            restaurants={restaurants}
            onRefresh={() => void refreshOrders()}
            onCancelOrder={handleCancelOrder}
            onReorder={handleReorder}
            onBrowseRestaurants={() => navigateTo('search')}
          />
        )}

        {screen === 'profile' && (
          <ProfileScreen
            telegramUser={telegramUser}
            profile={profile}
            accountCount={accounts.length}
            freshAccountCount={accounts.filter((a) => a.status === 'fresh').length}
            savingProfile={savingProfile}
            onSaveProfile={handleSaveProfile}
            onOpenAccounts={() => navigateTo('accounts')}
            onOpenBulkOrder={() => {
              setBulkResults(null);
              navigateTo('bulk');
            }}
          />
        )}

        {screen === 'accounts' && (
          <AccountsScreen
            accounts={accounts}
            activeAccountId={activeAccountId}
            loading={accountsLoading}
            onSelectAccount={(id) => {
              setActiveAccountId(id);
              pushToast('Active account switched', 'success');
            }}
            onLoginPhone={handleLoginPhone}
            onLoginJson={handleLoginJson}
            onToggleStatus={handleToggleAccountStatus}
            onDeleteAccount={handleDeleteAccount}
            onRefresh={refreshAccounts}
          />
        )}

        {screen === 'bulk' && (
          <BulkOrderScreen
            accounts={accounts}
            cartItems={cartItems}
            bill={bill}
            selectedAddress={selectedAddress}
            submitting={bulkSubmitting}
            results={bulkResults}
            onOpenAddresses={() => setAddressSheetOpen(true)}
            onOpenAccounts={() => navigateTo('accounts')}
            onBrowseRestaurants={() => navigateTo('search')}
            onSubmitBulkOrder={handleSubmitBulkOrder}
          />
        )}
      </main>

      {showFloatingCart && (
        <FloatingCartBar
          itemCount={cartItemCount}
          restaurantName={cartRestaurant?.name ?? cartItems[0]?.food.restaurantName ?? 'Cart'}
          totalAmount={bill.total}
          onViewCart={() => navigateTo('cart')}
        />
      )}

      <BottomNav
        activeScreen={screen}
        cartCount={cartItemCount}
        onNavigate={(next) => navigateTo(next, { resetHistory: true })}
      />

      <AddressSheet
        open={addressSheetOpen}
        addresses={addresses}
        selectedAddressId={selectedAddressId}
        onSelect={setSelectedAddressId}
        onSave={(addr) => void handleSaveAddress(addr)}
        onDelete={(id) => void handleDeleteAddress(id)}
        onClose={() => setAddressSheetOpen(false)}
      />

      <ConfirmDialog
        open={Boolean(pendingCartReplace)}
        title="Replace items in cart?"
        description={`Your cart currently has items from ${cartRestaurant?.name ?? 'another restaurant'}. Replace them with ${pendingCartReplace?.food.name ?? 'this item'}?`}
        confirmLabel="Replace Cart"
        onConfirm={() => {
          if (pendingCartReplace) {
            commitAddToCart(
              pendingCartReplace.food,
              pendingCartReplace.quantity,
              pendingCartReplace.selectedOptions,
              true
            );
            setPendingCartReplace(null);
            if (screen === 'food') handleBack();
          }
        }}
        onCancel={() => setPendingCartReplace(null)}
      />

      <ToastStack
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
