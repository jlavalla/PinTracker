/* PinTracker — a small offline dose log. All data lives in this browser's localStorage. */
(function () {
  "use strict";

  var STORAGE_KEY = "pintracker.v1";

  // ---------- Icons (Lucide, ISC license) ----------
  var I = {
    syringe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 2 4 4"/><path d="m17 7 3-3"/><path d="M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5"/><path d="m9 11 4 4"/><path d="m5 19-3 3"/><path d="m14 4 6 6"/></svg>',
    person: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="5" r="1"/><path d="m9 20 3-6 3 6"/><path d="m6 8 6 2 6-2"/><path d="M12 10v4"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14"/><path d="M5 12h14"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>',
    down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>',
    starOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>'
  };

  // ---------- Helpers ----------
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function toISO(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function todayISO() { return toISO(new Date()); }
  function parseISO(s) {
    var p = String(s).split("-");
    return new Date(+p[0], +p[1] - 1, +p[2]);
  }
  function addDays(iso, n) {
    var d = parseISO(iso);
    d.setDate(d.getDate() + n);
    return toISO(d);
  }
  function daysBetween(aISO, bISO) {
    return Math.round((parseISO(bISO) - parseISO(aISO)) / 86400000);
  }
  function fmtDate(iso) {
    var d = parseISO(iso);
    var opts = { weekday: "short", month: "short", day: "numeric" };
    if (d.getFullYear() !== new Date().getFullYear()) opts.year = "numeric";
    return d.toLocaleDateString("en-US", opts);
  }
  function fmtMonth(iso) {
    return parseISO(iso).toLocaleDateString("en-US", { month: "long", year: "numeric" });
  }
  function ordinal(n) {
    var s = ["th", "st", "nd", "rd"], v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  }
  function fmtMg(mg) {
    var n = Number(mg);
    if (!isFinite(n)) return "";
    return (Math.round(n * 1000) / 1000) + " mg";
  }

  // ---------- State ----------
  function defaultState() {
    var medId = uid();
    return {
      version: 1,
      logs: [],
      settings: {
        meds: [{ id: medId, name: "Compounded Tirzepatide", mg: 12.5, offset: 0 }],
        defaultMedId: medId,
        sites: [
          "Stomach - Upper Left",
          "Stomach - Upper Right",
          "Stomach - Lower Left",
          "Stomach - Lower Right",
          "Thigh - Left",
          "Thigh - Right"
        ],
        intervalDays: 7
      }
    };
  }

  var storageOk = true;
  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return normalize(JSON.parse(raw));
    } catch (e) {
      storageOk = false;
    }
    return defaultState();
  }
  function normalize(s) {
    var d = defaultState();
    if (!s || typeof s !== "object") return d;
    var st = s.settings || {};
    var meds = Array.isArray(st.meds) ? st.meds.filter(function (m) { return m && m.name; }).map(function (m) {
      return { id: m.id || uid(), name: String(m.name), mg: Number(m.mg) || 0, offset: Math.max(0, parseInt(m.offset, 10) || 0) };
    }) : d.settings.meds;
    var out = {
      version: 1,
      logs: Array.isArray(s.logs) ? s.logs.filter(function (l) { return l && l.date && l.med; }).map(function (l) {
        return {
          id: l.id || uid(),
          date: String(l.date).slice(0, 10),
          med: String(l.med),
          mg: Number(l.mg) || 0,
          site: String(l.site || ""),
          notes: String(l.notes || ""),
          created: l.created || Date.now()
        };
      }) : [],
      settings: {
        meds: meds,
        defaultMedId: st.defaultMedId,
        sites: Array.isArray(st.sites) ? st.sites.map(String).filter(Boolean) : d.settings.sites,
        intervalDays: Math.max(1, parseInt(st.intervalDays, 10) || 7)
      }
    };
    if (!meds.some(function (m) { return m.id === out.settings.defaultMedId; })) {
      out.settings.defaultMedId = meds.length ? meds[0].id : null;
    }
    return out;
  }

  var state = load();

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      storageOk = true;
    } catch (e) {
      if (storageOk) toast("Couldn't save — browser storage is unavailable");
      storageOk = false;
    }
  }

  // ---------- Derived data ----------
  function sortedLogsDesc() {
    return state.logs.slice().sort(function (a, b) {
      return a.date < b.date ? 1 : a.date > b.date ? -1 : (b.created || 0) - (a.created || 0);
    });
  }
  function medByName(name) {
    return state.settings.meds.filter(function (m) { return m.name === name; })[0];
  }
  function defaultMed() {
    var s = state.settings;
    return s.meds.filter(function (m) { return m.id === s.defaultMedId; })[0] || s.meds[0] || null;
  }
  // Shot number per medication, counted in date order, plus the "shots before this app" offset.
  function shotNumbers() {
    var byMed = {};
    state.logs.slice().sort(function (a, b) {
      return a.date < b.date ? -1 : a.date > b.date ? 1 : (a.created || 0) - (b.created || 0);
    }).forEach(function (l) {
      (byMed[l.med] = byMed[l.med] || []).push(l.id);
    });
    var nums = {};
    Object.keys(byMed).forEach(function (name) {
      var m = medByName(name);
      var off = m ? m.offset : 0;
      byMed[name].forEach(function (id, i) { nums[id] = off + i + 1; });
    });
    return nums;
  }
  function lastLog() { return sortedLogsDesc()[0] || null; }
  function nextSite() {
    var sites = state.settings.sites;
    if (!sites.length) return "";
    var last = lastLog();
    if (!last) return sites[0];
    var i = sites.indexOf(last.site);
    return sites[(i + 1) % sites.length];
  }

  // ---------- UI plumbing ----------
  var app = document.getElementById("app");
  var toastEl = document.getElementById("toast");
  var toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 2200);
  }
  function go(hash) { location.hash = hash; }

  function topbar(title, left, right) {
    return '<header class="topbar">' + (left || "<span></span>") + "<h1>" + esc(title) + "</h1>" +
      '<div class="right">' + (right || "") + "</div></header>";
  }

  // ---------- History ----------
  function renderHistory() {
    var logs = sortedLogsDesc();
    var nums = shotNumbers();
    var html = topbar("All Dose Logs",
      '<a class="iconbtn" href="#/settings" aria-label="Settings">' + I.gear + "</a>",
      '<a class="iconbtn" href="#/new" aria-label="Log a shot">' + I.plus + "</a>");

    html += renderBanner();

    if (!logs.length) {
      html += '<div class="empty"><div class="tile">' + I.syringe + "</div>" +
        "<p>No shots logged yet.</p>" +
        '<a class="btn" style="display:grid;place-items:center;text-decoration:none" href="#/new">Log your first shot</a></div>';
      app.innerHTML = html;
      return;
    }

    html += '<div class="list">';
    var month = null;
    logs.forEach(function (l) {
      var m = fmtMonth(l.date);
      if (m !== month) {
        month = m;
        html += '<div class="month">' + esc(m) + "</div>";
      }
      html += '<a class="card" href="#/log/' + encodeURIComponent(l.id) + '">' +
        '<div class="tile">' + I.syringe + "</div>" +
        '<div class="body"><div class="row1"><div class="title">' + esc(ordinal(nums[l.id]) + " " + l.med + " shot") + "</div>" +
        '<div class="date">' + esc(fmtDate(l.date)) + "</div></div>" +
        '<div class="meta"><span>' + I.syringe + esc(fmtMg(l.mg)) + "</span>" +
        (l.site ? "<span>" + I.person + esc(l.site) + "</span>" : "") + "</div>" +
        (l.notes ? '<div class="note">' + esc(l.notes) + "</div>" : "") +
        "</div></a>";
    });
    html += "</div>";
    app.innerHTML = html;
  }

  function renderBanner() {
    var last = lastLog();
    if (!last) return "";
    var due = addDays(last.date, state.settings.intervalDays);
    var diff = daysBetween(todayISO(), due);
    var cls = "", big;
    if (diff > 1) big = "Next shot in " + diff + " days";
    else if (diff === 1) big = "Next shot tomorrow";
    else if (diff === 0) { big = "Shot due today"; cls = "due"; }
    else { big = "Overdue by " + -diff + (diff === -1 ? " day" : " days"); cls = "overdue"; }
    var site = nextSite();
    return '<a class="banner ' + cls + '" href="#/new" style="color:inherit;text-decoration:none">' +
      '<span class="dot"></span><div><div class="big">' + esc(big) + "</div>" +
      '<div class="sub">Due ' + esc(fmtDate(due)) + (site ? " · " + esc(site) : "") + "</div></div></a>";
  }

  // ---------- New / edit log ----------
  function renderForm(id) {
    var existing = id ? state.logs.filter(function (l) { return l.id === id; })[0] : null;
    if (id && !existing) { go("#/"); return; }
    var dm = defaultMed();
    var log = existing ? Object.assign({}, existing) : {
      date: todayISO(),
      med: dm ? dm.name : "",
      mg: dm ? dm.mg : "",
      site: nextSite(),
      notes: ""
    };
    var suggested = existing ? null : log.site;
    var medNames = state.settings.meds.map(function (m) { return m.name; });
    if (log.med && medNames.indexOf(log.med) === -1) medNames.push(log.med);
    var sites = state.settings.sites.slice();
    if (log.site && sites.indexOf(log.site) === -1) sites.push(log.site);

    var html = topbar(existing ? "Edit Shot" : "Log a Shot",
      '<a class="iconbtn" href="#/" aria-label="Back">' + I.back + "</a>", "");

    html += '<form id="logform" autocomplete="off">';
    html += '<div class="panel">';
    html += '<div class="field"><label for="f-date">Date</label><input id="f-date" type="date" required value="' + esc(log.date) + '"></div>';

    html += '<div class="field"><span class="label" id="lbl-med">Medication</span>';
    if (medNames.length) {
      html += '<div class="chips" role="group" aria-labelledby="lbl-med" id="medchips">';
      medNames.forEach(function (n) {
        html += '<button type="button" class="chip" data-med="' + esc(n) + '" aria-pressed="' + (n === log.med) + '">' + esc(n) + "</button>";
      });
      html += "</div>";
    } else {
      html += '<p class="hint">Add a medication in Settings first.</p>';
    }
    html += "</div>";

    html += '<div class="field"><label for="f-mg">Dose</label><div class="inline">' +
      '<input id="f-mg" type="number" inputmode="decimal" step="any" min="0" required value="' + esc(log.mg) + '">' +
      '<span class="unit">mg</span></div></div>';

    html += '<div class="field"><span class="label" id="lbl-site">Injection site</span>';
    if (sites.length) {
      html += '<div class="chips" role="group" aria-labelledby="lbl-site" id="sitechips">';
      sites.forEach(function (s) {
        html += '<button type="button" class="chip" data-site="' + esc(s) + '" aria-pressed="' + (s === log.site) + '">' + esc(s) +
          (s === suggested ? '<span class="next">· next</span>' : "") + "</button>";
      });
      html += "</div>";
    } else {
      html += '<p class="hint">Add injection sites in Settings.</p>';
    }
    html += "</div>";

    html += '<div class="field"><label for="f-notes">Notes (optional)</label><textarea id="f-notes" placeholder="Side effects, weight, how you felt…">' + esc(log.notes) + "</textarea></div>";
    html += "</div>";

    html += '<button class="btn" type="submit">' + (existing ? "Save changes" : "Save shot") + "</button>";
    if (existing) html += '<button class="btn danger" type="button" id="del">Delete this shot</button>';
    html += "</form>";
    app.innerHTML = html;

    var selMed = log.med, selSite = log.site;
    var mgInput = document.getElementById("f-mg");

    var medChips = document.getElementById("medchips");
    if (medChips) medChips.addEventListener("click", function (e) {
      var b = e.target.closest("[data-med]");
      if (!b) return;
      selMed = b.getAttribute("data-med");
      Array.prototype.forEach.call(medChips.children, function (c) { c.setAttribute("aria-pressed", c === b); });
      var m = medByName(selMed);
      if (m) mgInput.value = m.mg;
    });
    var siteChips = document.getElementById("sitechips");
    if (siteChips) siteChips.addEventListener("click", function (e) {
      var b = e.target.closest("[data-site]");
      if (!b) return;
      selSite = b.getAttribute("data-site");
      Array.prototype.forEach.call(siteChips.children, function (c) { c.setAttribute("aria-pressed", c === b); });
    });

    document.getElementById("logform").addEventListener("submit", function (e) {
      e.preventDefault();
      var date = document.getElementById("f-date").value;
      var mg = parseFloat(mgInput.value);
      if (!date) { toast("Pick a date"); return; }
      if (!selMed) { toast("Pick a medication"); return; }
      if (!isFinite(mg) || mg < 0) { toast("Enter a dose in mg"); return; }
      var rec = {
        date: date,
        med: selMed,
        mg: mg,
        site: selSite || "",
        notes: document.getElementById("f-notes").value.trim()
      };
      if (existing) {
        Object.assign(existing, rec);
      } else {
        rec.id = uid();
        rec.created = Date.now();
        state.logs.push(rec);
      }
      save();
      toast(existing ? "Shot updated" : "Shot logged");
      go("#/");
    });

    var del = document.getElementById("del");
    if (del) del.addEventListener("click", function () {
      if (!confirm("Delete this shot? This can't be undone.")) return;
      state.logs = state.logs.filter(function (l) { return l.id !== existing.id; });
      save();
      toast("Shot deleted");
      go("#/");
    });
  }

  // ---------- Settings ----------
  function renderSettings() {
    var s = state.settings;
    var html = topbar("Settings", '<a class="iconbtn" href="#/" aria-label="Back">' + I.back + "</a>", "");

    html += '<div class="section-title">Medications</div><div class="panel" id="meds">';
    html += '<p class="hint" style="margin-top:12px">Star the default. Picking a medication fills in its dose. "Prior shots" counts shots taken before you started using this app, so numbering continues.</p>';
    s.meds.forEach(function (m) {
      var isDef = m.id === s.defaultMedId;
      html += '<div class="medrow" data-id="' + esc(m.id) + '"><div class="rowitem">' +
        '<button type="button" class="small star" data-act="default" aria-pressed="' + isDef + '" aria-label="Make default">' + (isDef ? I.star : I.starOff) + "</button>" +
        '<input class="grow" data-f="name" aria-label="Medication name" value="' + esc(m.name) + '">' +
        '<button type="button" class="small del" data-act="del" aria-label="Remove medication">' + I.trash + "</button></div>" +
        '<div class="medsub"><label>Dose (mg)<input data-f="mg" type="number" inputmode="decimal" step="any" min="0" value="' + esc(m.mg) + '"></label>' +
        '<label>Prior shots<input data-f="offset" type="number" inputmode="numeric" step="1" min="0" value="' + esc(m.offset) + '"></label></div></div>';
    });
    html += '<form class="addrow" id="addmed"><input id="newmed" placeholder="Add medication" aria-label="New medication name"><button class="btn" type="submit">Add</button></form>';
    html += "</div>";

    html += '<div class="section-title">Injection sites</div><div class="panel" id="sites">';
    html += '<p class="hint" style="margin-top:12px">New shots default to the next site in this order after your last one.</p>';
    s.sites.forEach(function (site, i) {
      html += '<div class="rowitem" data-i="' + i + '">' +
        '<input class="grow" data-f="site" aria-label="Site name" value="' + esc(site) + '">' +
        '<button type="button" class="small" data-act="up" aria-label="Move up"' + (i === 0 ? " disabled" : "") + ">" + I.up + "</button>" +
        '<button type="button" class="small" data-act="down" aria-label="Move down"' + (i === s.sites.length - 1 ? " disabled" : "") + ">" + I.down + "</button>" +
        '<button type="button" class="small del" data-act="del" aria-label="Remove site">' + I.trash + "</button></div>";
    });
    html += '<form class="addrow" id="addsite"><input id="newsite" placeholder="Add site" aria-label="New site name"><button class="btn" type="submit">Add</button></form>';
    html += "</div>";

    html += '<div class="section-title">Schedule</div><div class="panel">' +
      '<div class="field"><label for="interval">Days between shots</label>' +
      '<input id="interval" type="number" inputmode="numeric" min="1" step="1" value="' + esc(s.intervalDays) + '"></div></div>';

    html += '<div class="section-title">Your data</div><div class="panel"><div class="field">' +
      '<p class="hint">Everything is stored only on this device. Export a backup now and then — if you clear Safari data or delete the app, logs are gone.</p>' +
      '<button class="btn secondary" type="button" id="export">Export backup (JSON)</button>' +
      '<button class="btn secondary" type="button" id="importbtn">Import backup…</button>' +
      '<input type="file" id="importfile" accept="application/json,.json" hidden>' +
      '<button class="btn danger" type="button" id="wipe">Delete all data</button>' +
      "</div></div>";

    html += '<p class="hint" style="text-align:center">' + state.logs.length + " shot" + (state.logs.length === 1 ? "" : "s") + " logged</p>";

    app.innerHTML = html;
    bindSettings();
  }

  function bindSettings() {
    var s = state.settings;

    // Medications
    var meds = document.getElementById("meds");
    meds.addEventListener("change", function (e) {
      var row = e.target.closest("[data-id]");
      if (!row) return;
      var m = s.meds.filter(function (x) { return x.id === row.getAttribute("data-id"); })[0];
      var f = e.target.getAttribute("data-f");
      if (!m || !f) return;
      if (f === "name") {
        var nn = e.target.value.trim();
        if (!nn) { e.target.value = m.name; return; }
        if (nn !== m.name && medByName(nn)) { toast("That medication already exists"); e.target.value = m.name; return; }
        var renamed = 0;
        state.logs.forEach(function (l) { if (l.med === m.name) { l.med = nn; renamed++; } });
        m.name = nn;
        if (renamed) toast("Renamed in " + renamed + " log" + (renamed === 1 ? "" : "s"));
      } else if (f === "mg") {
        var v = parseFloat(e.target.value);
        if (isFinite(v) && v >= 0) m.mg = v; else e.target.value = m.mg;
      } else if (f === "offset") {
        var o = parseInt(e.target.value, 10);
        m.offset = isFinite(o) && o >= 0 ? o : 0;
        e.target.value = m.offset;
      }
      save();
    });
    meds.addEventListener("click", function (e) {
      var b = e.target.closest("[data-act]");
      var row = e.target.closest("[data-id]");
      if (!b || !row) return;
      var id = row.getAttribute("data-id");
      if (b.getAttribute("data-act") === "default") {
        s.defaultMedId = id;
      } else if (b.getAttribute("data-act") === "del") {
        var m = s.meds.filter(function (x) { return x.id === id; })[0];
        if (!confirm('Remove "' + m.name + '" from your list? Existing logs are kept.')) return;
        s.meds = s.meds.filter(function (x) { return x.id !== id; });
        if (s.defaultMedId === id) s.defaultMedId = s.meds.length ? s.meds[0].id : null;
      }
      save();
      renderSettings();
    });
    document.getElementById("addmed").addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("newmed").value.trim();
      if (!name) return;
      if (medByName(name)) { toast("That medication already exists"); return; }
      var m = { id: uid(), name: name, mg: 0, offset: 0 };
      s.meds.push(m);
      if (!s.defaultMedId) s.defaultMedId = m.id;
      save();
      renderSettings();
      var rows = document.querySelectorAll('#meds [data-f="mg"]');
      if (rows.length) rows[rows.length - 1].focus();
    });

    // Sites
    var sites = document.getElementById("sites");
    sites.addEventListener("change", function (e) {
      var row = e.target.closest("[data-i]");
      if (!row) return;
      var i = +row.getAttribute("data-i");
      var old = s.sites[i];
      var nn = e.target.value.trim();
      if (!nn) { e.target.value = old; return; }
      if (nn !== old && s.sites.indexOf(nn) !== -1) { toast("That site already exists"); e.target.value = old; return; }
      var renamed = 0;
      state.logs.forEach(function (l) { if (l.site === old) { l.site = nn; renamed++; } });
      s.sites[i] = nn;
      if (renamed) toast("Renamed in " + renamed + " log" + (renamed === 1 ? "" : "s"));
      save();
    });
    sites.addEventListener("click", function (e) {
      var b = e.target.closest("[data-act]");
      var row = e.target.closest("[data-i]");
      if (!b || !row) return;
      var i = +row.getAttribute("data-i");
      var act = b.getAttribute("data-act");
      var arr = s.sites;
      if (act === "up" && i > 0) { var t = arr[i - 1]; arr[i - 1] = arr[i]; arr[i] = t; }
      else if (act === "down" && i < arr.length - 1) { var u = arr[i + 1]; arr[i + 1] = arr[i]; arr[i] = u; }
      else if (act === "del") arr.splice(i, 1);
      save();
      renderSettings();
    });
    document.getElementById("addsite").addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("newsite").value.trim();
      if (!name) return;
      if (s.sites.indexOf(name) !== -1) { toast("That site already exists"); return; }
      s.sites.push(name);
      save();
      renderSettings();
      document.getElementById("newsite").focus();
    });

    // Schedule
    document.getElementById("interval").addEventListener("change", function (e) {
      var v = parseInt(e.target.value, 10);
      s.intervalDays = isFinite(v) && v >= 1 ? v : s.intervalDays;
      e.target.value = s.intervalDays;
      save();
    });

    // Data
    document.getElementById("export").addEventListener("click", function () {
      var blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "pintracker-backup-" + todayISO() + ".json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    });
    var fileInput = document.getElementById("importfile");
    document.getElementById("importbtn").addEventListener("click", function () { fileInput.click(); });
    fileInput.addEventListener("change", function () {
      var f = fileInput.files && fileInput.files[0];
      if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        try {
          var data = JSON.parse(r.result);
          if (!data || !Array.isArray(data.logs)) throw new Error("bad");
          var incoming = normalize(data);
          if (!state.logs.length) {
            if (!confirm("Import " + incoming.logs.length + " shot(s) and settings from this backup?")) return;
            state = incoming;
          } else {
            var have = {};
            state.logs.forEach(function (l) { have[l.date + "|" + l.med] = true; });
            var fresh = incoming.logs.filter(function (l) { return !have[l.date + "|" + l.med]; });
            if (!fresh.length) { toast("Everything in that backup is already here"); return; }
            if (!confirm("Add " + fresh.length + " shot(s) to your history? " +
              (incoming.logs.length - fresh.length) + " already here will be skipped. Your settings stay as they are.")) return;
            state.logs = state.logs.concat(fresh);
            incoming.settings.meds.forEach(function (m) {
              if (!medByName(m.name)) state.settings.meds.push({ id: uid(), name: m.name, mg: m.mg, offset: m.offset });
            });
          }
        } catch (err) {
          toast("That file isn't a PinTracker backup");
        }
      };
      r.readAsText(f);
      fileInput.value = "";
    });
    document.getElementById("wipe").addEventListener("click", function () {
      if (!confirm("Delete ALL shots and settings from this device?")) return;
      if (!confirm("Really delete everything? Export a backup first if you might want it.")) return;
      state = defaultState();
      save();
      toast("All data deleted");
      renderSettings();
    });
  }

  // ---------- Router ----------
  function route() {
    var h = location.hash.replace(/^#/, "") || "/";
    window.scrollTo(0, 0);
    if (h === "/new") renderForm(null);
    else if (h.indexOf("/log/") === 0) renderForm(decodeURIComponent(h.slice(5)));
    else if (h === "/settings") renderSettings();
    else renderHistory();
  }
  window.addEventListener("hashchange", route);
  route();

  if (!storageOk) toast("Browser storage is unavailable — data won't be saved");

  // Ask the browser not to evict our data, and enable offline use.
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* ignore */ }
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () { /* offline mode unavailable */ });
    });
  }
})();
