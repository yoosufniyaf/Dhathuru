# Dhathuru

Dhathuru is an original Maldives-focused ride-hailing MVP inspired by the general flow of modern ride apps. It does **not** copy Bolt source code or branding.

## Included
- Dhathuru branding
- Live OpenStreetMap/Leaflet map centered on Malé, Hulhumalé and Velana International Airport
- Local Maldives pickup/destination search
- Dhathuru Mini, Comfort and XL ride choices
- Fare, ETA and distance estimates in MVR
- Ride booking and simulated driver/ride progression
- Driver details, trip code and cancellation
- Trips/history
- Wallet/payment UI
- Profile + rider/driver mode switch
- Driver dashboard with online/offline mode, daily earnings, trips and rating
- Maldives +960 demo login/OTP screen
- Responsive mobile-first layout
- Built-in Node.js backend/API
- No npm packages required

## Run
Requires Node.js 18+.

```bash
cd dhathuru-app
npm start
```

Then open:

```text
http://localhost:4000
```

On the demo login, enter any 7-digit Maldives number and then any 4-digit OTP.

## Important production upgrades
This is a functional MVP/demo, not a production transport platform. Before real customers use it, add:
- real SMS/OTP authentication
- PostgreSQL/Supabase or another production database
- real driver and passenger accounts
- live driver GPS updates via WebSockets
- proper road routing/directions rather than straight-line demo routing
- BML/card/payment gateway integration
- push notifications
- driver identity, vehicle and document verification
- admin dashboard and dispatch tools
- rate limiting, audit logs, secure session handling and abuse prevention
- production maps/route provider terms and API keys as needed

The map tiles are loaded from OpenStreetMap via Leaflet CDN, so the browser needs internet access for the map.
