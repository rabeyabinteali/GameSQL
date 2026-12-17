(function () {
  "use strict";

  const challenges = window.SQL_QUEST_CHALLENGES || [];
  const levels = [
    { name:"Beginner", color:"#55d6a2", symbol:"✦", description:"Learn the foundations." },
    { name:"Intermediate", color:"#65b9ef", symbol:"◆", description:"Connect and summarise data." },
    { name:"Advanced", color:"#f2c56e", symbol:"⬟", description:"Think analytically." },
    { name:"Expert", color:"#ad91ff", symbol:"✧", description:"Solve complex data problems." },
    { name:"Master", color:"#ff8c9e", symbol:"♛", description:"Handle professional SQL tasks." }
  ];
  const STORAGE_KEY = "sqlquest-progress-v1";

  const defaultProgress = () => ({
    xp: 0,
    solved: [],
    attempts: {},
    totalQueries: 0,
    streak: 0,
    lastPracticeDate: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  });

  let progress = loadProgress();
  let currentChallenge = null;
  let lastResult = null;
  let hintUsedThisAttempt = false;
  let toastTimer = null;

  const $ = (id) => document.getElementById(id);

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultProgress();
      const parsed = JSON.parse(raw);
      return { ...defaultProgress(), ...parsed, solved: Array.isArray(parsed.solved) ? parsed.solved : [] };
    } catch (error) {
      console.warn("Could not read saved SQL Quest progress:", error);
      return defaultProgress();
    }
  }

  function saveProgress() {
    progress.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
      $("saveStatus").innerHTML = '<span class="save-dot"></span> Progress saved on this device';
    } catch (error) {
      $("saveStatus").innerHTML = '<span class="save-dot" style="background:#f4c96b"></span> Browser storage unavailable';
      showToast("Could not save progress. Export a backup if needed.");
    }
  }

  function todayKey() {
    const d = new Date();
    return [d.getFullYear(), String(d.getMonth()+1).padStart(2,"0"), String(d.getDate()).padStart(2,"0")].join("-");
  }
  function yesterdayKey() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return [d.getFullYear(), String(d.getMonth()+1).padStart(2,"0"), String(d.getDate()).padStart(2,"0")].join("-");
  }
  function recordPractice() {
    const today = todayKey();
    if (progress.lastPracticeDate !== today) {
      progress.streak = progress.lastPracticeDate === yesterdayKey() ? (progress.streak || 0) + 1 : 1;
      progress.lastPracticeDate = today;
    }
    saveProgress();
  }

  function showToast(message) {
    const toast = $("toast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, ch => ({
      "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
    })[ch]);
  }

  function levelColor(name) {
    return (levels.find(l => l.name === name) || levels[0]).color;
  }
  function solvedCount() { return progress.solved.length; }
  function levelChallenges(name) { return challenges.filter(c => c.level === name); }
  function levelSolved(name) { return levelChallenges(name).filter(c => progress.solved.includes(c.id)).length; }
  function isSolved(id) { return progress.solved.includes(id); }

  const badgeDefinitions = [
    { id:"first", icon:"🎯", name:"First Query", detail:"Solve your first challenge.", unlocked:() => solvedCount() >= 1 },
    { id:"five", icon:"⚡", name:"Getting Sharp", detail:"Solve any five challenges.", unlocked:() => solvedCount() >= 5 },
    { id:"beginner", icon:"🌱", name:"SQL Foundations", detail:"Complete Beginner level.", unlocked:() => levelSolved("Beginner") === 2 },
    { id:"advanced", icon:"🧠", name:"Analytical Mind", detail:"Complete Advanced level.", unlocked:() => levelSolved("Advanced") === 2 },
    { id:"streak", icon:"🔥", name:"On a Roll", detail:"Build a 3-day practice streak.", unlocked:() => progress.streak >= 3 },
    { id:"master", icon:"👑", name:"SQL Master", detail:"Solve all ten challenges.", unlocked:() => solvedCount() === challenges.length }
  ];

  function renderStats() {
    $("totalXp").textContent = progress.xp || 0;
    $("solvedCount").innerHTML = `${solvedCount()}<span class="stat-denom"> / ${challenges.length}</span>`;
    $("solvedFoot").textContent = solvedCount() ? `${Math.round(solvedCount()/challenges.length*100)}% of the challenge path completed` : "Your SQL journey starts here";
    $("streakCount").innerHTML = `${progress.streak || 0} <span class="stat-unit">days</span>`;
    $("sideStreak").textContent = `${progress.streak || 0} day streak`;
    $("badgeCount").innerHTML = `${badgeDefinitions.filter(b => b.unlocked()).length}<span class="stat-denom"> / ${badgeDefinitions.length}</span>`;
  }

  function renderSidebar() {
    $("sidebarLevels").innerHTML = levels.map(level => {
      const count = levelSolved(level.name);
      return `<button class="level-nav" data-level="${level.name}">
        <span class="level-dot" style="background:${level.color}"></span>
        <span>${level.name}</span><small>${count}/${levelChallenges(level.name).length}</small>
      </button>`;
    }).join("");
    document.querySelectorAll(".level-nav").forEach(btn => btn.addEventListener("click", () => showLevelChallenges(btn.dataset.level)));
  }

  function renderLevels() {
    $("levelsGrid").innerHTML = levels.map((level, index) => {
      const total = levelChallenges(level.name).length;
      const done = levelSolved(level.name);
      const pct = total ? done / total * 100 : 0;
      return `<article class="level-card" data-level="${level.name}" style="--level-color:${level.color}">
        <div class="level-symbol">${level.symbol}</div>
        <h3>${level.name}</h3>
        <p>${level.description}</p>
        <div class="level-progress-line"><span style="width:${pct}%"></span></div>
        <div class="level-card-foot"><span>${done}/${total} solved</span><span>${index+1}/5</span></div>
      </article>`;
    }).join("");
    document.querySelectorAll(".level-card").forEach(card => card.addEventListener("click", () => showLevelChallenges(card.dataset.level)));
  }

  function challengeRow(challenge) {
    const solved = isSolved(challenge.id);
    return `<div class="challenge-row" role="button" tabindex="0" data-challenge="${challenge.id}">
      <div class="challenge-number">${challenge.number}</div>
      <div><h3>${escapeHTML(challenge.title)}</h3><p>${escapeHTML(challenge.topics.join(" · "))}</p></div>
      <div class="challenge-meta">${challenge.estimated} · ${challenge.xp} XP</div>
      <span class="status-pill ${solved ? "solved" : ""}">${solved ? "✓ SOLVED" : challenge.level.toUpperCase()}</span>
    </div>`;
  }

  function attachChallengeRows() {
    document.querySelectorAll("[data-challenge]").forEach(el => {
      const open = () => openChallenge(el.dataset.challenge);
      el.addEventListener("click", open);
      el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
    });
  }

  function renderDashboardChallenges(filter) {
    let list = filter ? levelChallenges(filter) : challenges.slice(0, 5);
    $("dashboardChallenges").innerHTML = list.length ? list.map(challengeRow).join("") : '<div class="empty-list">No challenges found.</div>';
    attachChallengeRows();
  }

  function renderBadges() {
    $("badgesGrid").innerHTML = badgeDefinitions.map(badge => {
      const unlocked = badge.unlocked();
      return `<div class="badge-card ${unlocked ? "unlocked" : ""}">
        <div class="badge-emoji">${badge.icon}</div>
        <strong>${badge.name}</strong><span>${unlocked ? "Unlocked" : badge.detail}</span>
      </div>`;
    }).join("");
  }

  function renderDashboard(filter) {
    renderStats();
    renderSidebar();
    renderLevels();
    renderDashboardChallenges(filter);
    renderBadges();
    $("challengeCount").textContent = challenges.length;
    document.querySelectorAll(".level-nav").forEach(btn => btn.classList.toggle("active", btn.dataset.level === filter));
  }

  function showDashboard() {
    $("dashboardView").classList.remove("hidden");
    $("challengeView").classList.add("hidden");
    $("homeNav").classList.add("active");
    $("allChallengesNav").classList.remove("active");
    currentChallenge = null;
    renderDashboard();
    window.scrollTo({ top:0, behavior:"smooth" });
  }

  function showLevelChallenges(level) {
    $("dashboardView").classList.remove("hidden");
    $("challengeView").classList.add("hidden");
    $("homeNav").classList.remove("active");
    $("allChallengesNav").classList.add("active");
    renderDashboard(level);
    $("dashboardChallenges").scrollIntoView({ behavior:"smooth", block:"start" });
  }

  function renderSchema(challenge) {
    const tables = challenge.tables || [];
    $("schemaExplorer").innerHTML = tables.map(table => `
      <div class="schema-table">
        <div class="schema-table-head"><span>▦ ${escapeHTML(table.name)}</span><span>${table.columns.length} COLUMNS</span></div>
        <div class="schema-columns">${table.columns.map(([name,type]) =>
          `<div class="schema-column"><code>${escapeHTML(name)}</code><small>${escapeHTML(type)}</small></div>`
        ).join("")}</div>
      </div>`).join("");
  }

  function openChallenge(id) {
    const challenge = challenges.find(c => c.id === id);
    if (!challenge) return;
    currentChallenge = challenge;
    hintUsedThisAttempt = false;
    lastResult = null;
    $("dashboardView").classList.add("hidden");
    $("challengeView").classList.remove("hidden");
    $("homeNav").classList.remove("active");
    $("allChallengesNav").classList.remove("active");
    $("challengeBreadcrumb").textContent = `${challenge.level} / Challenge ${challenge.number}`;
    $("challengeTags").innerHTML = `<span class="tag difficulty" style="--tag-color:${levelColor(challenge.level)}">${challenge.level}</span>${challenge.topics.map(t=>`<span class="tag">${escapeHTML(t)}</span>`).join("")}`;
    $("challengeTitle").textContent = challenge.title;
    $("challengeSubtitle").textContent = challenge.subtitle;
    $("challengeXp").textContent = `${challenge.xp} XP`;
    $("challengePrompt").innerHTML = challenge.prompt;
    $("challengeTask").innerHTML = challenge.task;
    $("hintContent").textContent = challenge.hint;
    $("hintContent").classList.add("hidden");
    $("hintBtn").textContent = "💡 Show hint";
    $("solutionPanel").classList.add("hidden");
    $("solutionCode").textContent = challenge.solution;
    $("solutionExplanation").textContent = challenge.explanation;
    $("solutionBtn").textContent = "Reveal solution";
    $("nextChallengeBtn").classList.add("hidden");
    $("feedbackPanel").classList.add("hidden");
    $("feedbackPanel").classList.remove("error");
    $("queryOutput").className = "query-output empty-output";
    $("queryOutput").innerHTML = '<div class="empty-icon">⌁</div><strong>Your results will appear here</strong><span>Run your SQL query to see the output.</span>';
    $("outputState").textContent = "Waiting for query";
    $("outputState").className = "output-state";
    $("resultFooter").textContent = "";
    $("sqlEditor").value = "";
    updateLineNumbers();
    renderSchema(challenge);
    $("queryMessage").textContent = isSolved(challenge.id) ? "Previously solved · practise again anytime." : "Your query runs locally in your browser.";
    window.scrollTo({ top:0, behavior:"smooth" });
  }

  function updateLineNumbers() {
    const count = Math.max(1, $("sqlEditor").value.split("\n").length);
    $("lineNumbers").textContent = Array.from({length:count},(_,i)=>i+1).join("\n");
  }

  function valueEqual(a,b) {
    if (a === null || b === null) return a === b;
    if (typeof a === "number" && typeof b === "number") return Math.abs(a-b) < 0.011;
    return String(a) === String(b);
  }
  function rowEqual(a,b) {
    return a.length === b.length && a.every((value,index)=>valueEqual(value,b[index]));
  }
  function compareResult(actual, expected) {
    if (!actual || !actual.columns) return { ok:false, reason:"Your query did not return a result table." };
    const actualCols = actual.columns.map(c=>String(c).toLowerCase());
    const expectedCols = expected.columns.map(c=>String(c).toLowerCase());
    if (actualCols.length !== expectedCols.length || !actualCols.every((c,i)=>c===expectedCols[i])) {
      return { ok:false, reason:`Check your output columns. Expected: ${expected.columns.join(", ")}.` };
    }
    if (actual.rows.length !== expected.rows.length) {
      return { ok:false, reason:`Your query returned ${actual.rows.length} rows. The expected result has ${expected.rows.length} rows.` };
    }
    if (expected.ordered) {
      for (let i=0;i<expected.rows.length;i++) {
        if (!rowEqual(actual.rows[i],expected.rows[i])) return { ok:false, reason:"Your rows or their order do not match the expected result. Check your filters and sorting." };
      }
    } else {
      const remaining = actual.rows.slice();
      for (const expectedRow of expected.rows) {
        const index = remaining.findIndex(row=>rowEqual(row,expectedRow));
        if (index < 0) return { ok:false, reason:"The returned values do not match the expected result. Check your selected columns and rows." };
        remaining.splice(index,1);
      }
    }
    return { ok:true };
  }

  function renderOutput(result) {
    lastResult = result;
    const output = $("queryOutput");
    output.className = "query-output";
    if (!result.columns.length) {
      output.className = "query-output empty-output";
      output.innerHTML = '<div class="empty-icon">∅</div><strong>Query ran, but returned no rows</strong><span>Try a SELECT query that returns a result set.</span>';
      $("resultFooter").textContent = "No result set returned.";
      return;
    }
    const table = document.createElement("table");
    table.className = "result-table";
    const thead = document.createElement("thead");
    const headRow = document.createElement("tr");
    result.columns.forEach(col => {
      const th = document.createElement("th");
      th.textContent = col;
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);
    const tbody = document.createElement("tbody");
    result.rows.forEach(row => {
      const tr = document.createElement("tr");
      row.forEach(value => {
        const td = document.createElement("td");
        td.textContent = value === null ? "NULL" : String(value);
        if (value === null) td.style.color = "#738097";
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    output.replaceChildren(table);
    $("resultFooter").textContent = `${result.rowCount} row${result.rowCount===1?"":"s"} returned · ${result.columns.length} column${result.columns.length===1?"":"s"}`;
  }

  async function executeQuery(isSubmit) {
    if (!currentChallenge) return;
    const query = $("sqlEditor").value.trim();
    if (!query) { showToast("Write a SQL query first."); return; }
    const runBtn = $("runBtn"), submitBtn = $("submitBtn");
    runBtn.disabled = true; submitBtn.disabled = true;
    $("outputState").textContent = "Running…";
    $("outputState").className = "output-state";
    $("queryMessage").textContent = "Executing SQLite query in your browser…";
    try {
      const result = await window.SQLQuestEngine.run(currentChallenge.setup, query);
      progress.totalQueries = (progress.totalQueries || 0) + 1;
      progress.attempts[currentChallenge.id] = (progress.attempts[currentChallenge.id] || 0) + 1;
      saveProgress();
      renderOutput(result);
      $("outputState").textContent = "Query executed";
      $("queryMessage").textContent = "Query executed locally.";
      if (isSubmit) {
        const check = compareResult(result, currentChallenge.expected);
        if (check.ok) {
          const alreadySolved = isSolved(currentChallenge.id);
          if (!alreadySolved) {
            const earned = hintUsedThisAttempt ? currentChallenge.xp : Math.round(currentChallenge.xp * 1.25);
            progress.solved.push(currentChallenge.id);
            progress.xp += earned;
            recordPractice();
            showFeedback(`Correct! You earned ${earned} XP. ${hintUsedThisAttempt ? "Keep practising without hints to earn the no-hint bonus next time." : "You earned the 25% no-hint bonus!"}`, false);
            showToast(`Challenge solved · +${earned} XP`);
          } else {
            recordPractice();
            showFeedback("Correct! You have already earned XP for this challenge, but you can keep practising.", false);
          }
          $("outputState").textContent = "Correct answer";
          $("outputState").className = "output-state success";
          $("nextChallengeBtn").classList.remove("hidden");
          renderStats(); renderLevels(); renderBadges(); renderSidebar();
        } else {
          $("outputState").textContent = "Not quite";
          $("outputState").className = "output-state error";
          showFeedback(check.reason, true);
        }
      } else {
        $("outputState").textContent = "Query executed";
        $("outputState").className = "output-state";
      }
    } catch (error) {
      $("outputState").textContent = "SQL error";
      $("outputState").className = "output-state error";
      $("queryOutput").className = "query-output";
      const pre = document.createElement("pre");
      pre.style.cssText = "white-space:pre-wrap;color:#ff9eaa;font:10px/1.7 'DM Mono',monospace;margin:0;";
      pre.textContent = error.message || String(error);
      $("queryOutput").replaceChildren(pre);
      $("resultFooter").textContent = "Check your SQL syntax and try again.";
      $("queryMessage").textContent = "SQL error. Fix the query and run it again.";
      if (isSubmit) showFeedback("Your SQL query has an error. Read the message in Query output, correct it, and try again.", true);
    } finally {
      runBtn.disabled = false; submitBtn.disabled = false;
    }
  }

  function showFeedback(message, error) {
    const panel = $("feedbackPanel");
    panel.textContent = message;
    panel.classList.toggle("error", !!error);
    panel.classList.remove("hidden");
  }

  function nextChallenge() {
    if (!currentChallenge) return;
    const index = challenges.findIndex(c=>c.id===currentChallenge.id);
    const next = challenges[index+1];
    if (next) openChallenge(next.id);
    else showDashboard();
  }

  function exportProgress() {
    const payload = {
      app: "SQL Quest",
      version: 1,
      exportedAt: new Date().toISOString(),
      progress
    };
    const blob = new Blob([JSON.stringify(payload,null,2)], {type:"application/json"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "sql-quest-progress.json"; a.click();
    URL.revokeObjectURL(url);
    showToast("Progress backup exported.");
  }

  function importProgress(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const payload = JSON.parse(reader.result);
        const incoming = payload.progress || payload;
        if (!incoming || !Array.isArray(incoming.solved) || typeof incoming.xp !== "number") {
          throw new Error("This does not look like a SQL Quest progress file.");
        }
        const validIds = new Set(challenges.map(c=>c.id));
        const cleanSolved = incoming.solved.filter(id=>validIds.has(id));
        progress = {
          ...defaultProgress(),
          ...incoming,
          solved: [...new Set(cleanSolved)],
          xp: Math.max(0, Number(incoming.xp) || 0),
          attempts: incoming.attempts && typeof incoming.attempts === "object" ? incoming.attempts : {}
        };
        saveProgress();
        renderDashboard();
        showToast("Progress imported successfully.");
      } catch (error) {
        showToast(error.message || "Could not import that file.");
      }
      $("importFile").value = "";
    };
    reader.readAsText(file);
  }

  function resetProgress() {
    const ok = window.confirm("Reset all SQL Quest progress saved in this browser? Export a backup first if you may need it.");
    if (!ok) return;
    progress = defaultProgress();
    saveProgress();
    showDashboard();
    showToast("Local progress has been reset.");
  }

  function bindEvents() {
    $("homeNav").addEventListener("click", showDashboard);
    $("allChallengesNav").addEventListener("click", () => {
      $("dashboardView").classList.remove("hidden");
      $("challengeView").classList.add("hidden");
      $("homeNav").classList.remove("active");
      $("allChallengesNav").classList.add("active");
      renderDashboard();
      $("dashboardChallenges").innerHTML = challenges.map(challengeRow).join("");
      attachChallengeRows();
      $("dashboardChallenges").scrollIntoView({behavior:"smooth",block:"start"});
    });
    $("viewAllBtn").addEventListener("click", () => $("allChallengesNav").click());
    $("continueBtn").addEventListener("click", () => {
      const next = challenges.find(c=>!isSolved(c.id)) || challenges[0];
      openChallenge(next.id);
    });
    $("backBtn").addEventListener("click", showDashboard);
    $("runBtn").addEventListener("click", () => executeQuery(false));
    $("submitBtn").addEventListener("click", () => executeQuery(true));
    $("sqlEditor").addEventListener("input", updateLineNumbers);
    $("sqlEditor").addEventListener("keydown", event => {
      if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
        event.preventDefault(); executeQuery(false);
      }
      if (event.key === "Tab") {
        event.preventDefault();
        const el = event.target, start = el.selectionStart, end = el.selectionEnd;
        el.value = el.value.slice(0,start) + "  " + el.value.slice(end);
        el.selectionStart = el.selectionEnd = start + 2;
        updateLineNumbers();
      }
    });
    $("hintBtn").addEventListener("click", () => {
      const hidden = $("hintContent").classList.toggle("hidden");
      $("hintBtn").textContent = hidden ? "💡 Show hint" : "💡 Hide hint";
      if (!hidden) hintUsedThisAttempt = true;
    });
    $("solutionBtn").addEventListener("click", () => {
      const hidden = $("solutionPanel").classList.toggle("hidden");
      $("solutionBtn").textContent = hidden ? "Reveal solution" : "Hide solution";
    });
    $("resetQueryBtn").addEventListener("click", () => {
      if (!currentChallenge) return;
      $("sqlEditor").value = "";
      updateLineNumbers();
      $("feedbackPanel").classList.add("hidden");
      showToast("Editor cleared.");
    });
    $("nextChallengeBtn").addEventListener("click", nextChallenge);
    $("exportBtn").addEventListener("click", exportProgress);
    $("importBtn").addEventListener("click", () => $("importFile").click());
    $("importFile").addEventListener("change", event => {
      const file = event.target.files && event.target.files[0];
      if (file) importProgress(file);
    });
    $("profileBtn").addEventListener("click", resetProgress);
  }

  async function init() {
    bindEvents();
    renderDashboard();
    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
      navigator.serviceWorker.register("./sw.js").catch(err => console.warn("Service worker registration failed:", err));
    }
    try {
      await window.SQLQuestEngine.getSchema(challenges[0].setup, challenges[0].tables);
      $("queryMessage").textContent = "SQLite ready · queries execute locally.";
    } catch (error) {
      $("queryMessage").textContent = "SQL engine will load when an internet connection is available.";
      console.warn(error);
    }
  }

  init();
})();
