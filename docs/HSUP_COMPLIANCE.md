# HSUP compliance audit — UrbanSpace Optimizer

Prototype from the Hungarian Startup University Program (Dec 2024–Aug 2025):
an application prototype for urban curbside management and space
optimization, targeting Budapest.

## Documented sources

- CV: "application prototype for urban curbside management and space
  optimization", Hungarian Startup University Program, Dec 2024–Aug 2025.
- *UrbanSpace Optimizer – 2-Month Roadmap* (21 Mar–21 May 2025), incl.
  Week 5: "Improve the predictive algorithm with time-based and zone-aware
  logic", "Implement the mobile UI in React", "Integrate additional Google
  APIs like Directions and Traffic", "Update and organize all documentation
  in the docs/ folder".
- *HSUP 4/3 Technical report* (PoC planning, Budapest): finalized prototype
  feature set — Parking Search, Occupancy Estimation (time-of-day, zone
  pricing, traffic congestion), EV Charger Filter, Navigation Integration
  (Google Directions). It also concludes real-time Budapest occupancy is
  not publicly available and must be simulated/modelled in the PoC.
- *HSUP 3/26 Week 2 Technical Research*: predictive + rule-based hybrid,
  Google Maps / Parkopedia / Stripe API selection, magnetic + ultrasonic
  sensors for a later pilot (explicitly not required for the PoC).
- *HSUP 3/19 Week 1 Technical Research* and *HSUP Competitor market*:
  dataset/API survey and competitor analysis (Parkl, EasyPark); research
  deliverables, not app features.

## Documented vs implemented

| Documented feature | Before audit | After this change |
| --- | --- | --- |
| Parking search (location → nearby zones/facilities) | Text search over demo spaces; default location was New York | Text/price/duration search kept; default location is Budapest; nearest-available quick action wired |
| Occupancy estimation (time-of-day, zone pricing, traffic) | Missing — static status + random mock availability, labelled "Live" | Deterministic model in `src/lib/occupancy.ts` (zone A–D base demand × time-of-day curve + traffic input/proxy − price damping), 24 h forecast, per-zone visualisation, explainable factors, labelled simulated |
| Space allocation / optimization | Missing | `rankSpaces()` scores availability, distance, price, EV and duration requirements; top-3 recommendations in the UI (ranking only, no fake reservation) |
| EV charger filter | Stat card only; "EV Charging Spots" button did nothing | Working "EV charging only" toggle + quick action; allocation ranking honours EV requirement |
| Navigation integration (Directions) | In-map routing existed behind a Google Maps key; header "Navigate" button was dead | Navigate opens key-free Google Maps directions for the selected space; in-map Directions kept |
| Traffic integration | Traffic layer code existed but was never enabled on the parking page | `showTrafficLayer` enabled on the parking map (needs Google Maps key) |
| Mobile/React UI | React + Tailwind app existed | Kept; occupancy panel is responsive |
| docs/ folder | Missing | This file |
| Sensor deployment (magnetic/ultrasonic) | Not present | Still not present — documented as pilot phase, not PoC; model accepts measured traffic/occupancy inputs when sensors exist |
| Payments / subscriptions (Stripe) | Present (checkout/webhook Edge Functions) | Unchanged; secret key removed from `.env.example` (see below) |
| Parkopedia / Enode live data | Present behind API keys, mock fallback | Unchanged; fallback is now labelled demo/simulated in the parking UI |

Out of scope (roadmap research/business deliverables, not prototype
features): pitch deck, investor presentations, financial plan, competitor
and regulatory reports, physical sensor pilot.

## External dependencies (all optional, key-guarded)

| Service | Env var | Without it |
| --- | --- | --- |
| Google Maps JS API | `VITE_GOOGLE_MAPS_API_KEY` | Map shows setup instructions; list, search, occupancy model and directions links still work |
| Parkopedia | `VITE_PARKOPEDIA_API_KEY` | Demo parking spots, labelled as demo data |
| Supabase | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Auth/dashboard/subscription features unavailable |
| Stripe | `VITE_STRIPE_PUBLISHABLE_KEY` (+ server-side secret in Edge Functions) | Checkout unavailable |
| Enode | server-side credentials in `enode-proxy` Edge Function | EV charger layer unavailable |

## Security note

`.env.example` previously contained real-looking credentials (including a
Stripe secret key and an Enode client secret). They have been replaced with
placeholders. **Those credentials should be rotated/revoked**, because they
remain in Git history. Only publishable/anon keys belong in `VITE_*`
variables, which are embedded in the browser bundle.
