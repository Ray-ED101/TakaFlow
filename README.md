# TakaFlow

TakaFlow is a personal budget tracker for recording income, expenses, wallet
balances, monthly limits, savings goals, and travel spending. The web version
is a static app hosted on GitHub Pages, with Firebase Authentication and Cloud
Firestore providing account sign-in and per-user cloud sync.

Live site: <https://ray-ed101.github.io/TakaFlow/>

## Features

- Monthly income and expense tracking
- Cash, bKash, Nagad, Bank / Card, and RapidPass wallet balances
- Category budget limits and spending charts
- Savings goals and annual/backlog views
- Search, JSON backup/export, and JSON import
- Email/password and Google sign-in through Firebase Authentication
- Per-user Firestore sync

## Run locally

Requirements: Node.js 20 or newer for the development checks. The deployed app
itself is static HTML, CSS, and JavaScript.

```bash
npm ci
npm test
npm run check
npm run serve
```

Then open <http://localhost:8000>. Use a local web server rather than opening
`index.html` directly, because the app uses JavaScript modules.

## Firebase configuration

The browser loads `config.js` before the main module. That file sets
`window.__firebase_config` to a JSON string containing the Firebase web app
configuration.

For a new deployment:

1. Copy `config.example.js` to `config.js`.
2. Replace every placeholder with the values from Firebase Console >
   Project settings > Your apps > Web app.
3. Enable Email/Password and Google sign-in in Firebase Authentication.
4. Add the deployment domain to Firebase Authentication's authorized domains.
5. Configure Firestore rules so each signed-in user can access only their own
   budget document.

A Firebase web `apiKey` identifies the Firebase project; it is not a private
server credential. Protect the project with Firebase security rules and Google
Cloud API-key restrictions, such as allowed HTTP referrers and only the APIs
the app needs. Never place a service-account key or another private credential
in this repository.

## Project structure

```text
.
├── index.html              # Web app UI and application logic
├── action.html             # Firebase email-action page
├── config.js               # Deployment Firebase web configuration
├── config.example.js       # Placeholder configuration template
├── src/
│   └── utils.js            # Pure formatting, sanitisation, and config helpers
├── tests/
│   └── utils.test.js       # Node test-runner tests for the shared helpers
└── .github/workflows/
    └── ci.yml              # Tests, lint, and formatting checks on every push
```

## Development checks

```bash
npm test          # Run the unit tests
npm run lint      # Run ESLint on the shared modules and tests
npm run format    # Format maintained JavaScript, JSON, YAML, and Markdown
npm run check     # Run tests, lint, and the formatting check together
```

The large legacy `index.html` and `action.html` files are intentionally
excluded from automatic formatting to avoid unrelated whole-file rewrites.
New shared logic should go in `src/` with tests in `tests/` where practical.

## Deployment

GitHub Pages serves the `main` branch from the repository root. Pushing to
`main` updates the live site after GitHub Pages finishes deploying.

## License

Copyright (C) 2026 Rayed Mohammad Hannan

TakaFlow is free software, licensed under the GNU Affero General Public
License v3.0. See [LICENSE](LICENSE) for the full text.
