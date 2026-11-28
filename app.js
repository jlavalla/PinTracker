/* PinTracker — a small offline dose log. All data lives in this browser's localStorage. */
(function () {
  "use strict";

  var STORAGE_KEY = "pintracker.v1";
  var MEASURES = [
    { key: "head", label: "Head" }, { key: "neck", label: "Neck" }, { key: "shoulder", label: "Shoulder" },
    { key: "chest", label: "Chest" }, { key: "waist", label: "Waist" }, { key: "hip", label: "Hip" },
    { key: "lArm", label: "L Arm" }, { key: "rArm", label: "R Arm" }, { key: "lThigh", label: "L Thigh" },
    { key: "rThigh", label: "R Thigh" }, { key: "lCalf", label: "L Calf" }, { key: "rCalf", label: "R Calf" }
  ];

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
    scale: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="5" r="3"/><path d="M6.5 8a2 2 0 0 0-1.905 1.46L2.1 18.5A2 2 0 0 0 4 21h16a2 2 0 0 0 1.925-2.54L19.4 9.5A2 2 0 0 0 17.48 8Z"/></svg>',
    ruler: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2"/><path d="m11.5 9.5 2-2"/><path d="m8.5 6.5 2-2"/><path d="m17.5 15.5 2-2"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
    chevron: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>',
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
      weights: [],
      measures: [],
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
        intervalDays: 7,
        heightIn: null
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
      weights: Array.isArray(s.weights) ? s.weights.filter(function (w) { return w && w.date && Number(w.lb) > 0; }).map(function (w) {
        return { id: w.id || uid(), date: String(w.date).slice(0, 10), lb: Number(w.lb), created: w.created || Date.now() };
      }) : [],
      measures: Array.isArray(s.measures) ? s.measures.filter(function (m) { return m && m.date && m.values; }).map(function (m) {
        var v = {};
        MEASURES.forEach(function (k) { var n = Number(m.values[k.key]); if (m.values[k.key] != null && n > 0) v[k.key] = n; });
        return { id: m.id || uid(), date: String(m.date).slice(0, 10), values: v, created: m.created || Date.now() };
      }).filter(function (m) { return Object.keys(m.values).length; }) : [],
      settings: {
        meds: meds,
        defaultMedId: st.defaultMedId,
        sites: Array.isArray(st.sites) ? st.sites.map(String).filter(Boolean) : d.settings.sites,
        intervalDays: Math.max(1, parseInt(st.intervalDays, 10) || 7),
        heightIn: Number(st.heightIn) > 0 ? Number(st.heightIn) : null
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
    var html = topbar("All Dose Logs", "",
      '<a class="iconbtn" href="#/new" aria-label="Log a shot">' + I.plus + "</a>");

    html += renderBanner();

    if (!logs.length) {
      html += '<div class="empty"><div class="tile">' + I.syringe + "</div>" +
        "<p>No shots logged yet.</p>" +
        '<a class="btn linkbtn" href="#/new">Log your first shot</a></div>';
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
    if (id && !existing) { go("#/shots"); return; }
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
      '<a class="iconbtn" href="#/shots" aria-label="Back">' + I.back + "</a>", "");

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
      go("#/shots");
    });

    var del = document.getElementById("del");
    if (del) del.addEventListener("click", function () {
      if (!confirm("Delete this shot? This can't be undone.")) return;
      state.logs = state.logs.filter(function (l) { return l.id !== existing.id; });
      save();
      toast("Shot deleted");
      go("#/shots");
    });
  }

  // ---------- Settings ----------
  function renderSettings() {
    var s = state.settings;
    var html = topbar("Settings", "", "");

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

    var ft = s.heightIn ? Math.floor(s.heightIn / 12) : "";
    var inch = s.heightIn ? Math.round((s.heightIn - ft * 12) * 10) / 10 : "";
    html += '<div class="section-title">Body</div><div class="panel">' +
      '<div class="field"><span class="label">Height (used for BMI)</span><div class="inline">' +
      '<input id="hft" type="number" inputmode="numeric" min="0" step="1" aria-label="Height feet" placeholder="5" value="' + esc(ft) + '"><span class="unit">ft</span>' +
      '<input id="hin" type="number" inputmode="decimal" min="0" max="11.9" step="any" aria-label="Height inches" placeholder="10" value="' + esc(inch) + '"><span class="unit">in</span></div></div></div>';

    html += '<div class="section-title">Your data</div><div class="panel"><div class="field">' +
      '<p class="hint">Everything is stored only on this device. Export a backup now and then — if you clear Safari data or delete the app, logs are gone.</p>' +
      '<button class="btn secondary" type="button" id="export">Export backup (JSON)</button>' +
      '<button class="btn secondary" type="button" id="importbtn">Import backup…</button>' +
      '<input type="file" id="importfile" accept="application/json,.json" hidden>' +
      '<button class="btn danger" type="button" id="wipe">Delete all data</button>' +
      "</div></div>";

    html += '<p class="hint" style="text-align:center">' + plural(state.logs.length, "shot") + " · " +
      plural(state.weights.length, "weigh-in") + " · " + plural(state.measures.length, "measurement") + "</p>";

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

    // Height
    function saveHeight() {
      var f = parseFloat(document.getElementById("hft").value) || 0;
      var i = parseFloat(document.getElementById("hin").value) || 0;
      var total = f * 12 + i;
      s.heightIn = total > 24 && total < 108 ? total : null;
      save();
    }
    document.getElementById("hft").addEventListener("change", saveHeight);
    document.getElementById("hin").addEventListener("change", saveHeight);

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
          if (!data || !(Array.isArray(data.logs) || Array.isArray(data.weights) || Array.isArray(data.measures))) throw new Error("bad");
          var incoming = normalize(data);
          var empty = !state.logs.length && !state.weights.length && !state.measures.length;
          var msg;
          if (empty && Array.isArray(data.logs) && data.settings) {
            msg = "Import " + describe(incoming.logs.length, incoming.weights.length, incoming.measures.length) + " and settings from this backup?";
            if (!confirm(msg)) return;
            state = incoming;
          } else {
            var newLogs = notIn(incoming.logs, state.logs, function (l) { return l.date + "|" + l.med; });
            var newW = notIn(incoming.weights, state.weights, function (w) { return w.date; });
            var newM = notIn(incoming.measures, state.measures, function (m) { return m.date; });
            var skipped = incoming.logs.length + incoming.weights.length + incoming.measures.length - newLogs.length - newW.length - newM.length;
            if (!newLogs.length && !newW.length && !newM.length) { toast("Everything in that file is already here"); return; }
            msg = "Add " + describe(newLogs.length, newW.length, newM.length) + "?" +
              (skipped ? " " + skipped + " already here will be skipped." : "") + " Your settings stay as they are.";
            if (!confirm(msg)) return;
            state.logs = state.logs.concat(newLogs);
            state.weights = state.weights.concat(newW);
            state.measures = state.measures.concat(newM);
            if (Array.isArray(data.logs)) incoming.settings.meds.forEach(function (m) {
              if (!medByName(m.name)) state.settings.meds.push({ id: uid(), name: m.name, mg: m.mg, offset: m.offset });
            });
            if (!state.settings.heightIn && incoming.settings.heightIn) state.settings.heightIn = incoming.settings.heightIn;
          }
          save();
          toast("Import complete");
          renderSettings();
        } catch (err) {
          toast("That file isn't a PinTracker backup");
        }
      };
      r.readAsText(f);
      fileInput.value = "";
    });
    document.getElementById("wipe").addEventListener("click", function () {
      if (!confirm("Delete ALL shots, weights, measurements and settings from this device?")) return;
      if (!confirm("Really delete everything? Export a backup first if you might want it.")) return;
      state = defaultState();
      save();
      toast("All data deleted");
      renderSettings();
    });
  }

  // ---------- Shared helpers for body tracking ----------
  function plural(n, word) { return n + " " + word + (n === 1 ? "" : "s"); }
  function describe(nLogs, nW, nM) {
    var parts = [];
    if (nLogs) parts.push(plural(nLogs, "shot"));
    if (nW) parts.push(plural(nW, "weigh-in"));
    if (nM) parts.push(plural(nM, "measurement"));
    return parts.join(", ") || "nothing";
  }
  function notIn(incoming, existing, key) {
    var have = {};
    existing.forEach(function (x) { have[key(x)] = true; });
    return incoming.filter(function (x) { if (have[key(x)]) return false; have[key(x)] = true; return true; });
  }
  function byDate(arr, desc) {
    return arr.slice().sort(function (a, b) {
      var c = a.date < b.date ? -1 : a.date > b.date ? 1 : (a.created || 0) - (b.created || 0);
      return desc ? -c : c;
    });
  }
  function num(n, d) { return (Math.round(n * Math.pow(10, d)) / Math.pow(10, d)).toFixed(d); }
  function delta(n, d, unit) {
    if (!n || Math.abs(n) < Math.pow(10, -d) / 2) return "no change";
    return (n < 0 ? "▼ " : "▲ ") + num(Math.abs(n), d) + (unit ? " " + unit : "");
  }
  function bmi(lb) {
    var h = state.settings.heightIn;
    return h ? 703 * lb / (h * h) : null;
  }
  function bmiClass(b) {
    return b < 18.5 ? "Underweight" : b < 25 ? "Healthy" : b < 30 ? "Overweight" : "Obesity";
  }
  function shortDate(iso) { return parseISO(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" }); }
  function monthGroups(items, cardFn) {
    var html = '<div class="list">', month = null;
    items.forEach(function (it, i) {
      var m = fmtMonth(it.date);
      if (m !== month) { month = m; html += '<div class="month">' + esc(m) + "</div>"; }
      html += cardFn(it, i);
    });
    return html + "</div>";
  }

  // ---------- Tab bar ----------
  var TABS = [
    { id: "home", href: "#/", label: "Home", icon: "home" },
    { id: "shots", href: "#/shots", label: "Shots", icon: "syringe" },
    { id: "weight", href: "#/weight", label: "Weight", icon: "scale" },
    { id: "measure", href: "#/measure", label: "Measure", icon: "ruler" },
    { id: "settings", href: "#/settings", label: "Settings", icon: "gear" }
  ];
  function renderTabs(active) {
    var nav = document.getElementById("tabs");
    if (!active) { nav.hidden = true; document.body.classList.remove("has-tabs"); return; }
    nav.hidden = false;
    document.body.classList.add("has-tabs");
    nav.innerHTML = TABS.map(function (t) {
      return '<a href="' + t.href + '"' + (t.id === active ? ' aria-current="page"' : "") + ">" + I[t.icon] + "<span>" + t.label + "</span></a>";
    }).join("");
  }

  // ---------- Line chart (single series, tap/hover crosshair) ----------
  var redraw = null;
  window.addEventListener("resize", function () { if (redraw) redraw(); });
  function niceStep(range) {
    var raw = range / 4, mag = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / mag;
    return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * mag;
  }
  function drawChart(el, pts, unit, dec, label) {
    redraw = function () { drawChart(el, pts, unit, dec, label); };
    if (pts.length < 2) {
      el.innerHTML = '<p class="hint chart-empty">' + (pts.length ? "Add another entry to see a trend." : "No data yet.") + "</p>";
      return;
    }
    var W = el.clientWidth || 320, H = 190, L = 40, R = 14, T = 14, B = 26;
    var t0 = parseISO(pts[0].date).getTime(), t1 = parseISO(pts[pts.length - 1].date).getTime();
    var vs = pts.map(function (p) { return p.v; });
    var lo = Math.min.apply(null, vs), hi = Math.max.apply(null, vs);
    if (hi - lo < 1e-9) { lo -= 1; hi += 1; }
    var step = niceStep(hi - lo);
    var y0 = Math.floor(lo / step) * step, y1 = Math.ceil(hi / step) * step;
    function X(t) { return L + (t1 === t0 ? (W - L - R) / 2 : (t - t0) / (t1 - t0) * (W - L - R)); }
    function Y(v) { return T + (1 - (v - y0) / (y1 - y0)) * (H - T - B); }
    var xy = pts.map(function (p) { return [X(parseISO(p.date).getTime()), Y(p.v)]; });
    var stepDec = step < 1 ? (step < 0.5 ? 2 : 1) : 0;
    var svg = '<svg width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(label) + ' over time">';
    for (var g = y0; g <= y1 + step / 2; g += step) {
      var gy = Y(g);
      svg += '<line class="grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + gy + '" y2="' + gy + '"/>' +
        '<text class="ax" x="' + (L - 6) + '" y="' + (gy + 4) + '" text-anchor="end">' + num(g, stepDec) + "</text>";
    }
    var mid = Math.round((pts.length - 1) / 2);
    [[0, "start"], [mid, "middle"], [pts.length - 1, "end"]].forEach(function (a, i) {
      if (i === 1 && (pts.length < 3 || Math.abs(xy[mid][0] - xy[0][0]) < 60 || Math.abs(xy[pts.length - 1][0] - xy[mid][0]) < 60)) return;
      svg += '<text class="ax" x="' + xy[a[0]][0] + '" y="' + (H - 6) + '" text-anchor="' + a[1] + '">' + esc(shortDate(pts[a[0]].date)) + "</text>";
    });
    svg += '<path class="line" d="M' + xy.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join("L") + '"/>';
    if (pts.length <= 40) xy.forEach(function (p) { svg += '<circle class="pt" cx="' + p[0] + '" cy="' + p[1] + '" r="3.5"/>'; });
    var last = xy[xy.length - 1];
    svg += '<circle class="pt last" cx="' + last[0] + '" cy="' + last[1] + '" r="5"/>';
    svg += '<g class="hover" visibility="hidden"><line class="cross" y1="' + T + '" y2="' + (H - B) + '"/><circle class="pt last" r="5"/></g>';
    svg += '<rect class="hit" x="0" y="0" width="' + W + '" height="' + H + '"/></svg>';
    el.innerHTML = svg + '<div class="tip" hidden></div>';

    var hover = el.querySelector(".hover"), tip = el.querySelector(".tip");
    function show(evt) {
      var r = el.getBoundingClientRect(), mx = evt.clientX - r.left, best = 0;
      xy.forEach(function (p, i) { if (Math.abs(p[0] - mx) < Math.abs(xy[best][0] - mx)) best = i; });
      var p = xy[best];
      hover.setAttribute("visibility", "visible");
      hover.querySelector("line").setAttribute("x1", p[0]);
      hover.querySelector("line").setAttribute("x2", p[0]);
      hover.querySelector("circle").setAttribute("cx", p[0]);
      hover.querySelector("circle").setAttribute("cy", p[1]);
      tip.innerHTML = "<b>" + esc(num(pts[best].v, dec)) + " " + esc(unit) + "</b><span>" + esc(fmtDate(pts[best].date)) + "</span>";
      tip.hidden = false;
      var tw = tip.offsetWidth;
      tip.style.left = Math.max(0, Math.min(W - tw, p[0] - tw / 2)) + "px";
      tip.style.top = Math.max(0, p[1] - 52) + "px";
    }
    var hit = el.querySelector(".hit");
    hit.addEventListener("pointermove", show);
    hit.addEventListener("pointerdown", show);
    hit.addEventListener("pointerleave", function (e) {
      if (e.pointerType === "mouse") { hover.setAttribute("visibility", "hidden"); tip.hidden = true; }
    });
  }

  // ---------- Weight ----------
  function renderWeight() {
    var ws = byDate(state.weights, false);
    var html = topbar("Weight", "", '<a class="iconbtn" href="#/weight/new" aria-label="Add weigh-in">' + I.plus + "</a>");
    if (!ws.length) {
      app.innerHTML = html + '<div class="empty"><div class="tile">' + I.scale + "</div><p>No weigh-ins yet.</p>" +
        '<a class="btn linkbtn" href="#/weight/new">Add your first weigh-in</a></div>';
      return;
    }
    var first = ws[0], last = ws[ws.length - 1], b = bmi(last.lb);
    html += '<div class="stats">' +
      stat("Current", num(last.lb, 1), "lb", shortDate(last.date)) +
      (b ? stat("BMI", num(b, 1), "", bmiClass(b)) : stat("BMI", "—", "", '<a href="#/settings">Set height</a>', true)) +
      stat("Change", ws.length > 1 ? (last.lb - first.lb < 0 ? "−" : "+") + num(Math.abs(last.lb - first.lb), 1) : "—", ws.length > 1 ? "lb" : "", ws.length > 1 ? "since " + shortDate(first.date) : "") +
      "</div>";
    html += '<div class="panel chart-panel"><h2>Weight (lb)</h2><div class="chart" id="chart"></div></div>';
    var desc = ws.slice().reverse();
    html += monthGroups(desc, function (w, i) {
      var prev = desc[i + 1], bb = bmi(w.lb);
      return '<a class="card slim" href="#/weight/' + encodeURIComponent(w.id) + '"><div class="body">' +
        '<div class="row1"><div class="title">' + esc(num(w.lb, 1)) + ' lb</div><div class="date">' + esc(fmtDate(w.date)) + "</div></div>" +
        '<div class="meta">' + (bb ? "<span>BMI " + esc(num(bb, 1)) + "</span>" : "") +
        (prev ? "<span>" + esc(delta(w.lb - prev.lb, 1, "lb")) + "</span>" : "<span>first entry</span>") + "</div></div></a>";
    });
    app.innerHTML = html;
    drawChart(document.getElementById("chart"), ws.map(function (w) { return { date: w.date, v: w.lb }; }), "lb", 1, "Weight");
  }
  function stat(label, value, unit, sub, subHtml) {
    return '<div class="stat"><div class="stat-label">' + esc(label) + '</div><div class="stat-value">' + esc(value) +
      (unit ? '<span class="stat-unit"> ' + esc(unit) + "</span>" : "") + '</div><div class="stat-sub">' + (subHtml ? sub : esc(sub)) + "</div></div>";
  }

  function renderWeightForm(id) {
    var existing = id ? state.weights.filter(function (w) { return w.id === id; })[0] : null;
    if (id && !existing) { go("#/weight"); return; }
    var lastW = byDate(state.weights, true)[0];
    var html = topbar(existing ? "Edit Weigh-in" : "Add Weigh-in", '<a class="iconbtn" href="#/weight" aria-label="Back">' + I.back + "</a>", "");
    html += '<form id="wform" autocomplete="off"><div class="panel">' +
      '<div class="field"><label for="w-date">Date</label><input id="w-date" type="date" required value="' + esc(existing ? existing.date : todayISO()) + '"></div>' +
      '<div class="field"><label for="w-lb">Weight</label><div class="inline"><input id="w-lb" type="number" inputmode="decimal" step="any" min="0" required' +
      (lastW ? ' placeholder="' + esc(num(lastW.lb, 1)) + '"' : "") + ' value="' + esc(existing ? existing.lb : "") + '"><span class="unit">lb</span></div>' +
      '<p class="hint" id="bmi-preview"></p></div></div>' +
      '<button class="btn" type="submit">' + (existing ? "Save changes" : "Save weigh-in") + "</button>" +
      (existing ? '<button class="btn danger" type="button" id="del">Delete this weigh-in</button>' : "") + "</form>";
    app.innerHTML = html;
    var lbIn = document.getElementById("w-lb"), prev = document.getElementById("bmi-preview");
    function upd() {
      var v = parseFloat(lbIn.value), b = v > 0 ? bmi(v) : null;
      prev.textContent = b ? "BMI " + num(b, 1) + " · " + bmiClass(b) : state.settings.heightIn ? "" : "Set your height in Settings to see BMI.";
    }
    lbIn.addEventListener("input", upd); upd();
    if (!existing) lbIn.focus();
    document.getElementById("wform").addEventListener("submit", function (e) {
      e.preventDefault();
      var date = document.getElementById("w-date").value, lb = parseFloat(lbIn.value);
      if (!date) { toast("Pick a date"); return; }
      if (!(lb > 0)) { toast("Enter your weight"); return; }
      if (existing) { existing.date = date; existing.lb = lb; }
      else state.weights.push({ id: uid(), date: date, lb: lb, created: Date.now() });
      save(); toast(existing ? "Weigh-in updated" : "Weigh-in saved"); go("#/weight");
    });
    var del = document.getElementById("del");
    if (del) del.addEventListener("click", function () {
      if (!confirm("Delete this weigh-in?")) return;
      state.weights = state.weights.filter(function (w) { return w.id !== existing.id; });
      save(); toast("Weigh-in deleted"); go("#/weight");
    });
  }

  // ---------- Measurements ----------
  var MKEY = "pintracker.metric";
  function getMetric() { try { return localStorage.getItem(MKEY) || "waist"; } catch (e) { return "waist"; } }
  function setMetric(k) { try { localStorage.setItem(MKEY, k); } catch (e) { /* ignore */ } }
  function mLabel(k) { return MEASURES.filter(function (m) { return m.key === k; })[0].label; }

  function renderMeasure() {
    var ms = byDate(state.measures, false);
    var html = topbar("Measurements", "", '<a class="iconbtn" href="#/measure/new" aria-label="Add measurements">' + I.plus + "</a>");
    if (!ms.length) {
      app.innerHTML = html + '<div class="empty"><div class="tile">' + I.ruler + "</div><p>No measurements yet.</p>" +
        '<a class="btn linkbtn" href="#/measure/new">Add measurements</a></div>';
      return;
    }
    var present = MEASURES.filter(function (m) { return ms.some(function (e) { return e.values[m.key] != null; }); });
    var key = getMetric();
    if (!present.some(function (m) { return m.key === key; })) key = present[0].key;
    var series = ms.filter(function (e) { return e.values[key] != null; }).map(function (e) { return { date: e.date, v: e.values[key] }; });
    var first = series[0], last = series[series.length - 1];

    html += '<div class="chips metric-chips" role="group" aria-label="Measurement to chart">' + present.map(function (m) {
      return '<button type="button" class="chip" data-k="' + m.key + '" aria-pressed="' + (m.key === key) + '">' + esc(m.label) + "</button>";
    }).join("") + "</div>";
    html += '<div class="stats">' +
      stat("Latest " + mLabel(key), num(last.v, 2), "in", shortDate(last.date)) +
      stat("Change", series.length > 1 ? (last.v - first.v < 0 ? "−" : "+") + num(Math.abs(last.v - first.v), 2) : "—", series.length > 1 ? "in" : "", series.length > 1 ? "since " + shortDate(first.date) : "") +
      "</div>";
    html += '<div class="panel chart-panel"><h2>' + esc(mLabel(key)) + ' (in)</h2><div class="chart" id="chart"></div></div>';
    var desc = ms.slice().reverse();
    html += monthGroups(desc, function (e) {
      return '<a class="card slim" href="#/measure/' + encodeURIComponent(e.id) + '"><div class="body">' +
        '<div class="row1"><div class="title">' + esc(fmtDate(e.date)) + '</div><div class="date">' + plural(Object.keys(e.values).length, "site") + "</div></div>" +
        '<div class="mgrid">' + MEASURES.filter(function (m) { return e.values[m.key] != null; }).map(function (m) {
          return '<div class="' + (m.key === key ? "sel" : "") + '"><span>' + esc(m.label) + "</span>" + esc(num(e.values[m.key], 2)) + "</div>";
        }).join("") + "</div></div></a>";
    });
    app.innerHTML = html;
    app.querySelector(".metric-chips").addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-k]");
      if (!b) return;
      setMetric(b.getAttribute("data-k"));
      var y = window.scrollY; renderMeasure(); window.scrollTo(0, y);
    });
    drawChart(document.getElementById("chart"), series, "in", 2, mLabel(key));
  }

  function renderMeasureForm(id) {
    var existing = id ? state.measures.filter(function (m) { return m.id === id; })[0] : null;
    if (id && !existing) { go("#/measure"); return; }
    var lastVals = {};
    byDate(state.measures, false).forEach(function (e) { Object.keys(e.values).forEach(function (k) { lastVals[k] = e.values[k]; }); });
    var html = topbar(existing ? "Edit Measurements" : "Add Measurements", '<a class="iconbtn" href="#/measure" aria-label="Back">' + I.back + "</a>", "");
    html += '<form id="mform" autocomplete="off"><div class="panel">' +
      '<div class="field"><label for="m-date">Date</label><input id="m-date" type="date" required value="' + esc(existing ? existing.date : todayISO()) + '"></div>' +
      '<div class="field"><span class="label">Inches — fill in any you measured. Placeholders show your last value.</span><div class="mform">' +
      MEASURES.map(function (m) {
        var v = existing && existing.values[m.key] != null ? existing.values[m.key] : "";
        return '<label>' + esc(m.label) + '<input data-k="' + m.key + '" type="number" inputmode="decimal" step="any" min="0"' +
          (lastVals[m.key] != null ? ' placeholder="' + esc(num(lastVals[m.key], 2)) + '"' : "") + ' value="' + esc(v) + '"></label>';
      }).join("") + "</div></div></div>" +
      '<button class="btn" type="submit">' + (existing ? "Save changes" : "Save measurements") + "</button>" +
      (existing ? '<button class="btn danger" type="button" id="del">Delete these measurements</button>' : "") + "</form>";
    app.innerHTML = html;
    document.getElementById("mform").addEventListener("submit", function (e) {
      e.preventDefault();
      var date = document.getElementById("m-date").value, vals = {};
      Array.prototype.forEach.call(app.querySelectorAll(".mform input"), function (inp) {
        var v = parseFloat(inp.value);
        if (v > 0) vals[inp.getAttribute("data-k")] = v;
      });
      if (!date) { toast("Pick a date"); return; }
      if (!Object.keys(vals).length) { toast("Enter at least one measurement"); return; }
      if (existing) { existing.date = date; existing.values = vals; }
      else state.measures.push({ id: uid(), date: date, values: vals, created: Date.now() });
      save(); toast(existing ? "Measurements updated" : "Measurements saved"); go("#/measure");
    });
    var del = document.getElementById("del");
    if (del) del.addEventListener("click", function () {
      if (!confirm("Delete these measurements?")) return;
      state.measures = state.measures.filter(function (m) { return m.id !== existing.id; });
      save(); toast("Measurements deleted"); go("#/measure");
    });
  }

  // ---------- Home dashboard ----------
  function sparkline(vals) {
    if (vals.length < 2) return "";
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals), span = hi - lo || 1;
    var pts = vals.map(function (v, i) {
      return (i / (vals.length - 1) * 100).toFixed(2) + "," + (4 + (1 - (v - lo) / span) * 40).toFixed(2);
    }).join(" ");
    return '<svg class="spark" viewBox="0 0 100 48" preserveAspectRatio="none" aria-hidden="true">' +
      '<polyline points="' + pts + '" vector-effect="non-scaling-stroke"/></svg>';
  }
  function signed(n, d) { return (n < 0 ? "−" : n > 0 ? "+" : "") + num(Math.abs(n), d); }
  function dashHead(title, icon, listHref, addHref, addLabel) {
    return '<div class="dash-head"><a href="' + listHref + '">' + I[icon] + "<span>" + esc(title) + "</span>" + I.chevron + "</a>" +
      '<a class="dash-add" href="' + addHref + '" aria-label="' + esc(addLabel) + '">' + I.plus + "</a></div>";
  }
  function mini(label, value, sub) {
    return '<div class="mini"><div class="mini-label">' + esc(label) + '</div><div class="mini-value">' + esc(value) + "</div>" +
      (sub ? '<div class="mini-sub">' + esc(sub) + "</div>" : "") + "</div>";
  }

  function renderDashboard() {
    var html = topbar("Overview", "", "");
    html += '<p class="dash-date">' + esc(new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })) + "</p>";

    // Shots
    var last = lastLog();
    html += '<section class="dash">' + dashHead("Shots", "syringe", "#/shots", "#/new", "Log a shot");
    if (last) {
      var nums = shotNumbers();
      html += renderBanner() +
        '<a class="dash-body" href="#/log/' + encodeURIComponent(last.id) + '"><div class="dash-k">Last shot</div>' +
        '<div class="dash-title">' + esc(ordinal(nums[last.id]) + " " + last.med) + "</div>" +
        '<div class="dash-sub">' + esc(fmtMg(last.mg) + (last.site ? " · " + last.site : "") + " · " + fmtDate(last.date)) + "</div></a>" +
        '<div class="minis">' + mini("Total shots", String(state.logs.length)) +
        mini("Days since", String(Math.max(0, daysBetween(last.date, todayISO())))) +
        mini("Current dose", fmtMg(last.mg)) + "</div>";
    } else {
      html += '<p class="dash-empty">No shots yet. <a href="#/new">Log your first shot</a></p>';
    }
    html += "</section>";

    // Weight
    var ws = byDate(state.weights, false);
    html += '<section class="dash">' + dashHead("Weight", "scale", "#/weight", "#/weight/new", "Add weigh-in");
    if (ws.length) {
      var lw = ws[ws.length - 1], fw = ws[0], pw = ws[ws.length - 2], b = bmi(lw.lb);
      html += '<a class="dash-body dash-split" href="#/weight"><div>' +
        '<div class="dash-big">' + esc(num(lw.lb, 1)) + '<span class="stat-unit"> lb</span></div>' +
        '<div class="dash-sub">' + esc(fmtDate(lw.date)) + (pw ? " · " + esc(delta(lw.lb - pw.lb, 1, "lb")) + " vs previous" : "") + "</div></div>" +
        sparkline(ws.slice(-20).map(function (w) { return w.lb; })) + "</a>" +
        '<div class="minis">' +
        mini("BMI", b ? num(b, 1) : "—", b ? bmiClass(b) : "set height") +
        mini("Change", ws.length > 1 ? signed(lw.lb - fw.lb, 1) + " lb" : "—", ws.length > 1 ? "since " + shortDate(fw.date) : "") +
        mini("Weigh-ins", String(ws.length)) + "</div>";
    } else {
      html += '<p class="dash-empty">No weigh-ins yet. <a href="#/weight/new">Add one</a></p>';
    }
    html += "</section>";

    // Measurements
    var ms = byDate(state.measures, false);
    html += '<section class="dash">' + dashHead("Measurements", "ruler", "#/measure", "#/measure/new", "Add measurements");
    if (ms.length) {
      var lm = ms[ms.length - 1];
      var order = ["waist", "hip", "chest", "neck", "lThigh", "rThigh", "shoulder", "lArm", "rArm", "lCalf", "rCalf", "head"];
      var shown = order.filter(function (k) { return ms.some(function (e) { return e.values[k] != null; }); }).slice(0, 3);
      html += '<div class="dash-k dash-pad">Last measured ' + esc(shortDate(lm.date)) + " · change since first</div><div class=\"minis\">" +
        shown.map(function (k) {
          var s = ms.filter(function (e) { return e.values[k] != null; });
          var a = s[0].values[k], z = s[s.length - 1].values[k];
          return '<a class="mini" href="#/measure" data-k="' + k + '"><div class="mini-label">' + esc(mLabel(k)) + '</div><div class="mini-value">' +
            esc(num(z, 2)) + '<span class="stat-unit"> in</span></div><div class="mini-sub">' +
            esc(s.length > 1 ? signed(z - a, 2) + " in" : "first entry") + "</div></a>";
        }).join("") + "</div>";
    } else {
      html += '<p class="dash-empty">No measurements yet. <a href="#/measure/new">Add some</a></p>';
    }
    html += "</section>";

    app.innerHTML = html;
    // Tapping a measurement tile opens that site's chart.
    Array.prototype.forEach.call(app.querySelectorAll("a.mini[data-k]"), function (a) {
      a.addEventListener("click", function () { setMetric(a.getAttribute("data-k")); });
    });
  }

  // ---------- Router ----------
  function route() {
    var h = location.hash.replace(/^#/, "") || "/";
    window.scrollTo(0, 0);
    var tab = "home", form = false;
    if (h === "/new") { renderForm(null); form = true; }
    else if (h.indexOf("/log/") === 0) { renderForm(decodeURIComponent(h.slice(5))); form = true; }
    else if (h === "/settings") { renderSettings(); tab = "settings"; }
    else if (h === "/weight") { renderWeight(); tab = "weight"; }
    else if (h.indexOf("/weight/") === 0) { renderWeightForm(h.slice(8) === "new" ? null : decodeURIComponent(h.slice(8))); form = true; }
    else if (h === "/measure") { renderMeasure(); tab = "measure"; }
    else if (h.indexOf("/measure/") === 0) { renderMeasureForm(h.slice(9) === "new" ? null : decodeURIComponent(h.slice(9))); form = true; }
    else if (h === "/shots") { renderHistory(); tab = "shots"; }
    else renderDashboard();
    renderTabs(form ? null : tab);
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
