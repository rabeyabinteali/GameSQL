/* Browser-side SQLite engine powered by SQL.js. */
(function () {
  const CDN_BASE = "https://cdn.jsdelivr.net/npm/sql.js@1.10.3/dist/";
  let sqlPromise = null;
  let libraryPromise = null;

  async function waitForServiceWorker() {
    if (!("serviceWorker" in navigator) || !/^https?:$/.test(location.protocol)) return;
    try {
      await Promise.race([
        navigator.serviceWorker.ready,
        new Promise(resolve => setTimeout(resolve, 1800))
      ]);
      if (!navigator.serviceWorker.controller) {
        await Promise.race([
          new Promise(resolve => navigator.serviceWorker.addEventListener("controllerchange", resolve, { once: true })),
          new Promise(resolve => setTimeout(resolve, 900))
        ]);
      }
    } catch (_) {
      /* The app can still work online if service-worker setup is unavailable. */
    }
  }

  async function loadLibrary() {
    if (window.initSqlJs) return;
    if (libraryPromise) return libraryPromise;
    libraryPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = CDN_BASE + "sql-wasm.js";
      script.async = true;
      script.onload = () => window.initSqlJs ? resolve() : reject(new Error("SQL.js loaded but its initializer was not found."));
      script.onerror = () => reject(new Error("Could not download the SQL engine. Connect to the internet and refresh the page."));
      document.head.appendChild(script);
    });
    return libraryPromise;
  }

  async function getSQL() {
    if (!sqlPromise) {
      sqlPromise = (async () => {
        await waitForServiceWorker();
        await loadLibrary();
        return window.initSqlJs({
          locateFile: (file) => CDN_BASE + file
        });
      })();
    }
    return sqlPromise;
  }

  function openDatabase(SQL, setup) {
    const db = new SQL.Database();
    try {
      db.run(setup);
      return db;
    } catch (error) {
      db.close();
      throw error;
    }
  }

  async function run(setup, query) {
    const SQL = await getSQL();
    const db = openDatabase(SQL, setup);
    try {
      const results = db.exec(query);
      if (!results || results.length === 0) {
        return { columns: [], rows: [], rowCount: 0 };
      }
      const result = results[results.length - 1];
      return {
        columns: result.columns || [],
        rows: result.values || [],
        rowCount: (result.values || []).length
      };
    } finally {
      db.close();
    }
  }

  async function getSchema(setup, fallbackTables) {
    const SQL = await getSQL();
    const db = openDatabase(SQL, setup);
    try {
      const names = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name;");
      if (!names.length) return fallbackTables || [];
      return names[0].values.map(([name]) => {
        const safeName = String(name).replace(/"/g, '""');
        const info = db.exec(`PRAGMA table_info("${safeName}");`);
        const columns = info.length ? info[0].values.map(row => [row[1], row[2] || "ANY"]) : [];
        return { name, columns };
      });
    } finally {
      db.close();
    }
  }

  window.SQLQuestEngine = { run, getSchema };
})();
