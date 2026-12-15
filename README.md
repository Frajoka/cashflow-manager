# CashFlow Manager

> Work in progress: the project is under active development.

## Overview

CashFlow Manager is a full-stack system for local store operations. It will
use Node.js and Express for the REST API, PostgreSQL for persistence, and
HTML, CSS and vanilla JavaScript for the web interface.

## Project Structure

```text
├── backend/
│   ├── src/
│   │   ├── config/       # Application configuration
│   │   ├── controllers/  # Request handlers
│   │   ├── routes/       # REST API routes
│   │   ├── app.js        # Express application setup
│   │   └── server.js     # HTTP server initialization
│   ├── tests/
│   │   └── api/          # API tests
│   └── package.json      # Backend dependencies and scripts
├── frontend/
│   ├── public/
│   │   ├── index.html    # Web page structure
│   │   ├── styles.css    # Interface styles
│   │   └── app.js        # Vanilla JavaScript behavior
│   └── tests/
│       └── web/          # Web interface tests
├── database/
│   ├── schema.sql        # PostgreSQL table structure
│   └── seed.sql          # Initial development data
├── .env.example          # Environment variable template
├── .gitignore            # Git ignored files
└── README.md             # Project documentation
```

- `backend/` contains the REST API and server-side code.
- `backend/src/` contains the configuration, controllers, routes and server entry files.
- `backend/tests/api/` contains automated API tests.
- `frontend/` contains the static HTML, CSS and JavaScript interface.
- `frontend/tests/web/` contains automated web interface tests.
- `database/` contains PostgreSQL schema and seed scripts.

## Getting Started

The application is not runnable yet. When implementation begins:

1. Copy `.env.example` to `.env` and configure the local values.
2. Install backend dependencies with `npm install --prefix backend`.
3. Start PostgreSQL and add the database configuration to `.env`.
4. Start the API from the `backend` directory.

## Planned Features

- Open and close the cash register.
- Register, update and list products.
- Track product quantities.
- Record product sales.
- Manage workers.
- Create and complete buy orders.
- View stock and operational reports.

## Roadmap

Each item is a vertical slice delivered from PostgreSQL through the API to the
web interface, with tests for the complete workflow.

- [ ] **Database connection** — configure PostgreSQL access and show connection
  status in the interface.
- [ ] **User access** — support sign-in and role-based access across the
  database, API, and interface.
- [ ] **Cash sessions** — open and close a register session and show its status
  and closing summary.
- [ ] **Product catalog** — create, list, and update products and stock.
- [ ] **Checkout** — build a cart, accept payment, record sales, and update
  stock.
- [ ] **Sales overview** — show sales history and operational summaries.
- [ ] **Purchase orders** — create orders and receive products into stock.

This project was developed with the assistance of the VS Code AI agent.
