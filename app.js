/* PinTracker — a small offline dose log. All data lives in this browser's localStorage. */
(function () {
  "use strict";

  var STORAGE_KEY = "pintracker.v1";
  var DEFAULT_EFFECTS = ["Nausea", "Constipation", "Diarrhea", "Fatigue", "Heartburn / reflux", "Headache", "Injection-site reaction"];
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
    vial: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2h8"/><path d="M9 2v17.5A2.5 2.5 0 0 0 11.5 22h1a2.5 2.5 0 0 0 2.5-2.5V2"/><path d="M9 12h6"/></svg>',
    alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>',
    doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>',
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
      vials: [],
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
        heightIn: null,
        goalLb: null,
        startLb: null,
        startDate: "",
        effectOptions: DEFAULT_EFFECTS.slice(),
        reportNotes: ""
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
      return { id: m.id || uid(), name: String(m.name), mg: Number(m.mg) || 0, offset: Math.max(0, parseInt(m.offset, 10) || 0),
        compoundedWith: String(m.compoundedWith || "") };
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
          effects: Array.isArray(l.effects) ? l.effects.map(String).filter(Boolean) : [],
          appetite: l.appetite >= 1 && l.appetite <= 5 ? Math.round(l.appetite) : null,
          vialId: l.vialId ? String(l.vialId) : "",
          lot: String(l.lot || ""),
          compoundedWith: String(l.compoundedWith || ""),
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
      vials: Array.isArray(s.vials) ? s.vials.filter(function (v) { return v && v.med; }).map(function (v) {
        return {
          id: v.id || uid(), med: String(v.med),
          strength: Number(v.strength) > 0 ? Number(v.strength) : null,
          sizeMl: Number(v.sizeMl) > 0 ? Number(v.sizeMl) : null,
          compoundedWith: String(v.compoundedWith || ""), lot: String(v.lot || ""), pharmacy: String(v.pharmacy || ""),
          opened: v.opened ? String(v.opened).slice(0, 10) : "", bud: v.bud ? String(v.bud).slice(0, 10) : "",
          active: !!v.active, created: v.created || Date.now()
        };
      }) : [],
      settings: {
        meds: meds,
        defaultMedId: st.defaultMedId,
        sites: Array.isArray(st.sites) ? st.sites.map(String).filter(Boolean) : d.settings.sites,
        intervalDays: Math.max(1, parseInt(st.intervalDays, 10) || 7),
        heightIn: Number(st.heightIn) > 0 ? Number(st.heightIn) : null,
        goalLb: Number(st.goalLb) > 0 ? Number(st.goalLb) : null,
        startLb: Number(st.startLb) > 0 ? Number(st.startLb) : null,
        startDate: st.startDate ? String(st.startDate).slice(0, 10) : "",
        effectOptions: Array.isArray(st.effectOptions) ? st.effectOptions.map(String).filter(Boolean) : DEFAULT_EFFECTS.slice(),
        reportNotes: String(st.reportNotes || "")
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
        (lotLine(l) ? '<div class="note">' + esc(lotLine(l)) + "</div>" : "") +
        (l.effects.length || l.appetite ? '<div class="note">' + esc(l.effects.join(", ") +
          (l.appetite ? (l.effects.length ? " · " : "") + "Appetite " + l.appetite + "/5" : "")) + "</div>" : "") +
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

  // ---------- Lot / compounded-with defaults ----------
  var COMPOUND_SUGGESTIONS = ["Glycine", "B12 (cyanocobalamin)", "Niacinamide (B3)", "Pyridoxine (B6)", "L-carnitine"];
  function compoundOptions() {
    var all = COMPOUND_SUGGESTIONS.slice();
    function add(v) { if (v && all.indexOf(v) === -1) all.push(v); }
    state.settings.meds.forEach(function (m) { add(m.compoundedWith); });
    state.logs.forEach(function (l) { add(l.compoundedWith); });
    state.vials.forEach(function (v) { add(v.compoundedWith); });
    return all;
  }
  function datalist(id) {
    return '<datalist id="' + id + '">' + compoundOptions().map(function (o) { return '<option value="' + esc(o) + '">'; }).join("") + "</datalist>";
  }
  // Compounded-with comes from the medication's default in Settings; lot carries over from the in-use vial or the last shot.
  function shotDefaults(medName) {
    var m = medByName(medName), v = activeVial(medName);
    var prev = sortedLogsDesc().filter(function (l) { return l.med === medName && l.lot; })[0];
    return {
      lot: (v && v.lot) || (prev ? prev.lot : ""),
      compoundedWith: (m && m.compoundedWith) || (v && v.compoundedWith) || ""
    };
  }
  function lotLine(l) {
    return [l.lot ? "Lot " + l.lot : "", l.compoundedWith ? "with " + l.compoundedWith : ""].filter(Boolean).join(" · ");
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
      notes: "",
      effects: [],
      appetite: null,
      vialId: "",
      lot: "",
      compoundedWith: ""
    };
    if (!existing) Object.assign(log, shotDefaults(log.med));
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
      '<span class="unit">mg</span></div><div id="vialinfo"></div></div>';
    html += '<div class="field"><span class="label">Vial</span><div class="mform">' +
      '<label>Lot #<input id="f-lot" autocapitalize="characters" autocomplete="off" placeholder="From the vial label" value="' + esc(log.lot) + '"></label>' +
      '<label>Compounded with<input id="f-cw" list="cw-list" autocomplete="off" placeholder="e.g. Glycine" value="' + esc(log.compoundedWith) + '"></label></div>' +
      datalist("cw-list") +
      '<p class="hint">Lot # carries over from your last shot, so change it when you open a new vial. Set the compounded-with default in Settings.</p></div>';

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

    var effOpts = state.settings.effectOptions.slice();
    log.effects.forEach(function (e) { if (effOpts.indexOf(e) === -1) effOpts.push(e); });
    html += '<div class="field"><span class="label" id="lbl-eff">Side effects (optional — you can come back and add these later in the week)</span>' +
      '<div class="chips" role="group" aria-labelledby="lbl-eff" id="effchips">' +
      effOpts.map(function (e) {
        return '<button type="button" class="chip" data-eff="' + esc(e) + '" aria-pressed="' + (log.effects.indexOf(e) !== -1) + '">' + esc(e) + "</button>";
      }).join("") + '<button type="button" class="chip addchip" id="addeff">+ Other</button></div></div>';
    html += '<div class="field"><span class="label" id="lbl-app">Appetite (optional) — 1 = barely hungry, 5 = normal</span>' +
      '<div class="chips scale5" role="group" aria-labelledby="lbl-app" id="appchips">' +
      [1, 2, 3, 4, 5].map(function (n) {
        return '<button type="button" class="chip" data-app="' + n + '" aria-pressed="' + (log.appetite === n) + '">' + n + "</button>";
      }).join("") + "</div></div>";
    html += '<div class="field"><label for="f-notes">Notes (optional)</label><textarea id="f-notes" placeholder="How you felt, anything to tell your doctor…">' + esc(log.notes) + "</textarea></div>";
    html += "</div>";

    html += '<button class="btn" type="submit">' + (existing ? "Save changes" : "Save shot") + "</button>";
    if (existing) html += '<button class="btn danger" type="button" id="del">Delete this shot</button>';
    html += "</form>";
    app.innerHTML = html;

    var selMed = log.med, selSite = log.site, selEff = log.effects.slice(), selApp = log.appetite;
    var mgInput = document.getElementById("f-mg");
    var vialInfo = document.getElementById("vialinfo");
    function vialFor() {
      if (existing && existing.vialId && existing.med === selMed) return vialById(existing.vialId);
      return activeVial(selMed);
    }
    function updVial() {
      var v = vialFor(), mg = parseFloat(mgInput.value);
      if (!v || !v.strength) { vialInfo.innerHTML = ""; return; }
      var ml = mg > 0 ? mg / v.strength : 0;
      vialInfo.innerHTML = '<div class="vialcalc">' + (mg > 0 ?
        "<b>" + esc(fmtMg(mg)) + " = " + esc(num(ml, 2)) + " mL = " + esc(num(ml * 100, 1).replace(/\.0$/, "")) + " units</b> on a U-100 syringe" :
        "Enter a dose to see syringe units") +
        '<span>Vial ' + esc(v.lot ? "lot " + v.lot : "in use") + " · " + esc(num(v.strength, 2).replace(/\.?0+$/, "")) + " mg/mL" +
        (v.sizeMl ? " · " + esc(num(vialRemaining(v, existing ? existing.id : null), 1)) + " mg left before this shot" : "") + "</span></div>";
    }
    mgInput.addEventListener("input", updVial);
    updVial();

    var effChips = document.getElementById("effchips");
    effChips.addEventListener("click", function (e) {
      var b = e.target.closest("[data-eff]");
      if (b) {
        var name = b.getAttribute("data-eff"), i = selEff.indexOf(name);
        if (i === -1) selEff.push(name); else selEff.splice(i, 1);
        b.setAttribute("aria-pressed", i === -1);
        return;
      }
      if (e.target.closest("#addeff")) {
        var nn = (prompt("Name the side effect (it'll be added to your list):") || "").trim();
        if (!nn) return;
        if (state.settings.effectOptions.indexOf(nn) === -1) { state.settings.effectOptions.push(nn); save(); }
        if (selEff.indexOf(nn) === -1) selEff.push(nn);
        if (!effChips.querySelector('[data-eff="' + CSS.escape(nn) + '"]')) {
          var nb = document.createElement("button");
          nb.type = "button"; nb.className = "chip"; nb.setAttribute("data-eff", nn); nb.textContent = nn;
          effChips.insertBefore(nb, document.getElementById("addeff"));
        }
        effChips.querySelector('[data-eff="' + CSS.escape(nn) + '"]').setAttribute("aria-pressed", "true");
      }
    });
    var appChips = document.getElementById("appchips");
    appChips.addEventListener("click", function (e) {
      var b = e.target.closest("[data-app]");
      if (!b) return;
      var n = +b.getAttribute("data-app");
      selApp = selApp === n ? null : n;
      Array.prototype.forEach.call(appChips.children, function (c) { c.setAttribute("aria-pressed", +c.getAttribute("data-app") === selApp); });
    });

    var medChips = document.getElementById("medchips");
    if (medChips) medChips.addEventListener("click", function (e) {
      var b = e.target.closest("[data-med]");
      if (!b) return;
      selMed = b.getAttribute("data-med");
      Array.prototype.forEach.call(medChips.children, function (c) { c.setAttribute("aria-pressed", c === b); });
      var m = medByName(selMed);
      if (m) mgInput.value = m.mg;
      var d = shotDefaults(selMed);
      document.getElementById("f-lot").value = d.lot;
      document.getElementById("f-cw").value = d.compoundedWith;
      updVial();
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
        notes: document.getElementById("f-notes").value.trim(),
        effects: selEff,
        appetite: selApp,
        lot: document.getElementById("f-lot").value.trim(),
        compoundedWith: document.getElementById("f-cw").value.trim()
      };
      var v = vialFor();
      rec.vialId = v ? v.id : "";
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
    html += '<p class="hint" style="margin-top:12px">Star the default. Picking a medication fills in its dose. "Prior shots" counts shots taken before you started using this app, so numbering continues. "Compounded with" pre-fills new shots.</p>';
    s.meds.forEach(function (m) {
      var isDef = m.id === s.defaultMedId;
      html += '<div class="medrow" data-id="' + esc(m.id) + '"><div class="rowitem">' +
        '<button type="button" class="small star" data-act="default" aria-pressed="' + isDef + '" aria-label="Make default">' + (isDef ? I.star : I.starOff) + "</button>" +
        '<input class="grow" data-f="name" aria-label="Medication name" value="' + esc(m.name) + '">' +
        '<button type="button" class="small del" data-act="del" aria-label="Remove medication">' + I.trash + "</button></div>" +
        '<div class="medsub"><label>Dose (mg)<input data-f="mg" type="number" inputmode="decimal" step="any" min="0" value="' + esc(m.mg) + '"></label>' +
        '<label>Prior shots<input data-f="offset" type="number" inputmode="numeric" step="1" min="0" value="' + esc(m.offset) + '"></label></div>' +
        '<div class="medsub"><label>Compounded with<input data-f="cw" list="cw-list-s" autocomplete="off" placeholder="None — e.g. Glycine" value="' + esc(m.compoundedWith) + '"></label></div></div>';
    });
    html += datalist("cw-list-s");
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
      '<input id="hin" type="number" inputmode="decimal" min="0" max="11.9" step="any" aria-label="Height inches" placeholder="10" value="' + esc(inch) + '"><span class="unit">in</span></div>' +
      '<p class="hint" id="hstatus" role="status"></p></div>' +
      '<div class="field"><span class="label">Starting weight — from before you began, so totals count from the very beginning</span><div class="inline">' +
      '<input id="startlb" type="number" inputmode="decimal" min="0" step="any" placeholder="Optional" aria-label="Starting weight in lb" value="' + esc(s.startLb || "") + '"><span class="unit">lb</span>' +
      '<input id="startdate" type="date" aria-label="Date of starting weight" value="' + esc(s.startDate) + '"></div>' +
      '<p class="hint">Leave blank to count from your first weigh-in. The date is optional; with it, the start shows on your weight chart.</p></div>' +
      '<div class="field"><label for="goal">Goal weight</label><div class="inline"><input id="goal" type="number" inputmode="decimal" min="0" step="any" placeholder="Optional" value="' + esc(s.goalLb || "") + '"><span class="unit">lb</span></div></div></div>';

    html += '<div class="section-title">Side effects</div><div class="panel" id="effects">' +
      '<p class="hint" style="margin-top:12px">These show as quick-tap chips on the shot form. Renaming one updates past shots.</p>' +
      s.effectOptions.map(function (e, i) {
        return '<div class="rowitem" data-i="' + i + '"><input class="grow" aria-label="Side effect name" value="' + esc(e) + '">' +
          '<button type="button" class="small del" data-act="del" aria-label="Remove side effect">' + I.trash + "</button></div>";
      }).join("") +
      '<form class="addrow" id="addeffect"><input id="neweffect" placeholder="Add side effect" aria-label="New side effect"><button class="btn" type="submit">Add</button></form></div>';

    var av = state.vials.filter(function (v) { return v.active; });
    html += '<div class="section-title">Vials &amp; reports</div><div class="panel">' +
      '<a class="navrow" href="#/vials">' + I.vial + '<span class="grow"><b>Vials</b><small>' +
      esc(av.length ? av.map(function (v) { return v.med + (v.lot ? " · lot " + v.lot : ""); }).join("; ") : "Track compounded vials, lot numbers and syringe units") +
      "</small></span>" + I.chevron + "</a>" +
      '<a class="navrow" href="#/report">' + I.doc + '<span class="grow"><b>Doctor report</b><small>Printable summary for appointments</small></span>' + I.chevron + "</a></div>";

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
      } else if (f === "cw") {
        m.compoundedWith = e.target.value.trim();
        e.target.value = m.compoundedWith;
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
      var m = { id: uid(), name: name, mg: 0, offset: 0, compoundedWith: "" };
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
    function heightStatus() {
      var el = document.getElementById("hstatus");
      if (!s.heightIn) { el.textContent = "Not set — BMI needs your height."; el.className = "hint"; return; }
      var ft = Math.floor(s.heightIn / 12), inch = Math.round((s.heightIn - ft * 12) * 10) / 10;
      var lw = byDate(state.weights, true)[0], b = lw ? bmi(lw.lb) : null;
      el.textContent = "✓ Saved: " + ft + " ft " + inch + " in" + (b ? " · BMI " + num(b, 1) + " at your latest weight" : "");
      el.className = "hint ok";
    }
    function saveHeight() {
      var fRaw = document.getElementById("hft").value, iRaw = document.getElementById("hin").value;
      if (fRaw === "" && iRaw === "") { s.heightIn = null; save(); heightStatus(); return; }
      var f = parseFloat(fRaw) || 0, i = parseFloat(iRaw) || 0;
      // Accept total inches typed into either box (e.g. 69), or a whole height in feet like 5.75.
      var total = f > 9 && !i ? f : f * 12 + i;
      if (total > 36 && total < 96) {
        s.heightIn = total; save(); heightStatus();
      } else {
        var el = document.getElementById("hstatus");
        el.textContent = "That doesn't look like a height. Enter feet in the first box and inches in the second (e.g. 5 and 9).";
        el.className = "hint warntext";
      }
    }
    heightStatus();
    document.getElementById("startlb").addEventListener("change", function (e) {
      var v = parseFloat(e.target.value);
      s.startLb = v > 0 ? v : null;
      e.target.value = s.startLb || "";
      save();
    });
    document.getElementById("startdate").addEventListener("change", function (e) {
      s.startDate = e.target.value || "";
      save();
    });
    document.getElementById("goal").addEventListener("change", function (e) {
      var v = parseFloat(e.target.value);
      s.goalLb = v > 0 ? v : null;
      e.target.value = s.goalLb || "";
      save();
    });

    // Side effects list
    var effects = document.getElementById("effects");
    effects.addEventListener("change", function (e) {
      var row = e.target.closest("[data-i]");
      if (!row) return;
      var i = +row.getAttribute("data-i"), old = s.effectOptions[i], nn = e.target.value.trim();
      if (!nn) { e.target.value = old; return; }
      if (nn !== old && s.effectOptions.indexOf(nn) !== -1) { toast("That side effect already exists"); e.target.value = old; return; }
      s.effectOptions[i] = nn;
      state.logs.forEach(function (l) { l.effects = l.effects.map(function (x) { return x === old ? nn : x; }); });
      save();
    });
    effects.addEventListener("click", function (e) {
      var b = e.target.closest("[data-act=del]"), row = e.target.closest("[data-i]");
      if (!b || !row) return;
      s.effectOptions.splice(+row.getAttribute("data-i"), 1);
      save(); renderSettings();
    });
    document.getElementById("addeffect").addEventListener("submit", function (e) {
      e.preventDefault();
      var nn = document.getElementById("neweffect").value.trim();
      if (!nn) return;
      if (s.effectOptions.indexOf(nn) !== -1) { toast("That side effect already exists"); return; }
      s.effectOptions.push(nn); save(); renderSettings();
    });

    ["hft", "hin"].forEach(function (id) {
      document.getElementById(id).addEventListener("input", saveHeight);
      document.getElementById(id).addEventListener("change", saveHeight);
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
          if (!data || !(Array.isArray(data.logs) || Array.isArray(data.weights) || Array.isArray(data.measures) || Array.isArray(data.vials))) throw new Error("bad");
          var incoming = normalize(data);
          var empty = !state.logs.length && !state.weights.length && !state.measures.length;
          var msg;
          if (empty && Array.isArray(data.logs) && data.settings) {
            msg = "Import " + describe(incoming.logs.length, incoming.weights.length, incoming.measures.length) + " and settings from this backup?";
            if (!confirm(msg)) return;
            var keep = state.settings;
            ["heightIn", "goalLb", "startLb", "startDate"].forEach(function (k) {
              if (keep[k] && !incoming.settings[k]) incoming.settings[k] = keep[k];
            });
            state = incoming;
          } else {
            var newLogs = notIn(incoming.logs, state.logs, function (l) { return l.date + "|" + l.med; });
            var newW = notIn(incoming.weights, state.weights, function (w) { return w.date; });
            var newM = notIn(incoming.measures, state.measures, function (m) { return m.date; });
            var newV = notIn(incoming.vials, state.vials, function (v) { return v.id; });
            var skipped = incoming.logs.length + incoming.weights.length + incoming.measures.length - newLogs.length - newW.length - newM.length;
            if (!newLogs.length && !newW.length && !newM.length && !newV.length) { toast("Everything in that file is already here"); return; }
            msg = "Add " + describe(newLogs.length, newW.length, newM.length) + "?" +
              (skipped ? " " + skipped + " already here will be skipped." : "") + " Your settings stay as they are.";
            if (!confirm(msg)) return;
            state.logs = state.logs.concat(newLogs);
            state.weights = state.weights.concat(newW);
            state.measures = state.measures.concat(newM);
            state.vials = state.vials.concat(newV);
            if (Array.isArray(data.logs)) incoming.settings.meds.forEach(function (m) {
              if (!medByName(m.name)) state.settings.meds.push({ id: uid(), name: m.name, mg: m.mg, offset: m.offset, compoundedWith: m.compoundedWith });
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


  // ---------- Vials ----------
  function vialById(id) { return state.vials.filter(function (v) { return v.id === id; })[0] || null; }
  function activeVial(med) {
    return state.vials.filter(function (v) { return v.active && v.med === med; })
      .sort(function (a, b) { return (b.created || 0) - (a.created || 0); })[0] || null;
  }
  function vialTotal(v) { return v.strength && v.sizeMl ? v.strength * v.sizeMl : null; }
  function vialRemaining(v, exceptLogId) {
    var used = 0;
    state.logs.forEach(function (l) { if (l.vialId === v.id && l.id !== exceptLogId) used += l.mg; });
    var t = vialTotal(v);
    return t == null ? null : Math.max(0, t - used);
  }
  function vialStatus(v) {
    var rem = vialRemaining(v), m = medByName(v.med), dose = m ? m.mg : 0;
    var doses = rem != null && dose > 0 ? Math.floor(rem / dose + 1e-9) : null;
    var budDays = v.bud ? daysBetween(todayISO(), v.bud) : null;
    var warn = (doses != null && doses <= 2) || (budDays != null && budDays <= 7);
    var parts = [];
    if (rem != null) parts.push(num(rem, 1).replace(/\.0$/, "") + " mg left" + (doses != null ? " (~" + plural(doses, "dose") + ")" : ""));
    if (budDays != null) parts.push(budDays < 0 ? "past use-by date" : budDays === 0 ? "use by today" : "use by " + shortDate(v.bud));
    return { rem: rem, doses: doses, budDays: budDays, warn: warn, text: parts.join(" · ") };
  }

  // ---------- Dose periods (consecutive shots at about the same dose) ----------
  function dosePeriods() {
    var periods = [];
    byDate(state.logs, false).forEach(function (l) {
      var p = periods[periods.length - 1];
      if (p && p.med === l.med && Math.abs(l.mg - p.base) <= 0.6) {
        p.shots++; p.end = l.date; p.min = Math.min(p.min, l.mg); p.max = Math.max(p.max, l.mg);
      } else {
        periods.push({ med: l.med, base: l.mg, min: l.mg, max: l.mg, start: l.date, end: l.date, shots: 1 });
      }
    });
    periods.forEach(function (p, i) {
      p.until = periods[i + 1] ? periods[i + 1].start : todayISO();
      p.label = p.min === p.max ? fmtMg(p.min) : num(p.min, 1).replace(/\.0$/, "") + "–" + fmtMg(p.max);
      var w0 = weightAt(p.start), w1 = weightAt(p.until);
      p.change = w0 != null && w1 != null && w1.date > w0.date ? w1.lb - w0.lb : null;
      p.weeks = Math.max(1, Math.round(daysBetween(p.start, p.until) / 7));
    });
    return periods;
  }
  function medShort(name) {
    var w = name.split(/\s+/).filter(Boolean);
    return w.length > 1 ? w.map(function (x) { return x[0].toUpperCase(); }).join("") : name;
  }
  function doseMarks() {
    var ps = dosePeriods();
    return ps.map(function (p, i) {
      var switched = i > 0 && ps[i - 1].med !== p.med;
      return { date: p.start, major: switched, label: (switched ? medShort(p.med) + " " : "") + num(p.base, 1).replace(/\.0$/, "") };
    });
  }
  // Latest weigh-in on or before a date; if none, the first within a week after it.
  function weightAt(iso) {
    var ws = byDate(state.weights, false), before = null, after = null;
    ws.forEach(function (w) { if (w.date <= iso) before = w; else if (!after) after = w; });
    if (before) return before;
    return after && daysBetween(iso, after.date) <= 7 ? after : null;
  }

  // ---------- Progress helpers ----------
  function weightTrend(days) {
    var ws = byDate(state.weights, false);
    if (ws.length < 2) return null;
    var last = ws[ws.length - 1].date;
    var pts = ws.filter(function (w) { return daysBetween(w.date, last) <= days; });
    if (pts.length < 2 || daysBetween(pts[0].date, last) < 14) pts = ws;
    if (pts.length < 2 || daysBetween(pts[0].date, last) < 14) return null;
    var xs = pts.map(function (w) { return daysBetween(pts[0].date, w.date); }), ys = pts.map(function (w) { return w.lb; });
    var n = xs.length, mx = xs.reduce(function (a, b) { return a + b; }) / n, my = ys.reduce(function (a, b) { return a + b; }) / n;
    var sxy = 0, sxx = 0;
    xs.forEach(function (x, i) { sxy += (x - mx) * (ys[i] - my); sxx += (x - mx) * (x - mx); });
    return sxx ? { perDay: sxy / sxx, from: pts[0].date } : null;
  }
  // Starting weight from Settings if set, otherwise the first weigh-in.
  function startPoint() {
    var st = state.settings, first = byDate(state.weights, false)[0] || null;
    if (st.startLb) return { lb: st.startLb, date: st.startDate || null, baseline: true };
    return first;
  }
  // Weigh-ins for charts, with the starting weight in front when it has an earlier date.
  function weightSeries() {
    var ws = byDate(state.weights, false), pts = ws.map(function (w) { return { date: w.date, v: w.lb }; });
    var sp = startPoint();
    if (sp && sp.baseline && sp.date && (!ws.length || sp.date < ws[0].date)) pts.unshift({ date: sp.date, v: sp.lb });
    return pts;
  }
  function sinceText(sp) {
    if (!sp.date) return "since start";
    var d = parseISO(sp.date);
    return "since " + d.toLocaleDateString("en-US", d.getFullYear() === new Date().getFullYear() ? { month: "short", day: "numeric" } : { month: "short", year: "numeric" });
  }
  function goalInfo() {
    var ws = byDate(state.weights, false), goal = state.settings.goalLb;
    if (!ws.length) return null;
    var first = startPoint(), last = ws[ws.length - 1];
    var info = { start: first, current: last, lost: first.lb - last.lb, pct: (first.lb - last.lb) / first.lb * 100, goal: goal,
      hasChange: !!first.baseline || ws.length > 1 };
    if (goal) {
      info.toGo = last.lb - goal;
      info.progress = first.lb > goal ? Math.max(0, Math.min(1, (first.lb - last.lb) / (first.lb - goal))) : 1;
      var tr = weightTrend(42);
      if (tr && tr.perDay < 0 && info.toGo > 0) {
        info.pace = tr.perDay * 7;
        info.eta = addDays(last.date, Math.round(info.toGo / -tr.perDay));
      }
    }
    return info;
  }
  function whtr() {
    var h = state.settings.heightIn;
    var m = byDate(state.measures, true).filter(function (e) { return e.values.waist != null; })[0];
    return h && m ? { value: m.values.waist / h, date: m.date } : null;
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
  function drawChart(el, pts, unit, dec, label, marks) {
    redraw = function () { drawChart(el, pts, unit, dec, label, marks); };
    if (pts.length < 2) {
      el.innerHTML = '<p class="hint chart-empty">' + (pts.length ? "Add another entry to see a trend." : "No data yet.") + "</p>";
      return;
    }
    var W = el.clientWidth || 320, H = 190, L = 40, R = 14, T = marks && marks.length ? 26 : 14, B = 26;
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
    var inRange = (marks || []).map(function (m) {
      var t = parseISO(m.date).getTime();
      return t >= t0 && t <= t1 ? { x: X(t), label: m.label, major: m.major } : null;
    }).filter(Boolean);
    var placed = [];
    inRange.forEach(function (m) {
      svg += '<line class="mark' + (m.major ? " major" : "") + '" x1="' + m.x + '" x2="' + m.x + '" y1="' + (T - 4) + '" y2="' + (H - B) + '"/>';
    });
    // Medication switches get their label first, then the rest from newest to oldest, skipping any that would overlap.
    inRange.filter(function (m) { return m.major; }).concat(inRange.filter(function (m) { return !m.major; }).reverse()).forEach(function (m) {
      var w = m.label.length * 6 + 6;
      if (placed.some(function (q) { return Math.abs(q.x - m.x) < (q.w + w) / 2; })) return;
      placed.push({ x: m.x, w: w });
      svg += '<text class="marklbl" x="' + Math.max(L + w / 2, Math.min(W - R - w / 2, m.x)) + '" y="' + (T - 8) + '" text-anchor="middle">' + esc(m.label) + "</text>";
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
    var last = ws[ws.length - 1], b = bmi(last.lb), gi = goalInfo();
    html += '<div class="stats">' +
      stat("Current", num(last.lb, 1), "lb", shortDate(last.date)) +
      (b ? stat("BMI", num(b, 1), "", bmiClass(b)) : stat("BMI", "—", "", '<a href="#/settings">Set height</a>', true)) +
      stat("Lost", gi.hasChange ? num(gi.pct, 1) : "—", gi.hasChange ? "%" : "", gi.hasChange ? signed(-gi.lost, 1) + " lb " + sinceText(gi.start) : "") +
      "</div>";
    html += goalPanel(gi);
    html += '<div class="panel chart-panel"><h2>Weight (lb)</h2><div class="chart" id="chart"></div>' +
      (state.logs.length ? '<p class="hint chart-note">Dashed lines mark dose changes (mg).</p>' : "") + "</div>";
    html += byDoseTable();
    var desc = ws.slice().reverse();
    html += monthGroups(desc, function (w, i) {
      var prev = desc[i + 1], bb = bmi(w.lb);
      return '<a class="card slim" href="#/weight/' + encodeURIComponent(w.id) + '"><div class="body">' +
        '<div class="row1"><div class="title">' + esc(num(w.lb, 1)) + ' lb</div><div class="date">' + esc(fmtDate(w.date)) + "</div></div>" +
        '<div class="meta">' + (bb ? "<span>BMI " + esc(num(bb, 1)) + "</span>" : "") +
        (prev ? "<span>" + esc(delta(w.lb - prev.lb, 1, "lb")) + "</span>" : "<span>first entry</span>") + "</div></div></a>";
    });
    app.innerHTML = html;
    drawChart(document.getElementById("chart"), weightSeries(), "lb", 1, "Weight", doseMarks());
  }

  function goalPanel(gi) {
    if (!gi) return "";
    if (!gi.goal) return '<p class="hint goal-hint"><a href="#/settings">Set a goal weight</a> to track progress toward it.</p>';
    var html = '<div class="panel goal"><div class="goal-row"><span><b>Goal ' + esc(num(gi.goal, 1).replace(/\.0$/, "")) + " lb</b></span><span>" +
      (gi.toGo > 0 ? esc(num(gi.toGo, 1)) + " lb to go" : "Goal reached") + "</span></div>" +
      '<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(gi.progress * 100) + '"><span style="width:' + (gi.progress * 100).toFixed(1) + '%"></span></div>' +
      '<div class="goal-sub">' + Math.round(gi.progress * 100) + "% of the way from " + esc(num(gi.start.lb, 1)) + " lb";
    if (gi.eta) html += " · at your recent pace (" + esc(num(-gi.pace, 1)) + " lb/week) around " + esc(fmtDate(gi.eta));
    return html + "</div></div>";
  }
  function byDoseTable() {
    var ps = dosePeriods();
    if (!ps.length) return "";
    var hasW = state.weights.length > 0;
    var html = '<div class="panel"><h2>Weight change by dose</h2><table class="tbl"><thead><tr><th>Dose</th><th>From</th><th>Wks</th><th>Change</th><th>/wk</th></tr></thead><tbody>';
    ps.forEach(function (p, i) {
      var switched = i > 0 && ps[i - 1].med !== p.med;
      html += "<tr" + (switched ? ' class="switch"' : "") + "><td>" + esc(p.label) + (switched || i === 0 ? '<span class="tmed">' + esc(p.med) + "</span>" : "") + "</td>" +
        "<td>" + esc(shortDate(p.start)) + "</td><td>" + p.weeks + "</td>" +
        "<td>" + (p.change != null ? esc(signed(p.change, 1)) : "—") + "</td>" +
        "<td>" + (p.change != null ? esc(signed(p.change / p.weeks, 1)) : "—") + "</td></tr>";
    });
    html += "</tbody></table>";
    if (!hasW) html += '<p class="hint">Weight changes fill in once you have weigh-ins.</p>';
    html += '<p class="hint">Change is lb, from the weigh-in nearest the start of each dose to the start of the next. Doses within 0.6 mg of each other are grouped.</p>';
    return html + "</div>";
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
      (function () {
        var r = whtr();
        if (r) return stat("Waist ÷ height", num(r.value, 2), "", r.value < 0.5 ? "under 0.5 target" : "target is under 0.5");
        return state.settings.heightIn ? "" : stat("Waist ÷ height", "—", "", '<a href="#/settings">Set height</a>', true);
      })() +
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
        (function () {
          var v = activeVial(last.med);
          if (!v) return lotLine(last) ? '<div class="vialline">' + I.vial + "<span>" + esc(lotLine(last)) + "</span></div>" : "";
          var st = vialStatus(v);
          return '<a class="vialline' + (st.warn ? " warn" : "") + '" href="#/vials">' + (st.warn ? I.alert : I.vial) +
            "<span>Vial" + (v.lot ? " " + esc(v.lot) : "") + (st.text ? " · " + esc(st.text) : "") + "</span></a>";
        })() +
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
      var lw = ws[ws.length - 1], pw = ws[ws.length - 2], b = bmi(lw.lb), hg = goalInfo();
      html += '<a class="dash-body dash-split" href="#/weight"><div>' +
        '<div class="dash-big">' + esc(num(lw.lb, 1)) + '<span class="stat-unit"> lb</span></div>' +
        '<div class="dash-sub">' + esc(fmtDate(lw.date)) + (pw ? " · " + esc(delta(lw.lb - pw.lb, 1, "lb")) + " vs previous" : "") + "</div></div>" +
        sparkline(weightSeries().slice(-20).map(function (p) { return p.v; })) + "</a>" +
        '<div class="minis">' +
        mini("BMI", b ? num(b, 1) : "—", b ? bmiClass(b) : "set height") +
        mini("Lost", hg.hasChange ? num(hg.pct, 1) + "%" : "—", hg.hasChange ? signed(-hg.lost, 1) + " lb" : "") +
        (state.settings.goalLb ?
          mini("To goal", lw.lb > state.settings.goalLb ? num(lw.lb - state.settings.goalLb, 1) + " lb" : "Reached", "goal " + num(state.settings.goalLb, 1).replace(/\.0$/, "")) :
          mini("Weigh-ins", String(ws.length))) + "</div>";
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
    html += '<a class="btn secondary linkbtn report-link" href="#/report">' + I.doc + " Doctor report</a>";

    app.innerHTML = html;
    // Tapping a measurement tile opens that site's chart.
    Array.prototype.forEach.call(app.querySelectorAll("a.mini[data-k]"), function (a) {
      a.addEventListener("click", function () { setMetric(a.getAttribute("data-k")); });
    });
  }

  // ---------- Vials pages ----------
  function renderVials() {
    var vs = state.vials.slice().sort(function (a, b) {
      return (b.active - a.active) || ((b.opened || "") > (a.opened || "") ? 1 : -1);
    });
    var html = topbar("Vials", '<a class="iconbtn" href="#/settings" aria-label="Back">' + I.back + "</a>",
      '<a class="iconbtn" href="#/vials/new" aria-label="Add vial">' + I.plus + "</a>");
    html += '<p class="hint page-hint">For compounded medication drawn from a vial. The shot form uses the in-use vial to show syringe units, and the lot number is kept in case of a recall.</p>';
    if (!vs.length) {
      app.innerHTML = html + '<div class="empty"><div class="tile">' + I.vial + '</div><p>No vials yet.</p><a class="btn linkbtn" href="#/vials/new">Add your current vial</a></div>';
      return;
    }
    html += '<div class="list">' + vs.map(function (v) {
      var st = vialStatus(v), tot = vialTotal(v);
      var shots = state.logs.filter(function (l) { return l.vialId === v.id; }).length;
      return '<a class="card slim" href="#/vials/' + encodeURIComponent(v.id) + '"><div class="body">' +
        '<div class="row1"><div class="title">' + esc(v.med) + '</div><div class="date">' + (v.active ? '<span class="pill">In use</span>' : "Finished") + "</div></div>" +
        '<div class="meta">' + (v.strength ? "<span>" + esc(num(v.strength, 2).replace(/\.?0+$/, "")) + " mg/mL</span>" : "") +
        (v.sizeMl ? "<span>" + esc(num(v.sizeMl, 2).replace(/\.?0+$/, "")) + " mL vial</span>" : "") +
        (v.lot ? "<span>Lot " + esc(v.lot) + "</span>" : "") + "</div>" +
        (v.compoundedWith ? '<div class="note">With ' + esc(v.compoundedWith) + "</div>" : "") +
        '<div class="note">' + esc([v.pharmacy, v.opened ? "opened " + shortDate(v.opened) : "", plural(shots, "shot")].filter(Boolean).join(" · ")) + "</div>" +
        (tot && v.active ? '<div class="bar' + (st.warn ? " warn" : "") + '"><span style="width:' + (st.rem / tot * 100).toFixed(1) + '%"></span></div>' : "") +
        (v.active && st.text ? '<div class="note' + (st.warn ? " warntext" : "") + '">' + esc(st.text) + "</div>" : "") +
        "</div></a>";
    }).join("") + "</div>";
    app.innerHTML = html;
  }

  function renderVialForm(id) {
    var existing = id ? vialById(id) : null;
    if (id && !existing) { go("#/vials"); return; }
    var dm = defaultMed();
    var v = existing ? Object.assign({}, existing) : {
      med: dm ? dm.name : "", strength: "", sizeMl: "", compoundedWith: "", lot: "", pharmacy: "",
      opened: todayISO(), bud: "", active: true
    };
    var html = topbar(existing ? "Edit Vial" : "Add Vial", '<a class="iconbtn" href="#/vials" aria-label="Back">' + I.back + "</a>", "");
    html += '<form id="vform" autocomplete="off"><div class="panel">' +
      '<div class="field"><span class="label" id="lbl-vmed">Medication</span><div class="chips" role="group" aria-labelledby="lbl-vmed" id="vmed">' +
      state.settings.meds.map(function (m) {
        return '<button type="button" class="chip" data-med="' + esc(m.name) + '" aria-pressed="' + (m.name === v.med) + '">' + esc(m.name) + "</button>";
      }).join("") + "</div></div>" +
      '<div class="field"><span class="label">Strength and size (from the vial label)</span><div class="inline">' +
      '<input id="v-str" type="number" inputmode="decimal" step="any" min="0" placeholder="10" aria-label="Strength in mg per mL" value="' + esc(v.strength || "") + '"><span class="unit">mg/mL</span>' +
      '<input id="v-ml" type="number" inputmode="decimal" step="any" min="0" placeholder="2.5" aria-label="Vial size in mL" value="' + esc(v.sizeMl || "") + '"><span class="unit">mL</span></div>' +
      '<p class="hint" id="v-total"></p></div>' +
      '<div class="field"><label for="v-with">Compounded with</label><input id="v-with" placeholder="e.g. B12 (cyanocobalamin), niacinamide" value="' + esc(v.compoundedWith) + '"></div>' +
      '<div class="field"><label for="v-lot">Lot number</label><input id="v-lot" autocapitalize="characters" value="' + esc(v.lot) + '"></div>' +
      '<div class="field"><label for="v-ph">Pharmacy</label><input id="v-ph" value="' + esc(v.pharmacy) + '"></div>' +
      '<div class="field"><span class="label">Dates</span><div class="mform">' +
      '<label>Opened<input id="v-open" type="date" value="' + esc(v.opened) + '"></label>' +
      '<label>Use by (BUD)<input id="v-bud" type="date" value="' + esc(v.bud) + '"></label></div></div>' +
      '<div class="field"><label class="check"><input type="checkbox" id="v-active"' + (v.active ? " checked" : "") + "> In use (the shot form uses this vial)</label>" +
      (existing ? "" : '<label class="check"><input type="checkbox" id="v-back" checked> Count shots of this medication since the opened date toward this vial</label>') +
      "</div></div>" +
      '<button class="btn" type="submit">' + (existing ? "Save changes" : "Save vial") + "</button>" +
      (existing ? '<button class="btn danger" type="button" id="del">Delete this vial</button>' : "") + "</form>";
    app.innerHTML = html;
    var selMed = v.med;
    var vmed = document.getElementById("vmed");
    vmed.addEventListener("click", function (e) {
      var b = e.target.closest("[data-med]");
      if (!b) return;
      selMed = b.getAttribute("data-med");
      Array.prototype.forEach.call(vmed.children, function (c) { c.setAttribute("aria-pressed", c === b); });
    });
    var strIn = document.getElementById("v-str"), mlIn = document.getElementById("v-ml"), tot = document.getElementById("v-total");
    function upd() {
      var a = parseFloat(strIn.value), b = parseFloat(mlIn.value);
      tot.textContent = a > 0 && b > 0 ? "Holds " + num(a * b, 1).replace(/\.0$/, "") + " mg in total." : "";
    }
    strIn.addEventListener("input", upd); mlIn.addEventListener("input", upd); upd();
    document.getElementById("vform").addEventListener("submit", function (e) {
      e.preventDefault();
      if (!selMed) { toast("Pick a medication"); return; }
      var rec = {
        med: selMed,
        strength: parseFloat(strIn.value) > 0 ? parseFloat(strIn.value) : null,
        sizeMl: parseFloat(mlIn.value) > 0 ? parseFloat(mlIn.value) : null,
        compoundedWith: document.getElementById("v-with").value.trim(),
        lot: document.getElementById("v-lot").value.trim(),
        pharmacy: document.getElementById("v-ph").value.trim(),
        opened: document.getElementById("v-open").value,
        bud: document.getElementById("v-bud").value,
        active: document.getElementById("v-active").checked
      };
      var target = existing;
      if (existing) Object.assign(existing, rec);
      else { target = Object.assign({ id: uid(), created: Date.now() }, rec); state.vials.push(target); }
      if (target.active) state.vials.forEach(function (o) { if (o !== target && o.med === target.med) o.active = false; });
      var back = document.getElementById("v-back");
      if (back && back.checked && target.opened) {
        state.logs.forEach(function (l) { if (l.med === target.med && l.date >= target.opened && !l.vialId) l.vialId = target.id; });
      }
      save(); toast(existing ? "Vial updated" : "Vial saved"); go("#/vials");
    });
    var del = document.getElementById("del");
    if (del) del.addEventListener("click", function () {
      if (!confirm("Delete this vial? Shots stay, but lose their link to it.")) return;
      state.vials = state.vials.filter(function (x) { return x.id !== existing.id; });
      state.logs.forEach(function (l) { if (l.vialId === existing.id) l.vialId = ""; });
      save(); toast("Vial deleted"); go("#/vials");
    });
  }

  // ---------- Doctor report ----------
  function renderReport() {
    var logs = byDate(state.logs, false), ws = byDate(state.weights, false), ms = byDate(state.measures, false);
    var last = logs[logs.length - 1], gi = goalInfo(), ps = dosePeriods();
    var html = topbar("Doctor Report", '<a class="iconbtn no-print" href="#/" aria-label="Back">' + I.back + "</a>", "");
    html += '<div class="no-print report-actions"><button class="btn" type="button" id="print">Print or save as PDF</button>' +
      '<button class="btn secondary" type="button" id="share">Share as text</button></div>';
    html += '<article class="report">';
    var longD = function (iso) { return parseISO(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }); };
    html += '<header class="rhead"><h2>Treatment summary</h2><p>' + esc((logs.length ? "Covers " + longD(logs[0].date) + " – " + longD(logs[logs.length - 1].date) + " · " : "") +
      "Prepared " + longD(todayISO())) + "</p></header>";

    // Medication
    html += '<section><h3>Medication</h3>';
    if (last) {
      var v = activeVial(last.med) || vialById(last.vialId);
      var gaps = [];
      logs.slice(-9).forEach(function (l, i, arr) { if (i) gaps.push(daysBetween(arr[i - 1].date, l.date)); });
      var avgGap = gaps.length ? gaps.reduce(function (a, b) { return a + b; }) / gaps.length : null;
      html += '<dl class="kv">' +
        kv("Current", last.med + ", " + fmtMg(last.mg)) +
        kv("Last dose", fmtDate(last.date) + (last.site ? " · " + last.site : "")) +
        kv("Total doses", logs.length + " since " + fmtDate(logs[0].date)) +
        (avgGap ? kv("Dose interval", "avg " + num(avgGap, 1).replace(/\.0$/, "") + " days (last " + gaps.length + ")") : "") +
        (function () {
          var cw = last.compoundedWith || (v && v.compoundedWith), lot = last.lot || (v && v.lot);
          var parts = [v && v.strength ? num(v.strength, 2).replace(/\.?0+$/, "") + " mg/mL" : "", cw ? "with " + cw : "",
            lot ? "lot " + lot : "", v ? v.pharmacy : "", v && v.bud ? "use by " + fmtDate(v.bud) : ""].filter(Boolean);
          return parts.length ? kv("Vial", parts.join(" · ")) : "";
        })() +
        "</dl>";
    } else html += "<p>No doses logged.</p>";
    html += "</section>";

    // Dose history
    if (ps.length) {
      html += '<section><h3>Dose history</h3><table class="tbl"><thead><tr><th>Dose</th><th>Dates</th><th>Doses</th><th>Weight Δ</th></tr></thead><tbody>' +
        ps.map(function (p, i) {
          var sw = i > 0 && ps[i - 1].med !== p.med;
          return "<tr" + (sw ? ' class="switch"' : "") + "><td>" + esc(p.label) + (sw || i === 0 ? '<span class="tmed">' + esc(p.med) + "</span>" : "") +
            "</td><td>" + esc(shortDate(p.start) + (p.end !== p.start ? " – " + shortDate(p.end) : "")) + "</td><td>" + p.shots + "</td><td>" +
            (p.change != null ? esc(signed(p.change, 1) + " lb") : "—") + "</td></tr>";
        }).join("") + "</tbody></table></section>";
    }

    // Lots (for recalls)
    var lots = [];
    logs.forEach(function (l) {
      if (!l.lot) return;
      var g = lots.filter(function (x) { return x.lot === l.lot && x.med === l.med; })[0];
      if (!g) lots.push(g = { lot: l.lot, med: l.med, cw: {}, n: 0, first: l.date, last: l.date });
      g.n++; g.last = l.date; if (l.compoundedWith) g.cw[l.compoundedWith] = true;
    });
    if (lots.length) {
      html += '<section><h3>Vial lots</h3><table class="tbl"><thead><tr><th>Lot #</th><th>Compounded with</th><th>Doses</th><th>Dates</th></tr></thead><tbody>' +
        lots.map(function (g) {
          return "<tr><td>" + esc(g.lot) + '<span class="tmed">' + esc(g.med) + "</span></td><td>" + esc(Object.keys(g.cw).join(", ") || "—") +
            "</td><td>" + g.n + "</td><td>" + esc(shortDate(g.first) + (g.last !== g.first ? " – " + shortDate(g.last) : "")) + "</td></tr>";
        }).join("") + "</tbody></table></section>";
    }

    // Weight
    html += '<section><h3>Weight</h3>';
    if (ws.length) {
      var b0 = bmi(gi.start.lb), b1 = bmi(gi.current.lb), tr = weightTrend(42);
      html += '<dl class="kv">' +
        kv("Starting", num(gi.start.lb, 1) + " lb" + (gi.start.date ? " (" + fmtDate(gi.start.date) + ")" : "") + (b0 ? " · BMI " + num(b0, 1) : "")) +
        (function () {
          if (!logs.length || !gi.start.baseline) return "";
          var w = weightAt(logs[0].date);
          return w ? kv("At first dose", num(w.lb, 1) + " lb (" + fmtDate(w.date) + ") · " + signed(w.lb - gi.start.lb, 1) + " lb before starting medication") : "";
        })() +
        kv("Current", num(gi.current.lb, 1) + " lb (" + fmtDate(gi.current.date) + ")" + (b1 ? " · BMI " + num(b1, 1) + " " + bmiClass(b1) : "")) +
        (gi.hasChange ? kv("Total change", signed(-gi.lost, 1) + " lb (" + signed(-gi.pct, 1) + "% of body weight)") : "") +
        (function () {
          if (!logs.length || !gi.start.baseline) return "";
          var w = weightAt(logs[0].date);
          return w && w.date < gi.current.date ? kv("Since first dose", signed(gi.current.lb - w.lb, 1) + " lb (" + signed((gi.current.lb - w.lb) / w.lb * 100, 1) + "%)") : "";
        })() +
        (tr ? kv("Recent pace", signed(tr.perDay * 7, 1) + " lb/week since " + fmtDate(tr.from)) : "") +
        (gi.goal ? kv("Goal", num(gi.goal, 1).replace(/\.0$/, "") + " lb" + (gi.toGo > 0 ? " · " + num(gi.toGo, 1) + " lb to go" : " · reached")) : "") +
        "</dl>" + (weightSeries().length > 1 ? '<div class="chart" id="rchart"></div>' : "");
    } else html += "<p>No weigh-ins logged.</p>";
    html += "</section>";

    // Measurements
    if (ms.length) {
      var r = whtr();
      html += '<section><h3>Body measurements (in)</h3><table class="tbl"><thead><tr><th>Site</th><th>First</th><th>Latest</th><th>Change</th></tr></thead><tbody>';
      MEASURES.forEach(function (m) {
        var s2 = ms.filter(function (e) { return e.values[m.key] != null; });
        if (!s2.length) return;
        var a = s2[0], z = s2[s2.length - 1];
        html += "<tr><td>" + esc(m.label) + "</td><td>" + esc(num(a.values[m.key], 2)) + ' <span class="tmut">' + esc(shortDate(a.date)) + "</span></td><td>" +
          esc(num(z.values[m.key], 2)) + ' <span class="tmut">' + esc(shortDate(z.date)) + "</span></td><td>" +
          (s2.length > 1 ? esc(signed(z.values[m.key] - a.values[m.key], 2)) : "—") + "</td></tr>";
      });
      html += "</tbody></table>" + (r ? '<p class="rnote">Waist-to-height ratio: ' + esc(num(r.value, 2)) + " (" + esc(fmtDate(r.date)) + ")</p>" : "") + "</section>";
    }

    // Side effects
    var withFx = logs.filter(function (l) { return l.effects.length || l.appetite; });
    html += '<section><h3>Side effects &amp; appetite</h3>';
    if (withFx.length) {
      var counts = {};
      logs.forEach(function (l) {
        l.effects.forEach(function (e) {
          var c = counts[e] || (counts[e] = { n: 0, last: null, doses: {} });
          c.n++; c.last = l.date; c.doses[fmtMg(l.mg)] = true;
        });
      });
      var names = Object.keys(counts).sort(function (a, b) { return counts[b].n - counts[a].n; });
      if (names.length) {
        html += '<table class="tbl"><thead><tr><th>Effect</th><th>Weeks</th><th>Most recent</th><th>At dose</th></tr></thead><tbody>' +
          names.map(function (n) {
            return "<tr><td>" + esc(n) + "</td><td>" + counts[n].n + "</td><td>" + esc(shortDate(counts[n].last)) + "</td><td>" + esc(Object.keys(counts[n].doses).join(", ")) + "</td></tr>";
          }).join("") + "</tbody></table>";
      } else html += "<p>None reported.</p>";
      var apps = logs.filter(function (l) { return l.appetite; });
      if (apps.length) {
        var avg = function (arr) { return arr.reduce(function (a, l) { return a + l.appetite; }, 0) / arr.length; };
        html += '<p class="rnote">Appetite (1 = barely hungry, 5 = normal): average ' + esc(num(avg(apps), 1)) + " over " + plural(apps.length, "week") +
          (apps.length > 4 ? "; last 4 weeks " + esc(num(avg(apps.slice(-4)), 1)) : "") + ".</p>";
      }
      html += '<p class="rnote">Tracked since ' + esc(fmtDate(withFx[0].date)) + ".</p>";
    } else html += "<p>None recorded in the app yet.</p>";
    html += "</section>";

    // Recent doses
    if (logs.length) {
      html += '<section><h3>Recent doses</h3><table class="tbl"><thead><tr><th>Date</th><th>Dose</th><th>Site</th><th>Notes</th></tr></thead><tbody>' +
        logs.slice(-8).reverse().map(function (l) {
          return "<tr><td>" + esc(shortDate(l.date)) + "</td><td>" + esc(fmtMg(l.mg)) + (l.med !== last.med ? '<span class="tmed">' + esc(l.med) + "</span>" : "") +
            "</td><td>" + esc(l.site) + "</td><td>" + esc(l.effects.concat(l.notes ? [l.notes] : []).join("; ")) + "</td></tr>";
        }).join("") + "</tbody></table></section>";
    }

    // Questions
    html += '<section><h3>Questions for my doctor</h3>' +
      '<textarea id="rnotes" class="no-print" placeholder="Type questions or topics to bring up. They\'re saved and included in the printout.">' + esc(state.settings.reportNotes) + "</textarea>" +
      '<div class="print-only rnotes-print" id="rnotes-print"></div></section>';
    html += "</article>";
    app.innerHTML = html;

    var notes = document.getElementById("rnotes"), notesPrint = document.getElementById("rnotes-print");
    function syncNotes() { notesPrint.textContent = notes.value.trim() || "—"; }
    notes.addEventListener("input", function () { state.settings.reportNotes = notes.value; syncNotes(); save(); });
    syncNotes();
    document.getElementById("print").addEventListener("click", function () { window.print(); });
    document.getElementById("share").addEventListener("click", function () {
      var text = document.querySelector(".report").innerText.replace(/\n{3,}/g, "\n\n");
      if (navigator.share) navigator.share({ title: "Treatment summary", text: text }).catch(function () { /* cancelled */ });
      else if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { toast("Copied to clipboard"); });
    });
    var rc = document.getElementById("rchart");
    if (rc) drawChart(rc, weightSeries(), "lb", 1, "Weight", doseMarks());
  }
  function kv(k, v) { return "<dt>" + esc(k) + "</dt><dd>" + esc(v) + "</dd>"; }

  // ---------- Router ----------
  function route() {
    var h = location.hash.replace(/^#/, "") || "/";
    redraw = null;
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
    else if (h === "/vials") { renderVials(); form = true; }
    else if (h.indexOf("/vials/") === 0) { renderVialForm(h.slice(7) === "new" ? null : decodeURIComponent(h.slice(7))); form = true; }
    else if (h === "/report") { renderReport(); form = true; }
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
