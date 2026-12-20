# Toing Ordering Telegram Mini App

Minimalist, mobile-first Telegram Mini App built with React, TypeScript, Tailwind CSS v4, and the official Telegram Web Apps JavaScript SDK. Contains **zero demo data**—all restaurants, menus, coupons, accounts, addresses, and orders load exclusively from your configured backend API.

## Key Screens

- **Home & Search**: Delivery address selector, live backend restaurant & cuisine search, filters (distance, rating, delivery time, open now), offers/coupons from backend, and cart shortcut.
- **Restaurant & Food Details**: Cover banner, menu search, categories, customization options, quantity controls, and unavailable states.
- **Cart, Checkout & Payment**: Item controls, cooking request, backend coupon list, bill summary, confirmation dialog, and real payment provider QR/intent rendering (never fabricates fake QR codes).
- **Orders**: Current / Previous order tabs, expandable tracking timeline, cancellation (when supported by backend), and reorder.
- **Profile**: Clean, minimal screen with editable **Profile Name** and **Short Details**, plus quick access to **Accounts** and **Bulk Order**.
- **Accounts**: Add Account card with **`Number`** (`+91`) and **`JSON`** session login tabs, plus searchable **Saved Accounts** (`All` / `Fresh` / `Used` filters, mark used/fresh, delete, switch active account).
- **Bulk Order**: Select multiple saved accounts and place orders together through your backend (`POST /api/v1/orders/bulk`).

## Environment Variables

Copy `.env.example` to `.env`:

- `VITE_API_BASE_URL`: Your deployed Python backend base URL on Render.
- `VITE_PAYMENT_PROVIDER_NAME`: Optional display label for your authorized payment gateway.

## Expected Python Backend Endpoints (Render + Supabase)

All requests forward the signed `X-Telegram-Init-Data` header:

- `GET /api/v1/user/profile`, `PUT /api/v1/user/profile`
- `GET /api/v1/accounts`
- `POST /api/v1/accounts/login/phone` (`{ "phone": "+91XXXXXXXXXX", "country_code": "+91" }`)
- `POST /api/v1/accounts/login/json` (session JSON object)
- `PATCH /api/v1/accounts/{account_id}/status` (`{ "status": "fresh" | "used" }`)
- `DELETE /api/v1/accounts/{account_id}`
- `GET /api/v1/restaurants?q=&category=&max_distance=&min_rating=&max_delivery_mins=&open_only=&account_id=`
- `GET /api/v1/restaurants/{restaurant_id}/menu`
- `GET /api/v1/restaurants/{restaurant_id}/items/{item_id}`
- `GET /api/v1/coupons`
- `PUT /api/v1/cart`
- `GET /api/v1/addresses`, `POST /api/v1/addresses`, `DELETE /api/v1/addresses/{address_id}`
- `GET /api/v1/orders`, `POST /api/v1/orders`, `POST /api/v1/orders/bulk`, `POST /api/v1/orders/{order_id}/cancel`
- `GET /api/v1/payments/{order_id}/status`

## Local Development & Build

```bash
npm install
npm run dev
npm run build
```
