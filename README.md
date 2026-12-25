# Gather · Recipe Book

**[Try Gather live ↗](https://recipes.carlosrcardoza.uk/)** · [View portfolio](https://carlosrcardoza.uk/)

Select **Español** to browse the sample recipes in Spanish. Search for **albahaca** or **basil** in either language.

Elige **English** para volver al inglés. Tus recetas y cambios se conservan tal como los escribiste.

Organize recipes, search ingredients and export your collection with HTML, CSS and JavaScript.

Search for **basil**, select the heart on **Roasted tomato pasta**, then clear the search and select **Favorites**. Your changes stay in this browser.

## Features

- Create, read, edit, and delete recipes with ingredients, preparation steps, category, time, and servings.
- Search recipe names and ingredients; filter by category or favorites.
- Keep your collection in the current browser with `localStorage`.
- Export and import a versioned JSON backup. Imports replace the current collection after confirmation.
- Four fictional/example recipes on first use and an explicit restore-demo action.
- Validate imports and user input; preserve existing storage when a saved book is corrupt.
- Responsive layout, labeled controls, keyboard-friendly recipe editor, and status messages.

## Run locally

Requires **Node.js 20 or newer** and a modern browser. No npm dependencies or accounts are required.

```powershell
git clone https://github.com/crcardoza/recipe-book-web.git
Set-Location recipe-book-web
npm start
```

Open **http://127.0.0.1:4173**. Stop the server with Ctrl+C. A different port can be selected in PowerShell:

```powershell
$env:PORT = '4174'
npm start
```

The development server binds to `127.0.0.1`. Recipe data stays in your browser, not in the Node server. Opening the app on a different origin, port, or browser uses a separate collection.

## Check

```powershell
npm run check
npm test
```

The tests cover domain validation, immutable edits, favorites, search, JSON round trips and malformed imports, storage persistence and failures, and the actual HTTP server's allowed files, headers, and methods.

## Architecture

| File | Role |
| --- | --- |
| `src/core.js` | Recipe data model, validation, collection operations, backup format |
| `src/storage.js` | Browser storage adapter |
| `src/seed.js` | Example collection |
| `src/app.js` | Browser interface, events, and persistence coordination |
| `index.html`, `styles.css` | Accessible page structure and responsive presentation |
| `server.mjs` | Dependency-free local HTTP server with an explicit public-file allowlist |

The browser renders recipe text through DOM text nodes. User-provided HTML is treated as text. No third-party services or remote assets are used by the application.

## Limits

This is a single-browser portfolio MVP. It has no accounts, backend recipe database, collaboration, or synchronization. Clearing browser data can remove the collection; export a backup to retain a copy. A book is limited to 500 recipes and a 2 MiB JSON representation. The browser's available storage can impose a lower limit.

Minutes represent the time you choose to record; chilling/resting time should be included in a recipe step when applicable. The app does not calculate nutrition or provide dietary advice.

## Author

[Carlos Raúl Cardoza Rodríguez](https://github.com/crcardoza)

Created with AI-assisted development. The repository describes the implemented MVP rather than production use or customer outcomes.
