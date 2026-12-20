import type { BillSummary, CartItem, CouponOffer, FoodItem, Restaurant } from '../types';

export function buildCartItemKey(
  foodId: string,
  selectedOptions: Record<string, string[]>
): string {
  const sortedEntries = Object.entries(selectedOptions)
    .map(([groupId, choiceIds]) => [groupId, [...choiceIds].sort()] as const)
    .sort(([a], [b]) => a.localeCompare(b));
  return `${foodId}::${JSON.stringify(sortedEntries)}`;
}

export function computeFoodOptions(
  food: FoodItem,
  selectedOptions: Record<string, string[]>
): { unitPrice: number; summary: string } {
  let delta = 0;
  const labels: string[] = [];

  for (const group of food.customizationGroups ?? []) {
    const chosenIds = selectedOptions[group.id] ?? [];
    for (const id of chosenIds) {
      const choice = group.choices.find((c) => c.id === id);
      if (choice) {
        delta += choice.priceDelta;
        labels.push(choice.label);
      }
    }
  }

  return {
    unitPrice: food.price + delta,
    summary: labels.join(', '),
  };
}

export function getDefaultOptions(food: FoodItem): Record<string, string[]> {
  const defaults: Record<string, string[]> = {};
  for (const group of food.customizationGroups ?? []) {
    if (group.required && group.choices.length > 0) {
      defaults[group.id] = [group.choices[0].id];
    } else {
      defaults[group.id] = [];
    }
  }
  return defaults;
}

export function calculateBill(
  items: CartItem[],
  restaurant: Restaurant | null,
  coupon: CouponOffer | null,
  backendBill: BillSummary | null
): BillSummary {
  if (backendBill) {
    return backendBill;
  }

  const itemTotal = items.reduce((sum, item) => sum + item.unitPriceWithOptions * item.quantity, 0);

  if (!items.length) {
    return {
      itemTotal: 0,
      deliveryFee: null,
      taxes: null,
      discount: 0,
      total: 0,
    };
  }

  const deliveryFee = restaurant?.deliveryFee ?? null;
  const discount =
    coupon && itemTotal >= coupon.minOrder ? coupon.discountAmount : 0;
  const taxes = null;
  const total = Math.max(0, itemTotal + (deliveryFee ?? 0) - discount);

  return {
    itemTotal,
    deliveryFee,
    taxes,
    discount,
    total,
  };
}
