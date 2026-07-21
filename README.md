# Expense Tracker App

A full-stack, real-world expense tracker.

- **Backend**: Java 17 + Spring Boot 3 + Spring Security + JWT authentication + H2 database (file-based) + JPA
- **Frontend**: React Native (Expo) — works directly on your Android Studio Pixel 9 emulator
- **Auth**: JWT (register/login, password hashed with BCrypt, protected APIs)
- **Features**: full CRUD on expenses & categories, income vs expense tracking, dashboard with balance summary, category-wise pie chart reports, search & filter, dark/light/system theme toggle

---

## 1. Project Structure

```
expense-tracker/
├── backend/     → Spring Boot API (Java)
└── frontend/    → React Native app (Expo)
```

---

## 2. Backend Setup (Spring Boot)

### Requirements
- Java 17 (JDK)
- Maven 3.9+ (or use your IDE's bundled Maven — IntelliJ, VS Code with Java Extension Pack, etc.)

### Run it

```bash
cd backend
mvn spring-boot:run
```

The API will start at **http://localhost:8080**. A local H2 database file is created automatically at `backend/data/expensetracker.mv.db` — no external database install needed.

You can browse the DB at `http://localhost:8080/h2-console` while it's running:
- JDBC URL: `jdbc:h2:file:./data/expensetracker`
- Username: `sa`, Password: *(leave blank)*

### Key endpoints
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create account, returns JWT |
| POST | `/api/auth/login` | Log in, returns JWT |
| GET/POST | `/api/expenses` | List / create expenses |
| PUT/DELETE | `/api/expenses/{id}` | Update / delete an expense |
| GET/POST | `/api/categories` | List / create categories |
| PUT/DELETE | `/api/categories/{id}` | Update / delete a category |
| GET | `/api/dashboard/summary` | Balance, totals, category breakdown |

All routes except `/api/auth/**` require the header: `Authorization: Bearer <token>`

> **Before going to production:** change `jwt.secret` in `backend/src/main/resources/application.properties` to a strong random value, and swap the H2 datasource for MySQL/Postgres.

---

## 3. Frontend Setup (React Native / Expo)

### Requirements
- Node.js 18+ and npm
- Android Studio with a running emulator (you mentioned Pixel 9 — perfect)

### Install & run

```bash
cd frontend
npm install
npx expo start
```

Once the Metro bundler starts, press **`a`** in the terminal to launch it on your open Android emulator (make sure the Pixel 9 AVD is already running from Android Studio's Device Manager before you press `a`).

### ⚠️ Important — connecting to the backend
The app already handles this for you in `frontend/src/constants/config.js`:
- On the **Android emulator**, it calls the backend at `http://10.0.2.2:8080` (this is how the emulator reaches your computer's `localhost`, `localhost` itself will NOT work).
- Make sure the **backend is running** (step 2) before you try to log in / sign up from the app.
- If you test on a **physical Android phone** instead of the emulator, replace the emulator URL in `config.js` with your computer's LAN IP, e.g. `http://192.168.1.5:8080/api`, and make sure the phone and computer are on the same Wi-Fi.

---

## 4. Typical first run

1. Terminal 1: `cd backend && mvn spring-boot:run` → wait for "Started ExpenseTrackerApplication"
2. Terminal 2: `cd frontend && npm install && npx expo start` → press `a`
3. In the app, tap **Sign up**, create an account — a set of default categories (Food, Transport, Shopping, etc.) is created automatically for you.
4. Add your first transaction from the Home tab.

---

## 5. Notes on the codebase
- Backend follows a clean layered architecture: `controller → service → repository → model`, with DTOs so entities are never exposed directly over the API.
- A custom `@CurrentUser` annotation resolves the logged-in user from the JWT directly into controller methods — no manual token parsing in business logic.
- Frontend uses React Context for auth & theme state (no extra state-management library needed), Axios with an interceptor that auto-attaches the JWT, and a single source of truth for colors (`src/theme/colors.js`) so dark/light mode touches one file.
