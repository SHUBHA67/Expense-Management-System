# Finora: Frontend

Angular 22, Bootstrap 5, Chart.js, Lucide icons, Inter font. Needs Node.js 22.22.3+, 24.15+ or 26+.

## Run

    npm install
    npm start

Open http://localhost:4200. The backend must be running on http://localhost:8080
(to change that, edit `API_URL` in `src/app/core/utils.ts`).

## Folders (inside src/app)

| Path | Contents |
|---|---|
| core/models.ts | TypeScript shapes of the API data |
| core/auth.service.ts | Register, login, logout, token storage, profile |
| core/api.service.ts | All other API calls |
| core/auth.interceptor.ts | Adds the JWT to requests; logs out on 401 |
| core/auth.guards.ts | Blocks pages based on login state |
| core/utils.ts | API address, date helpers, error messages |
| shared/ | Reusable loading/error, stat card and chart components |
| features/ | One folder per page |
| app.routes.ts | URL to page mapping, lazy loaded |
| app.ts | Layout shell: sidebar, top bar and page outlet |
| shared/layout/ | Sidebar and top bar |
| ../styles.css | Design system: colour variables and shared styles |

Income, Expenses and History all use `features/transactions`; the route's `data.type` decides which.

## Concepts to know

- **Standalone component:** declares its own `imports`, with no NgModule.
- **Signal:** a value the template watches; `set()` updates the screen.
- **computed:** a signal derived from other signals.
- **Reactive Forms:** the form and its validation rules are defined in TypeScript.
- **Observable / subscribe:** an HTTP call runs when you subscribe to it.

The token is kept in localStorage. It is simple, but scripts injected into the page could read it;
HttpOnly cookies are the stronger option for a production app.
