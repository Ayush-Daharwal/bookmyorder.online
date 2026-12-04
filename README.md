# bookmyorder.online

**Skip the queue. Plan the meal. Run the restaurant.**

bookmyorder.online is a full-stack restaurant discovery and dining operations platform. Customers can find restaurants, check availability, reserve a table or plan a food pre-order, and manage bookings. Restaurant partners get tools for day-to-day service, while platform administrators can oversee partners, customers, and platform activity.

## Live deployment

- **Live demo:** [bookmyorder-online.bmo-india.workers.dev](https://bookmyorder-online.bmo-india.workers.dev/)
- **Backend API:** [bookmyorder-bvz9.onrender.com](https://bookmyorder-bvz9.onrender.com/)
- **API health check:** [bookmyorder-bvz9.onrender.com/health](https://bookmyorder-bvz9.onrender.com/health)

## What the platform includes

### For diners

- Discover and search restaurants by location, cuisine, and listing tier.
- Check restaurant details and time-slot availability before booking.
- Make table reservations and food pre-orders, including walk-in and canteen-style workflows.
- Sign in with phone or email OTP, Google, and account credentials where configured.
- View booking history, manage a profile, and leave restaurant reviews.
- Get conversational food and restaurant recommendations from the AI assistant.
- Complete eligible payments through Cashfree and view digital booking receipts.

### For restaurant partners

- Apply to join the platform and complete restaurant onboarding.
- Manage restaurant details, seating, and menu items.
- Track orders through a kitchen display workflow and update order status.
- Record walk-ins and release tables.
- Manage staff, attendance, monthly payroll, and emailed payslips.
- Review partner analytics.

### For platform administrators

- Review restaurant applications and manage restaurant listings.
- View platform metrics and restaurant/customer records.
- Moderate reviews and manage platform settings and expenses.
- Promote listings, update partner status, and schedule or cancel restaurant removal.

## Technology

| Area | Technologies |
| --- | --- |
| Frontend | React 18, Vite, Tailwind CSS, Axios, Framer Motion |
| Backend | Node.js 20+, Express 4 |
| Database | MongoDB with Mongoose |
| Authentication | JSON Web Tokens, Google OAuth, OTP-based flows |
| Integrations | Cashfree Payments, Google Generative AI, Nodemailer |
| Frontend hosting configuration | Cloudflare Workers static assets (`frontend/wrangler.jsonc`) |

## Architecture

The application is organized as two independently runnable packages:

```text
bookmyorder.online/
├── backend/
│   ├── src/
│   │   ├── config/       # Database configuration
│   │   ├── controllers/  # HTTP request handlers
│   │   ├── middleware/   # Authentication and authorization
│   │   ├── models/       # Mongoose data models
│   │   ├── routes/       # REST API route definitions
│   │   ├── scripts/      # Database seed utility
│   │   ├── services/     # Shared services, including email
│   │   └── utils/       # JWT, caching, fees, and geo helpers
│   └── testing/          # Test plan, cases, traceability, and API QA
└── frontend/
    ├── src/
    │   ├── components/   # Shared UI and interaction components
    │   ├── pages/        # Customer, partner, and admin experiences
    │   ├── services/     # API client
    │   └── utils/        # Client-side utilities
    └── public/           # Static assets
```

The backend exposes REST endpoints under `/api`. Routes are grouped by authentication, customer, restaurant partner, payment, administration, and AI features. MongoDB-backed API requests wait for a database connection; health endpoints remain available while the service starts.

## Getting started

### Requirements

- Node.js 20 or later and npm
- MongoDB, either a local instance or a MongoDB connection string
- Git

### 1. Configure and start the backend

```powershell
cd backend
npm install
```

Create `backend/.env` and set at least a database connection and a JWT secret:

```dotenv
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/bookmyorder
JWT_SECRET=replace-with-a-long-random-secret
FRONTEND_URL=http://localhost:5180
```

Then start the API:

```powershell
npm run dev
```

The backend defaults to port `5000`. If `MONGODB_URI` is omitted, it attempts to connect to the local `bookmyorder` database. The API health check is available at `http://localhost:5000/health`.

### 2. Configure and start the frontend

In a second terminal:

```powershell
cd frontend
npm install
```

Create `frontend/.env`:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

Start the Vite development server:

```powershell
npm run dev
```

Open the local URL printed by Vite (the configured development port is `5180`).

> **Local API connection:** The frontend defaults to the relative `/api` path, and the Vite proxy in `vite.config.js` targets port `5050`. Since the backend defaults to `5000`, setting `VITE_API_URL` as shown above keeps the default local setup aligned. Alternatively, run the backend on port `5050`.

## Environment configuration

Only configure integrations you intend to use. Never commit `.env` files, API keys, OAuth secrets, payment credentials, or real user data.

### Backend (`backend/.env`)

| Variable | Required | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | Recommended | MongoDB connection string. If omitted, the API tries local MongoDB at `127.0.0.1:27017/bookmyorder`. |
| `JWT_SECRET` | Required in production | Secret used to sign and verify session tokens. |
| `PORT` | No | API port; defaults to `5000`. |
| `FRONTEND_URL` | Recommended | Frontend origin used in payment return URLs and as a CORS-origin fallback. |
| `CORS_ORIGIN` | No | Comma-separated allowed frontend origins; takes precedence over `FRONTEND_URL`. |
| `BACKEND_URL` | Recommended for payments | Public API base URL used to construct the Cashfree webhook URL. |
| `GOOGLE_CLIENT_ID` | For Google sign-in | Google OAuth client ID validated by the backend. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | For environment-configured admin login | Administrator credentials. Use strong, private values and do not put them in source control. |
| `EMAIL_USER`, `EMAIL_PASS` | For email delivery | SMTP/email account credentials. `SMTP_USER` and `SMTP_PASS` are also supported. |
| `EMAIL_FROM_NAME` | No | Sender display name for email messages. |
| `CASHFREE_APP_ID`, `CASHFREE_SECRET_KEY` | For payments | Cashfree payment credentials. |
| `CASHFREE_API_URL` | No | Cashfree API base URL; defaults to the Cashfree sandbox endpoint. |
| `GEMINI_API_KEY` | For AI recommendations | Google Generative AI API key. |

### Frontend (`frontend/.env`)

| Variable | Required | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | Recommended for local development or a separately hosted API | Backend base URL. It can include `/api`; if omitted, the client uses the relative `/api` path. |
| `VITE_GOOGLE_CLIENT_ID` | For Google sign-in | Google OAuth client ID used by the browser. Configure the matching client ID in the backend environment. |

For production, set the frontend API URL, backend public URLs, CORS origins, database connection, and integration credentials in the hosting provider's environment settings. Use production Cashfree credentials and the corresponding production API URL only when the payment account is ready for live transactions.

## API overview

The API base path is `/api`; the backend also provides health checks outside that prefix.

| Prefix | Purpose |
| --- | --- |
| `/api/auth` | Customer authentication, OTP, Google sign-in, profile, and password recovery |
| `/api/customer` | Restaurant discovery, availability, bookings, dining history, and reviews |
| `/api/provider` | Partner onboarding, menus, orders/KDS, walk-ins, staff, attendance, and payroll |
| `/api/payments` | Cashfree order creation, payment verification, and webhook |
| `/api/admin` | Admin login, metrics, restaurants, applications, users, reviews, settings, and expenses |
| `/api/ai` | AI food and restaurant recommendations |

Health checks:

```text
GET /
GET /health
GET /api/health
```

Example:

```bash
curl http://localhost:5000/health
```

Protected endpoints use a bearer token in the `Authorization` header:

```text
Authorization: Bearer <JWT>
```

For detailed request/response coverage, use the included [Postman collection](backend/testing/04_API_Testing/BookMyOrder_Postman_Collection.json) and [API testing guide](backend/testing/04_API_Testing/Postman_API_Testing_Guide.md).

## Useful commands

### Backend

Run from `backend/`:

| Command | Description |
| --- | --- |
| `npm run dev` | Start the API with Node's watch mode. |
| `npm start` | Start the API normally. |
| `npm run seed` | Run the database seed script. |

### Frontend

Run from `frontend/`:

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Create the production bundle in `dist/`. |
| `npm run preview` | Preview the production bundle locally. |
| `npm run lint` | Run ESLint with warnings treated as errors. |

## Quality and testing

The repository includes QA documentation and assets under [`backend/testing/`](backend/testing/):

- [IEEE 829 master test plan](backend/testing/01_Test_Plan/IEEE829_Master_Test_Plan.md)
- [Detailed test cases](backend/testing/02_Test_Cases/Detailed_Test_Cases.md)
- [Zephyr Scale test cases](backend/testing/02_Test_Cases/Zephyr_Scale_Test_Cases.csv)
- [Requirements traceability matrix](backend/testing/03_RTM/Requirements_Traceability_Matrix.md)
- [Postman API collection](backend/testing/04_API_Testing/BookMyOrder_Postman_Collection.json)
- [Postman execution guide](backend/testing/04_API_Testing/Postman_API_Testing_Guide.md)
- Defect and execution-report templates in `backend/testing/05_Defects_and_Reports/`

The frontend package provides lint and production-build checks. Run `npm run lint` and `npm run build` from `frontend/` before publishing a frontend change. API workflows can be exercised with the included Postman collection against a configured backend and database.

## Deployment notes

- The live frontend is deployed at [bookmyorder-online.bmo-india.workers.dev](https://bookmyorder-online.bmo-india.workers.dev/) and the backend API at [bookmyorder-bvz9.onrender.com](https://bookmyorder-bvz9.onrender.com/).
- Build the frontend with `npm run build` in `frontend/`; the generated static assets are written to `frontend/dist/`.
- `frontend/wrangler.jsonc` configures the `dist` directory as Cloudflare Workers static assets with single-page application routing.
- Run the backend as a separate Node.js service and configure its production environment variables in the hosting platform.
- Configure the deployed frontend origin in `CORS_ORIGIN` (or `FRONTEND_URL`) and set `VITE_API_URL` to the public backend API URL when building the frontend.
- Set a strong `JWT_SECRET` and a production MongoDB URI before exposing the API publicly.

## Data domains

The backend models cover the platform's core domains, including users, restaurants, restaurant applications, menu items, table bookings, food orders, reviews, admin analytics/settings/expenses, staff, attendance, and payroll.
