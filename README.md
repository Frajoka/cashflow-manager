# CashFlowManager

**Official v1.0 MVP Release**

CashFlowManager is a full-stack point-of-sale and cash register application for local store operations. It combines a lightweight browser interface with an Express REST API and PostgreSQL persistence, providing role-based access to POS operations, inventory, sales, cash sessions, and staff records.

## Technology Stack

- **Frontend:** HTML5, CSS, and vanilla JavaScript
- **Backend:** Node.js and Express
- **Database:** PostgreSQL
- **Data access:** `pg` connection pool
- **Password utilities:** `bcrypt`
- **Architecture:** Framework-free static frontend served by the Express application

The CSS layout and UI refinements were developed with assistance from AI agents (GitHub Copilot), while remaining a clean, lightweight, framework-free frontend.

## Core Features

### Authentication and Roles

- Username and password sign-in
- `ADMIN` and `OPERATOR` roles
- Active/inactive account status
- Role-specific interface controls
- Operators receive access to POS and stock workflows
- Administrators can also manage products and staff

### Cash Register Sessions

- Open or resume a register session after login
- Track session opening and closing information
- Display the current operator, session ID, opening time, and balance
- Close the register and clear the active browser session
- Review register-session history for individual staff members

### POS and Shopping Cart

- Single-panel dashboard for store operations
- Barcode autocomplete backed by the product catalog
- Product lookup and quantity entry
- Add or remove products in a shopping cart
- Live item count and cart total
- Support for cash, credit card, debit card, and PIX payments
- Transactional stock and sale recording
- Automatic stock decrement for completed sales

### Product and Inventory Management

- Create products
- Edit product name, barcode, and price
- Add stock to an existing product
- Prevent sales when insufficient inventory is available
- Product creation and editing controls restricted to administrators in the interface

### Sales and Staff

- Sale history grouped by transaction
- Sale items, quantities, subtotals, payment method, and timestamp
- Staff directory with role and active-status details
- Toggle staff active/inactive status
- View a user's complete register-session history

## Database Model

The PostgreSQL schema uses normalized point-of-sale entities:

| Table | Purpose |
| --- | --- |
| `users` | Staff accounts, credentials, role, and active status |
| `sessions` | Cash register sessions and closing balances |
| `products` | Catalog, barcode, price, and stock information |
| `sales` | Completed transactions and payment details |
| `sale_items` | Line items linking a sale to its products |

The database scripts are:

- `database/schema.sql` - creates or replaces the application tables
- `database/seed.sql` - loads sample staff, products, and sessions

The seed data includes one active administrator and one active operator:

| Username | Password | Role |
| --- | --- | --- |
| `mariana.admin` | `123` | `ADMIN` |
| `joao.cashier` | `123` | `OPERATOR` |

The seed also includes an inactive former operator account. These credentials are for local development and demonstration only.

## Project Structure

```text
cashflow-manager/
├── backend/
│   ├── src/
│   │   ├── app.js           # Express routes and PostgreSQL operations
│   │   ├── server.js        # HTTP server entry point
│   │   ├── config/          # Reserved application configuration
│   │   ├── controllers/     # Reserved controller modules
│   │   └── routes/          # Reserved route modules
│   ├── tests/
│   │   └── api/             # API test location
│   └── package.json         # Backend dependencies and scripts
├── frontend/
│   ├── public/
│   │   ├── index.html       # Dashboard and login markup
│   │   ├── styles.css       # Responsive application styling
│   │   └── app.js           # Browser state and API interactions
│   └── tests/
│       └── web/             # Web test location
├── database/
│   ├── schema.sql           # PostgreSQL schema
│   └── seed.sql             # Development seed data
├── .env.example             # Environment variable template
├── .gitignore
└── README.md
```

## Prerequisites

- Node.js 20 or newer
- npm
- PostgreSQL 13 or newer

## Local Setup

### 1. Create the database

Create a PostgreSQL database and application role. The values below match `.env.example`:

```sql
CREATE USER cashflow WITH PASSWORD 'cashflow';
CREATE DATABASE cashflow OWNER cashflow;
```

For a local PostgreSQL installation, run those statements from `psql` or an administrator session.

### 2. Configure environment variables

From the repository root:

```bash
cp .env.example .env
```

The default configuration is:

```dotenv
PORT=3000
DATABASE_URL=postgresql://cashflow:cashflow@localhost:5432/cashflow
```

Update `DATABASE_URL` if your PostgreSQL host, port, credentials, or database name differ.

### 3. Initialize PostgreSQL

Run the schema and seed scripts from the repository root:

```bash
psql "$DATABASE_URL" -f database/schema.sql
psql "$DATABASE_URL" -f database/seed.sql
```

Re-running `database/seed.sql` clears and restores the development data.

### 4. Install backend dependencies

```bash
npm install --prefix backend
```

### 5. Start the application

```bash
cd backend
npm start
```

The server runs on `http://localhost:3000` by default and serves both the REST API and the frontend.

For automatic backend reloads during development:

```bash
cd backend
npm run dev
```

Log in with the seeded administrator or operator account to open the dashboard.

## REST API Overview

The Express application exposes JSON endpoints for the MVP workflows:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/login` | Authenticate a user and open or resume a session |
| `POST` | `/close` | Close a cash register session |
| `GET` | `/products` | List products |
| `POST` | `/addProduct` | Create a product |
| `PUT` | `/updateProduct` | Update product details |
| `PATCH` | `/addStock` | Increase product stock |
| `POST` | `/addSale` | Complete a sale and decrement stock |
| `GET` | `/sales?session_id=:id` | List sales for a register session |
| `GET` | `/users` | List staff |
| `PATCH` | `/setActiveInactive` | Toggle staff active status |
| `GET` | `/sessionHistory?user_id=:id` | List a user's session history |

The frontend is served from `/`, `/app.js`, and `/styles.css`.

## Development

The backend test script is currently defined for Node's built-in test runner:

```bash
npm test --prefix backend
```

API and web test directories are present for future post-MVP coverage.

## Next Steps / Post-MVP Roadmap

- Purchase orders and supplier restock cost tracking, with stock intake kept separate from cash register balances.
- Dedicated reporting and analytics dashboard for daily/monthly revenue and top-selling products.
- Automated unit and integration tests for the API endpoints.
- Docker and Docker Compose setup for one-command local deployment.
- Optional local HTTPS/SSL configuration and receipt printing support.
