# Water Delivery Tracker

## Run locally

1. Configure the API in the sibling `water_delivery-api` folder:
   - Provide `ConnectionStrings:DefaultConnection` and `Jwt:SecretKey` through .NET user secrets or environment variables.
   - Set `EmailSettings` through user secrets if using email verification or password reset.
   - The HTTP launch profile listens at `http://localhost:5181`.
2. Start the API with `dotnet run --launch-profile http` from the backend folder.
3. Copy `.env.example` to `.env` and set `VITE_API_BASE_URL` to the API's `/api` URL (default: `http://localhost:5181/api`).
4. Run `npm install` and `npm run dev` from this folder. Vite's default origin (`http://localhost:5173`) is allowed by the API.

The API uses bearer JWTs for authenticated requests. Login stores the token for subsequent API calls. Configure additional local frontend origins with the backend `Cors:AllowedOrigins` setting; the default also allows ports 5174 and 5175.

## Local demo authentication

With the default `.env.example` setting `VITE_DEMO_AUTH=true`, the three demo accounts on the login screen can sign in during Vite development even if the API or database is unavailable. The frontend tries the live API first; only those exact demo credentials fall back when the API is unreachable, returns a database/server error, or rejects a demo account that is not present in the database. Demo sessions and orders stay in browser storage and are not written to the backend. Set `VITE_DEMO_AUTH=false` to require live API authentication. Demo authentication is disabled in production builds.

## Order integration

The customer workflow uses `POST /api/Orders` to create orders and `GET /api/Orders/my-orders` to view and track them. The backend accepts `gallons`, `orderType`, `address`, `latitude`, `longitude`, `paymentMethod`, and optional `gCashReferenceNumber`; it returns the saved `order` with its ID, status, date, and calculated total. Order history, order details, cancellation, pickup confirmation, and receipt history use the same authenticated customer order data. Receipt entries are derived from order records because the backend does not expose a separate receipt resource. Admin and rider views use their role-protected order endpoints.
