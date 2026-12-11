# CashFlow Manager

> 🚧 **Work in Progress (W.I.P.)** — The project is under development.

## 📖 Overview

A full-stack cash flow manager for store operations. The planned system consists of a locally running website, a REST API built with Node.js and Express, a dashboard for cash register and stock operations, and a PostgreSQL database.

## 🧱 System Scope

### ⚙️ REST API and Website

The plan calls for a REST API implemented with Node.js and Express, with the website running locally over HTTP.

### 🖥️ Dashboard

The dashboard is planned to let user:

- Open and close the cash register.
- Add products to stock.
- Sell products.
- Check product quantities in stock.
- Edit products in stock.

### 🗄️ Database

The planned PostgreSQL database will cover stock, workers, and buy orders, whether finished or unfinished.

## 🗺️ Roadmap

### 1. ⚙️ REST API and Local Website

- [ ] Implement the REST API with Node.js and Express.
- [ ] Make the website available locally over HTTP.

### 2. 🗄️ PostgreSQL Database

- [ ] Set up PostgreSQL for the project.
- [ ] Store the planned data for stock, workers, and buy orders.
- [ ] Represent buy orders in both finished and unfinished states.

### 3. 🖥️ Dashboard Operations

- [ ] Add the ability to open and close the cash register.
- [ ] Add products to stock and edit products already in stock.
- [ ] Show product quantities in stock.
- [ ] Support selling products.

### 4. 🔗 Full-Stack Workflows

- [ ] Connect the dashboard operations to the REST API.
- [ ] Use the PostgreSQL data for the stock, worker, and buy-order scope.

## 🤖 Documentation Note

GitHub Copilot in Visual Studio Code was used as an aid in writing this README.
