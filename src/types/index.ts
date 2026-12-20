export type ScreenId =
  | 'home'
  | 'search'
  | 'restaurant'
  | 'food'
  | 'cart'
  | 'checkout'
  | 'payment'
  | 'orders'
  | 'profile'
  | 'accounts'
  | 'bulk';

export type AccountUsageStatus = 'fresh' | 'used';

export type DietaryType = 'veg' | 'non-veg' | 'egg';

export type OrderStatus =
  | 'PLACED'
  | 'CONFIRMED'
  | 'PREPARING'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'PAYMENT_PENDING'
  | 'PAYMENT_FAILED';

export type PaymentStatus = 'IDLE' | 'PENDING' | 'SUCCESS' | 'FAILED' | 'UNAVAILABLE';

export interface CustomizationChoice {
  id: string;
  label: string;
  priceDelta: number;
}

export interface CustomizationGroup {
  id: string;
  title: string;
  required: boolean;
  maxSelect: number;
  choices: CustomizationChoice[];
}

export interface FoodItem {
  id: string;
  restaurantId: string;
  restaurantName: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: string;
  dietary: DietaryType;
  image: string;
  available: boolean;
  rating?: number;
  ratingCount?: number;
  recommended?: boolean;
  customizationGroups?: CustomizationGroup[];
}

export interface Restaurant {
  id: string;
  name: string;
  locality: string;
  cuisines: string[];
  rating: number;
  ratingCount: number;
  deliveryTimeMinutes: number;
  deliveryTimeLabel: string;
  distanceKm: number;
  deliveryFee: number | null;
  minOrder: number;
  isOpen: boolean;
  offerText?: string;
  coverImage: string;
  popular?: boolean;
  menu: FoodItem[];
}

export interface CartItem {
  cartItemKey: string;
  food: FoodItem;
  quantity: number;
  selectedOptions: Record<string, string[]>;
  unitPriceWithOptions: number;
  optionsSummary: string;
}

export interface Address {
  id: string;
  label: 'Home' | 'Work' | 'Other';
  recipientName: string;
  phone: string;
  line1: string;
  landmark?: string;
  city: string;
  pincode: string;
  isDefault?: boolean;
}

export interface BillSummary {
  itemTotal: number;
  deliveryFee: number | null;
  taxes: number | null;
  discount: number;
  total: number;
}

export interface OrderTimelineStep {
  label: string;
  description: string;
  timestamp?: string;
  completed: boolean;
  active?: boolean;
}

export interface OrderRecord {
  id: string;
  accountId?: string;
  accountPhone?: string;
  restaurantId: string;
  restaurantName: string;
  restaurantLocality: string;
  items: Array<{
    foodId: string;
    name: string;
    quantity: number;
    unitPrice: number;
    optionsSummary?: string;
    dietary: DietaryType;
  }>;
  address: Address;
  paymentMethod: string;
  status: OrderStatus;
  createdAt: string;
  bill: BillSummary;
  canCancel: boolean;
  timeline: OrderTimelineStep[];
  cookingRequest?: string;
}

export interface BulkOrderResultItem {
  accountId: string;
  accountName: string;
  phone: string;
  ok: boolean;
  orderId?: string;
  message: string;
}

export interface PaymentSession {
  orderId: string;
  providerName?: string;
  status: PaymentStatus;
  amount: number;
  currency: string;
  qrImageUrl?: string;
  qrPayload?: string;
  upiIntentUrl?: string;
  referenceId?: string;
  expiresAt?: string;
  message: string;
}

export interface TelegramUserContext {
  id?: number;
  firstName: string;
  lastName?: string;
  username?: string;
  languageCode?: string;
  photoUrl?: string;
  bio?: string;
  isTelegramEnvironment: boolean;
}

export interface UserProfileDetails {
  displayName: string;
  shortDetails: string;
}

export interface SavedAccount {
  id: string;
  name: string;
  phone: string;
  status: AccountUsageStatus;
  addressCount: number;
  addedAt: string;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'info' | 'success' | 'error';
}

export interface ApiResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
  unavailable?: boolean;
}

export interface RestaurantFilters {
  query?: string;
  category?: string;
  maxDistanceKm?: number | null;
  minRating?: number | null;
  maxDeliveryMins?: number | null;
  openOnly?: boolean;
}

export interface CouponOffer {
  code: string;
  title: string;
  description: string;
  minOrder: number;
  discountAmount: number;
  restaurantId?: string;
}
