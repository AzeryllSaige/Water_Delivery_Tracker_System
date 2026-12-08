# AquaTrack – Water Delivery Tracker System

Water refilling store app with three roles:

- **Customer** – order refills (delivery or store pickup), pay by Cash or GCash, track order status.
- **Admin** – see order details, verify GCash payments, update status, assign riders, manage store settings and accounts.
- **Rider** – see assigned deliveries, open the customer's pinned location on a map, mark orders delivered.

This repository is the **React (Vite) frontend**. It talks to a separate backend API.

## Getting started

```bash
npm install
cp .env.example .env     # then set VITE_API_URL to your backend, e.g. http://localhost:5181/api
npm run dev
```

Build for production: `npm run build` (output in `dist/`).

## Configuration

| Variable       | Purpose                                              |
| -------------- | ---------------------------------------------------- |
| `VITE_API_URL` | Base URL of the backend API (must end with `/api`).  |

Backend URLs live in `src/config.js`; do not hard-code `localhost` anywhere else.

## Demo accounts (development only)

When you run `npm run dev` **and** the backend is unreachable, the app falls back to
local demo accounts (shown on the login page). This fallback is disabled in
production builds.

## Notes

- Orders are refreshed automatically (admins every 5 s, customers every 10–15 s).
- Maps use OpenStreetMap tiles via Leaflet and OSRM for road routes.
- Live rider GPS tracking is not implemented yet.
