# SMS – Store Management System
### DAB Enterprise LTD · Kigali City, Rwanda

A full-stack web application to manage store operations including stock-in, stock-out, and daily reporting.

---

## Tech Stack

| Layer     | Technology                                     |
|-----------|------------------------------------------------|
| Frontend  | React 18, Tailwind CSS, React Router v6, Axios |
| Backend   | Node.js, Express.js (MVC pattern)              |
| Database  | MySQL 8+ via Sequelize ORM                     |
| Auth      | Express-session (session-based login)          |

---

## Architecture (MVC)

```
backend/
├── config/         # DB connection (Sequelize)
├── models/         # User, StockIn, StockOut + associations
├── controllers/    # authController, stockInController, stockOutController
├── routes/         # authRoutes, stockInRoutes, stockOutRoutes
├── middleware/     # requireAuth, requireAdmin
└── server.js       # Entry point
```

---

## Database Schema (ERD Summary)

```
Users (UserID PK, User_Name, Password, Role)
   │
   ├──< StockIn (StockInID PK, ItemName, Description, QuantityIn,
   │            TotalQuantityIn, SupplierName, StockInDate, UserID FK)
   │        │
   │        └──< StockOut (StockOutID PK, StockInID FK, QuantityOut,
   │                       TotalQuantityOut, StockOutDate, UserID FK)
```

---

## Quick Start

### 1. Database Setup

```sql
-- Create database and tables
mysql -u root -p < database/schema.sql
```

### 2. Backend

```bash
cd backend
npm install

# Edit .env with your MySQL credentials
cp .env .env.local
nano .env
```

Update `.env`:
```
DB_USER=root
DB_PASSWORD=your_mysql_password
```

```bash
npm run dev     # development (nodemon)
# or
npm start       # production
```

Backend runs on: `http://localhost:5000`

### 3. Frontend

```bash
cd frontend
npm install
npm start
```

Frontend runs on: `http://localhost:3000`

---

## Default Login

| Username | Password  | Role  |
|----------|-----------|-------|
| admin    | admin123  | admin |

---

## Features

- **Session-based authentication** – login/logout with secure cookies
- **Stock In** – CRUD operations, search, pagination
- **Stock Out** – CRUD with stock availability validation
- **Daily Report** – Stock status per item (Received / Issued / Remaining) with print support
- **User Management** – Admin-only CRUD for user accounts
- **Responsive design** – works on desktop and mobile
- **MVC backend** – clean separation of concerns

---

## API Endpoints

### Auth
| Method | Endpoint              | Description          |
|--------|-----------------------|----------------------|
| POST   | /api/auth/login       | Login                |
| POST   | /api/auth/logout      | Logout               |
| GET    | /api/auth/me          | Current user info    |
| POST   | /api/auth/register    | Create user (admin)  |
| GET    | /api/auth/users       | List users (admin)   |
| DELETE | /api/auth/users/:id   | Delete user (admin)  |

### Stock In
| Method | Endpoint                  | Description     |
|--------|---------------------------|-----------------|
| GET    | /api/stockin              | List (paginated)|
| POST   | /api/stockin              | Create          |
| PUT    | /api/stockin/:id          | Update          |
| DELETE | /api/stockin/:id          | Delete          |
| GET    | /api/stockin/items/list   | Item names list |

### Stock Out
| Method | Endpoint                     | Description          |
|--------|------------------------------|----------------------|
| GET    | /api/stockout                | List (paginated)     |
| POST   | /api/stockout                | Create (with check)  |
| PUT    | /api/stockout/:id            | Update               |
| DELETE | /api/stockout/:id            | Delete               |
| GET    | /api/stockout/report/daily   | Daily stock report   |
