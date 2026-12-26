# Equipment lending – frontend

A React app for borrowing equipment. A user signs in, sees the catalog and availability, borrows one unit and views their own loans. If someone else has taken the last unit, the app shows an error and refreshes the catalog.

Built with React 19 and Vite. Tests use Vitest and Testing Library.

## Setup

You need Node.js 22.22.2 or newer in version 22, or 24.15 or newer in version 24. The test tools set this requirement; the backend alone runs on Node.js 20. No Docker or database is needed.

**1. Backend** (first terminal)

```bash
cd backend
npm run setup
npm start
```

**2. Frontend** (second terminal, in the project root)

```bash
npm install
npm start
```

Open `http://localhost:5173`.

| Command | What it does |
|---|---|
| `npm start` | Runs the app in development mode |
| `npm test` | Runs the frontend tests; the backend is not needed |
| `npm run build` | Creates a production build in `dist/` |

### Accounts

The password for every account is `demo-pass`.

| Username | Role | Access |
|---|---|---|
| `alice`, `bob` | editor | View and borrow |
| `viewer` | viewer | View only |

## API

| | |
|---|---|
| Address | `http://127.0.0.1:3101` |
| Swagger UI | `http://127.0.0.1:3101/api-docs/` |
| OpenAPI | `http://127.0.0.1:3101/openapi.json` |

To use another address, copy `.env.example` to `.env`, change `VITE_API_URL` and restart `npm start`.

Endpoints used by the frontend:

| Endpoint | Used for |
|---|---|
| `POST /auth/login` | Sign in; returns the token, display name and role |
| `POST /auth/logout` | Sign out |
| `GET /items` | Catalog with total and available quantity |
| `GET /loans` | The user's own loans |
| `POST /loans` | Borrow one unit |

The backend sends only an `errorCode`. The text shown to users is in `src/api/errorMessages.js`.

## Project structure

```
src/
├─ api/          HTTP client, error messages, list loading
├─ auth/         token and user in memory, sign in, sign out, 401 handling
├─ components/   header, catalog, loan list
├─ pages/        login page, equipment page
├─ App.jsx       shows the login page or the equipment page
└─ App.test.jsx  tests with a substituted API
```

## Verification

### Manual scenarios

Restart the backend first, because a restart resets the data. Then follow the scenarios in this order.

**1. Alice borrows equipment**

- [x] Sign in as `alice`. The header shows `alice (editor)`.
- [x] Select **Borrow Laptop**. A success message appears and the available quantity drops from 2 to 1.
- [x] The laptop is listed under **My loans** as `active`.
- [x] Select **Sign out**. The login page appears.

**2. Bob does not see Alice's data**

- [x] In the same tab, sign in as `bob`. **My loans** says "You have no loans yet."

**3. Viewer has read-only access**

- [x] Sign out and sign in as `viewer`. The catalog and the viewer's own loan are visible.
- [x] A read-only note is shown and there are no borrow buttons.

**4. The last unit is already taken**

- [x] Open the app in two tabs. Sign in as `alice` in tab 1 and as `bob` in tab 2. Both show Projector (`i1`) with 1 available.
- [x] In tab 1, select **Borrow Projector**. It succeeds.
- [x] In tab 2, do not reload. Select **Borrow Projector**. The error "This equipment is no longer available" appears.
- [x] In tab 2, the catalog refreshes by itself: Projector shows 0 available, its button is disabled and no loan was added.

**5. Automated tests**

- [ ] Run `npm test`. All 6 tests pass.

### What the automated tests cover

The tests replace `fetch` with a substituted API.

| Test | Checks |
|---|---|
| Failed loan (409) | An error is shown, success is not reported, the catalog is refreshed |
| Successful loan | Success is reported and both lists are refreshed |
| Double click | Only one loan request is sent |
| Viewer | There is no borrow button |
| Expired session (401) | The user is signed out and private data is removed |
| Switching users | Alice's delayed response is not shown to Bob |

## Checks the server must enforce

Anyone can change frontend code or call the API directly, so the frontend checks only make the app easier to use. The server must decide:

- **Identity:** whether the token is valid and who it belongs to.
- **Role:** only an editor may borrow. Hiding the button does not stop a direct request.
- **Ownership:** users get only their own loans. The server sets the owner, not the client.
- **Availability:** the check and the new loan must be one atomic step. The quantity in the browser may be out of date.
- **Input:** the request body must match the expected format.

## Limitations

- The token is kept only in memory, so reloading the page signs the user out.
- Availability is updated after borrowing, after a conflict or when the page is opened. There are no live updates.
- If the connection drops after the server saves a loan, the app shows an error although the loan exists. Sign in again to see the current state.
- If the backend cannot be reached during sign-out, local data is still removed, but the server session stays valid until it expires (at most one hour) or the backend restarts.
- Returning a loan is not available in the frontend.
- The backend keeps all data in memory, so a restart removes loans and sessions.
