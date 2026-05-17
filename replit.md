# Zaytak (زيتك)

An on-demand car oil change and vehicle service platform for Iraq. Two products: a customer-facing mobile app and a service provider web dashboard.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- Expo mobile app runs via the `artifacts/mobile: expo` workflow (no manual start needed)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Mobile: Expo SDK 54 + Expo Router 6 (file-based routing)
- State: React Context + AsyncStorage (no backend)
- UI: Custom components with Feather icons + Inter fonts
- Colors: Green #1A6B35 (primary), Amber #F59E0B (accent)

## Where things live

```
artifacts/mobile/
├── app/
│   ├── auth/           # Phone entry + OTP screens
│   ├── (tabs)/         # Home, Bookings, Garage, Profile
│   ├── booking/        # 5-step booking flow + detail/tracking
│   ├── vehicle/        # Add vehicle form
│   └── rating/         # Post-service rating screen
├── components/         # VehicleCard, ProviderCard, BookingCard, StatusBadge
├── context/
│   ├── AppContext.tsx       # Auth, vehicles, bookings, currency (AsyncStorage)
│   └── BookingFlowContext.tsx  # Multi-step booking state
├── data/mockData.ts    # Oil brands, providers (Baghdad), add-ons, recommendations
├── constants/colors.ts # Design tokens (light mode)
├── hooks/useColors.ts  # Color scheme hook
└── hooks/useCurrency.ts  # formatPrice() using currency from AppContext
```

## Architecture decisions

- **All state in AsyncStorage** — no backend needed; all data persists locally on device.
- **Booking flow uses a dedicated context** — BookingFlowContext holds the 5-step flow state (vehicle → oil → provider → add-ons → schedule) and resets after confirmation.
- **Mock OTP: 123456** — authentication is mocked; any Iraqi number + OTP 123456 logs you in.
- **Simulation buttons** — booking status (Pending → Accepted → InProgress → Completed) can be advanced via "simulate" buttons on the booking detail screen for demo purposes.
- **QR code is rendered natively** — no QR library used; the code is visually simulated with a CSS grid pattern and booking ID label.
- **Currency is Admin-configurable** — stored in localStorage key `zaytak_currency` (default IQD). Provider dashboard Settings page lets admin change it. Mobile app reads the same key via AsyncStorage (maps to localStorage on web). Both apps share the setting on the same origin.

## Product

- **OTP Auth** — phone number entry with Iraqi +964 prefix + 6-digit OTP verification
- **Garage** — add/remove vehicles (brand, model, year, plate, fuel type, car type)
- **Booking Flow (5 steps)** — select vehicle → choose oil (with recommendation engine) → find providers → add-ons → schedule time slot
- **Confirmation** — QR code display, booking ID, full summary
- **Status Tracking** — timeline view (Pending → Accepted → In Progress → Completed) with simulation
- **Oil Substitution** — providers can propose an alternative oil; user approves or declines
- **Payment Selection** — Cash or Card, triggered when service starts
- **Rating** — 5-star rating + optional text review after service completion
- **Profile** — name, address, secondary phone, landmark; stats; logout
- **Provider Settings** — Admin page at /settings to change platform currency (IQD, USD, SAR, KWD, EUR)

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- OTP demo code is always `123456` (hardcoded in `app/auth/otp.tsx`)
- `pnpm run dev` at workspace root doesn't work — use `restart_workflow` or the workflow panel
- Booking status simulation is in `app/booking/[id].tsx` — "Simulate: Provider Accepts" button appears when status is Pending
- Currency is shared between apps via localStorage key `zaytak_currency` (Expo AsyncStorage maps to localStorage on web)
- Provider phone format: `07X XXX XXXX` (Iraqi mobile), country code +964

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- See the `expo` skill for Expo-specific patterns and conventions
