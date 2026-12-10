# AquaTrack – Water Delivery Tracker System (Frontend)

AquaTrack is a web-based water refill ordering and delivery tracking system designed to make ordering water more convenient for customers and improve the daily operations of a water refilling station.

Customers can order water gallons for pickup or delivery, choose cash or GCash payment, communicate with riders, and monitor delivery progress. Administrators can manage customers, orders, riders, payments, and system settings through a centralized dashboard.

## Project Overview

- **Project Name:** AquaTrack
- **Project Type:** Web Application
- **Frontend Framework:** React
- **Build Tool:** Vite
- **Language:** JavaScript
- **Styling:** CSS
- **Backend:** ASP.NET Core Web API (.NET 10)
- **Database:** Microsoft SQL Server

## Main Features

### Customer
- Customer registration and login
- Profile management
- Water gallon ordering
- Pickup and delivery options
- Cash and GCash payment options
- GCash payment reference submission
- Order history and status tracking
- Rider communication through chat
- Delivery tracking using a map
- Notifications
- Customer feedback

### Rider
- Rider dashboard
- View assigned orders
- Manage active and completed deliveries
- View customer delivery information
- Communicate with customers
- Navigate to delivery locations
- Update delivery status
- Manage rider profile
- Receive notifications

### Administrator
- Admin dashboard
- Customer management
- Rider management
- Order management and rider assignment
- Cash and GCash payment settings
- GCash payment verification
- Store profile and operating hours
- Application settings
- Security settings
- Login history
- Active session monitoring
- Admin activity logs
- Notifications

## Requirements

Install the following before running the project:

- Node.js (compatible with the installed Vite version)
- npm
- Git
- A running AquaTrack backend API

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/AzeryllSaige/Water_Delivery_Tracker_System.git
```

### 2. Open the frontend folder

```bash
cd Water_Delivery_Tracker_System
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the frontend root directory.

Example:

```env
VITE_API_BASE_URL=http://localhost:5181/api
```

The frontend API service must read this variable using `import.meta.env.VITE_API_BASE_URL`. If the project currently uses a hardcoded API URL, configure the API service to use this variable before relying on the `.env` setting.

For deployment, replace the local API address with the deployed backend URL.

### 5. Run the development server

```bash
npm run dev
```

Open the URL displayed in your terminal. The default Vite address is:

```text
http://localhost:5173
```

### 6. Build for production

```bash
npm run build
```

### 7. Preview the production build

```bash
npm run preview
```

## Environment Variables

Create a `.env.example` file in the frontend root directory:

```env
VITE_API_BASE_URL=http://localhost:5181/api
```

Copy `.env.example` to `.env` and configure the appropriate API address.

Do not commit private credentials or production secrets.

## Backend Connection

The frontend communicates with the AquaTrack backend through REST API endpoints.

**Local backend address:**

```text
http://localhost:5181/api
```

The backend must be running for API-dependent features such as authentication, ordering, payment settings, notifications, and rider management.

## Repository Structure

```text
Water_Delivery_Tracker_System/
│
├── public/
├── src/
│   ├── components/
│   ├── context/
│   ├── pages/
│   ├── services/
│   ├── utils/
│   ├── App.jsx
│   └── index.css
│
├── .env.example
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## Test Accounts

Use the demo accounts provided by the project administrator or instructor.

| Role | Email | Password |
|---|---|---|
| Administrator | Add demo admin email | Add demo password |
| Customer | Add demo customer email | Add demo password |
| Rider | Add demo rider email | Add demo password |

For security, use dedicated demo accounts rather than personal or production accounts. Do not publish real user credentials.

## Deployment

The frontend can be deployed separately from the backend using a static web hosting provider such as Vercel or Netlify.

Before deployment:

1. Deploy the backend API.
2. Configure the production API URL.
3. Set the required frontend environment variables.
4. Build the frontend using `npm run build`.
5. Deploy the generated `dist` folder.
6. Configure the frontend domain in the backend CORS settings.

## Source Code

**GitHub Repository:**

https://github.com/AzeryllSaige/Water_Delivery_Tracker_System

## Developer Notes

AquaTrack is designed to improve the accessibility and convenience of water refill ordering while helping water refilling stations organize their ordering, payment, and delivery operations.

