# SQL Quest

A static, gamified SQL practice website designed for GitHub Pages.

## Included

- Five difficulty levels: Beginner, Intermediate, Advanced, Expert, Master
- Ten starter challenges (two per level)
- SQLite query execution in the browser using SQL.js / WebAssembly
- Automatic result checking, hints, solutions and explanations
- XP, streaks, achievement badges and dashboard
- Per-browser progress saved in `localStorage`
- Export/import progress backup
- Service worker caches the app shell and SQL.js CDN dependencies for repeat/offline use

## 1. Create the GitHub repository

1. Create a new public GitHub repository named `sql-quest`.
2. Download and unzip this project.
3. Upload the **contents** of the `sql-quest` folder to the root of the repository.
   - `index.html` must be at the repository root.
   - Do not upload only the ZIP file.
4. Commit the files.

## 2. Enable GitHub Pages

1. Open the repository on GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**.
4. Choose branch `main` and folder `/ (root)`.
5. Save. GitHub will provide your public site URL.

## 3. First load and caching

- The site shell is cached by the service worker.
- SQL.js and its WebAssembly file are loaded from jsDelivr after the service worker is ready, then cached by the service worker when the browser permits it.
- Open the deployed website once while online and run a query. This downloads and warms the SQL engine cache.
- On later visits, the site and SQL engine should remain available offline in browsers that support service workers and have retained the cache.
- GitHub Pages must be opened over HTTPS for service workers to work. The published GitHub Pages URL uses HTTPS.

## 4. How personal progress works

Each visitor's progress is saved in that visitor's browser using:

`localStorage["sqlquest-progress-v1"]`

This means:
- Different visitors using different browsers/devices have separate progress.
- A visitor returning to the same site in the same browser profile can continue where they left off.
- Clearing browser data, using private/incognito mode, or switching browsers can remove or separate progress.
- Progress does **not** automatically sync between devices or browsers.
- The Export and Import buttons let a visitor move a progress backup manually.
- The profile button (Q) resets progress for the current browser only.

For accounts and automatic cross-device sync, add a backend and authentication service later (for example, Supabase or Firebase). GitHub Pages alone cannot securely provide that.

## 5. Customising challenges

Edit `js/challenges.js`. Add another object to `window.SQL_QUEST_CHALLENGES`.

Each challenge needs:
- `id`: unique, stable ID
- `number`: display number
- `level`: Beginner, Intermediate, Advanced, Expert, or Master
- `xp`: reward
- `title`, `subtitle`, `topics`, `estimated`
- `prompt`, `task`, `hint`
- `setup`: SQL statements that create and seed the challenge database
- `tables`: schema shown in the explorer
- `expected`: exact expected output columns and rows; set `ordered: true` when row order matters
- `solution` and `explanation`

The query checker compares output columns and values. Numeric values are compared with a small tolerance to accommodate floating-point calculations.

## 6. No image downloads required

The site uses CSS shapes, text symbols, emoji badges and inline SVG icons. There are no image files or icon packs to download or store.

## 7. Updating the site

After editing files locally:
1. Commit and push the changes to the `main` branch.
2. GitHub Pages will redeploy automatically.
3. The service worker cache version is `sql-quest-v1` in `sw.js`. When you make a significant app update, change it (for example, to `sql-quest-v2`) so visitors receive the new cached files.

## Notes

- This starter uses SQLite syntax, not every feature of PostgreSQL, SQL Server, or MySQL.
- SQL queries execute in the visitor's browser. The challenge data is included in the public JavaScript files, so this is a learning platform, not a secure exam or anti-cheating platform.
- The Google Fonts import is optional. If unavailable, the site falls back to system fonts.
