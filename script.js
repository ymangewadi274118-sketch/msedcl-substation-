(function () {
  "use strict";

  const KEY = "msedcl_sub_a4_v6";
  const DEFAULT_SUBSTATION_NAME = "33/11 KV YALMAR MANGEWADI SUB-STATION";
  const DEFAULT_LISTS = {
    meter: ["SECURE", "L&T", "MINDA", "ELSTER"],
    meterType: [
      "3 Phase 4 Wire Energy Meter",
      "3 Phase 3 Wire Energy Meter",
      "Single Phase Energy Meter",
      "HT Energy Meter",
      "LT Energy Meter",
      "Trivector Energy Meter",
      "ABT Meter (Availability Based Tariff)",
      "Import / Export Energy Meter",
      "Smart Energy Meter",
      "Static Energy Meter",
      "Digital Energy Meter",
      "Multifunction Energy Meter",
      "Net Meter"
    ],
    ptr: ["11000/110 V", "33000/110 V", "66000/110 V"],
    breaker: ["AREVA", "ALSTOM", "STELMEC", "ABB", "CGI", "CG POPULAR", "CROMPTON", "POPULAR SWITCHGEARS", "SHREEM", "VIJAI ELECTRICALS"],
    breakerType: ["VCB", "SF6", "OCB", "ABCB", "ACB", "MCB", "MCCB"],
    panel: ["VINAYAK TRANSMISSION PVT. LTD.", "VIJAI ELECTRICALS LTD", "STELMEC", "M/S POPULAR SWITCHGEARS PVT. LTD.", "ELECTROCARE INDUSTRIES"],
    relay: ["ASHIDA", "C&S", "CGI", "STELMEC"],
    relayType: [
      "OVER CURRENT RELAY (OCR)",
      "EARTH FAULT RELAY (EFR)",
      "OVER CURRENT & EARTH FAULT (OC/EF)",
      "DIFFERENTIAL PROTECTION RELAY",
      "DISTANCE PROTECTION RELAY",
      "UNDER VOLTAGE RELAY (UV)",
      "OVER VOLTAGE RELAY (OV)",
      "UNDER FREQUENCY RELAY (UF)",
      "OVER FREQUENCY RELAY (OF)",
      "RESTRICTED EARTH FAULT (REF)",
      "BUSBAR PROTECTION RELAY",
      "TRANSFORMER PROTECTION RELAY",
      "MOTOR PROTECTION RELAY",
      "GENERATOR PROTECTION RELAY",
      "NUMERICAL PROTECTION RELAY",
      "STATIC PROTECTION RELAY",
      "ELECTROMAGNETIC RELAY",
      "AUXILIARY RELAY",
      "OTHER"
    ],
    txMake: ["JDS", "IMP", "CTR", "ABB", "CROMPTON", "VIJAI ELECTRICALS", "VOLTAMP", "BHARAT BIJLEE"],
    acVolt: ["110V", "220V", "230V", "240V", "415V", "440V"],
    dcVolt: ["15V", "24V", "30V", "45V", "48V", "60V", "110V", "220V"],
    ct: ["100/1", "100/5", "200/5", "200/1", "300/1", "300/5", "400/1", "400/5", "600/1", "600/5"],
    pt33: ["33kV/110V", "33kV/√3 / 110V/√3", "33000/110"],
    pt11: ["11kV/110V", "11kV/√3 / 110V/√3", "11000/110"],
    eqStatus: ["HEALTHY", "UNHEALTHY", "BYPASS", "FAULTY"]
  };

  let db = {
    vals: {},
    extras: {},
    orders: {},
    statuses: {},
    extraSubs: {},
    lists: JSON.parse(JSON.stringify(DEFAULT_LISTS)),
    customSections: []
  };

  function loadDB() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return;
      const p = JSON.parse(raw);
      db.vals = p.vals || {};
      db.extras = p.extras || {};
      db.orders = p.orders || {};
      db.statuses = p.statuses || {};
      db.extraSubs = p.extraSubs || {};
      db.customSections = Array.isArray(p.customSections) ? p.customSections : [];
      if (p.lists) {
        Object.keys(DEFAULT_LISTS).forEach(k => {
          db.lists[k] = Array.isArray(p.lists[k]) && p.lists[k].length ? p.lists[k] : DEFAULT_LISTS[k].slice();
        });
      }
    } catch (_) {}
  }

  function saveDB(msg) {
    try {
      localStorage.setItem(KEY, JSON.stringify(db));
      updateHeaderSubstation();
      if (msg) toast(msg);
    } catch (_) {}
  }

  function getSubstationName() {
    return (db.vals["dash_SUB-STATION"] || "").trim();
  }

  function updateHeaderSubstation() {
    const el = document.getElementById("headerSubstationName");
    if (!el) return;
    const name = getSubstationName() || DEFAULT_SUBSTATION_NAME;
    el.textContent = name;
  }

  function toast(msg) {
    const t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.style.display = "block";
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { t.style.display = "none"; }, 1800);
  }

  function uid(p) {
    return (p || "id") + "_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6);
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  const SUB_COLORS = {
    "BASIC": ["#1d4ed8", "#eff6ff"],
    "SUB-STATION": ["#0f3057", "#eef4fb"],
    "PQM": ["#0284c7", "#f0f9ff"],
    "ENERGY METER": ["#0f766e", "#f0fdfa"],
    "BREAKER PANEL": ["#7c3aed", "#f5f3ff"],
    "BREAKER": ["#b45309", "#fffbeb"],
    "RELAY": ["#be123c", "#fff1f2"],
    "R PHASE": ["#dc2626", "#fef2f2"],
    "Y PHASE": ["#ca8a04", "#fefce8"],
    "B PHASE": ["#2563eb", "#eff6ff"],
    "TRANSFORMER": ["#15803d", "#f0fdf4"],
    "OLTC": ["#0e7490", "#ecfeff"],
    "SDT": ["#9a3412", "#fff7ed"],
    "BATTERY": ["#4338ca", "#eef2ff"],
    "INCOMER": ["#0f4c81", "#eef5fc"],
    "AG FEEDER": ["#166534", "#f0fdf4"],
    "गावठाण": ["#92400e", "#fffbeb"]
  };

  function getSubTheme(title) {
    const t = String(title || "").toUpperCase();
    for (const k of Object.keys(SUB_COLORS)) {
      if (t.includes(k)) return SUB_COLORS[k];
    }
    return ["#1e4b85", "#edf4fc"];
  }

  const F_METER = [["MAKE", null, "meter"], ["SR. NO."], ["TYPE", null, "meterType"], ["CTR", null, "ct"], ["PTR", null, "ptr"], ["MFG DATE", "date"], ["CHARGED DATE", "date"], ["STATUS", null, "eqStatus"]];
  const F_PQM = [["MAKE", null, "meter"], ["SR. NO."], ["TYPE", null, "meterType"], ["CTR", null, "ct"], ["PTR", null, "ptr"], ["MFG DATE", "date"], ["CHARGED DATE", "date"], ["STATUS", null, "eqStatus"]];
  const F_BREAKER = [["MAKE", null, "breaker"], ["SR. NO."], ["TYPE", null, "breakerType"], ["RATED VOLTAGE"], ["RATED CURRENT"], ["AC VOLT", null, "acVolt"], ["DC VOLT", null, "dcVolt"], ["MFG DATE", "date"], ["CHARGED DATE", "date"], ["COMMISSION DATE", "date"], ["STATUS", null, "eqStatus"]];
  const F_PANEL = [["MAKE", null, "panel"], ["SR. NO."], ["MFG DATE", "date"], ["CHARGED DATE", "date"]];
  const F_RELAY = [["MAKE", null, "relay"], ["SR. NO."], ["TYPE", null, "relayType"], ["MODEL"], ["MFG DATE", "date"], ["CHARGED DATE", "date"], ["STATUS", null, "eqStatus"]];
  const F_CT = [["MAKE"], ["SR. NO."], ["RATIO", null, "ct"], ["CT CONNECT"], ["STATUS", null, "eqStatus"]];
  const fPT = (is33) => [["MAKE"], ["SR. NO."], ["RATIO", null, is33 ? "pt33" : "pt11"], ["STATUS", null, "eqStatus"]];

  const SUB_TYPE_MAP = {
    meter: { label: "ENERGY METER DETAILS", fields: F_METER },
    pqm: { label: "PQM (POWER QUALITY METER)", fields: F_PQM },
    breaker: { label: "BREAKER DETAILS", fields: F_BREAKER },
    panel: { label: "BREAKER PANEL DETAILS", fields: F_PANEL },
    relay: { label: "RELAY DETAILS", fields: F_RELAY },
    ct: { label: "CT DETAILS", fields: F_CT },
    pt33: { label: "PT 33KV DETAILS", fields: fPT(true) },
    pt11: { label: "PT 11KV DETAILS", fields: fPT(false) }
  };

  /* ---------- MAIN SECTION STATUS BADGE ---------- */
  function applyStatusBadge(detailsEl, key) {
    const st = db.statuses[key] || "WORKING";
    detailsEl.classList.remove("is-dummy", "is-progress", "is-na");
    const summary = detailsEl.querySelector(":scope > summary");
    if (!summary) return;
    let badge = summary.querySelector(".status-badge");
    if (st === "WORKING") {
      if (badge) badge.remove();
      return;
    }
    if (!badge) {
      badge = document.createElement("span");
      badge.className = "status-badge";
      const wrap = summary.querySelector(".sum-title") || summary;
      wrap.append(badge);
    }
    if (st === "DUMMY") {
      detailsEl.classList.add("is-dummy");
      badge.className = "status-badge status-dummy";
      badge.textContent = "DUMMY";
    } else if (st === "IN PROGRESS") {
      detailsEl.classList.add("is-progress");
      badge.className = "status-badge status-progress";
      badge.textContent = "IN PROGRESS";
    } else if (st === "NOT AVAILABLE") {
      detailsEl.classList.add("is-na");
      badge.className = "status-badge status-na";
      badge.textContent = "NOT AVAILABLE";
    }
  }

  function createStatusSelect(detailsEl, key) {
    const sel = document.createElement("select");
    sel.className = "status-sel";
    sel.title = "स्थिती निवडा";
    const cur = db.statuses[key] || "WORKING";
    sel.innerHTML =
      '<option value="WORKING"' + (cur === "WORKING" ? " selected" : "") + '>STATUS: WORKING</option>' +
      '<option value="DUMMY"' + (cur === "DUMMY" ? " selected" : "") + '>STATUS: DUMMY</option>' +
      '<option value="IN PROGRESS"' + (cur === "IN PROGRESS" ? " selected" : "") + '>STATUS: IN PROGRESS</option>' +
      '<option value="NOT AVAILABLE"' + (cur === "NOT AVAILABLE" ? " selected" : "") + '>STATUS: NOT AVAILABLE</option>';
    sel.onchange = () => {
      db.statuses[key] = sel.value;
      applyStatusBadge(detailsEl, key);
      saveDB("स्थिती अपडेट: " + sel.value);
    };
    return sel;
  }

  function createSummaryHtml(title) {
    return '<summary><span class="sum-title">' + esc(title) + '</span></summary>';
  }

  /* ---------- LONG-PRESS DRAG & DROP REORDER ---------- */
  function saveRowOrder(subId, body) {
    const keys = [];
    body.querySelectorAll(":scope > .row").forEach(r => {
      if (r.dataset.rowKey && !r.dataset.isRemark) keys.push(r.dataset.rowKey);
    });
    db.orders[subId] = keys;
    saveDB("क्रम सेव्ह झाला!");
  }

  function applyRowOrder(subId, body, addBtn) {
    const order = db.orders[subId];
    if (!Array.isArray(order) || !order.length) return;
    order.forEach(rk => {
      const row = body.querySelector(':scope > .row[data-row-key="' + rk.replace(/"/g, '\\"') + '"]');
      if (row) {
        body.insertBefore(row, addBtn);
        const rem = body.querySelector(':scope > .row[data-remark-for="' + rk.replace(/"/g, '\\"') + '"]');
        if (rem) body.insertBefore(rem, addBtn);
      }
    });
  }

  function enableLongPressDrag(handleEl, rowEl, subId, bodyEl) {
    let pressTimer = null;
    let dragging = false;
    let startY = 0;

    function startDrag() {
      dragging = true;
      rowEl.classList.add("dragging");
      if (navigator.vibrate) navigator.vibrate(25);
    }

    function clearOver() {
      bodyEl.querySelectorAll(":scope > .row.drag-over").forEach(r => r.classList.remove("drag-over"));
    }

    function onMove(clientY) {
      if (!dragging) return;
      const rows = Array.from(bodyEl.querySelectorAll(":scope > .row")).filter(r => !r.dataset.isRemark);
      let target = null;
      for (const r of rows) {
        if (r === rowEl) continue;
        const rect = r.getBoundingClientRect();
        if (clientY >= rect.top && clientY <= rect.bottom) {
          target = r;
          break;
        }
      }
      clearOver();
      if (target) {
        target.classList.add("drag-over");
        const rect = target.getBoundingClientRect();
        const ownRem = bodyEl.querySelector(':scope > .row[data-remark-for="' + (rowEl.dataset.rowKey || "") + '"]');
        if (clientY < rect.top + rect.height / 2) {
          bodyEl.insertBefore(rowEl, target);
        } else {
          const targetRem = bodyEl.querySelector(':scope > .row[data-remark-for="' + (target.dataset.rowKey || "") + '"]');
          bodyEl.insertBefore(rowEl, (targetRem || target).nextSibling);
        }
        if (ownRem) bodyEl.insertBefore(ownRem, rowEl.nextSibling);
      }
    }

    function endDrag() {
      clearTimeout(pressTimer);
      pressTimer = null;
      if (dragging) {
        dragging = false;
        rowEl.classList.remove("dragging");
        clearOver();
        saveRowOrder(subId, bodyEl);
      }
    }

    handleEl.addEventListener("touchstart", (e) => {
      if (e.target.closest("button")) return;
      startY = e.touches[0].clientY;
      pressTimer = setTimeout(() => { startDrag(); }, 280);
    }, { passive: true });

    handleEl.addEventListener("touchmove", (e) => {
      if (!dragging) {
        if (Math.abs(e.touches[0].clientY - startY) > 10) {
          clearTimeout(pressTimer);
          pressTimer = null;
        }
        return;
      }
      e.preventDefault();
      onMove(e.touches[0].clientY);
    }, { passive: false });

    handleEl.addEventListener("touchend", endDrag);
    handleEl.addEventListener("touchcancel", endDrag);

    const onMouseMove = (e) => {
      if (!dragging) return;
      e.preventDefault();
      onMove(e.clientY);
    };
    const onMouseUp = () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
      endDrag();
    };

    handleEl.addEventListener("mousedown", (e) => {
      if (e.button !== 0 || e.target.closest("button")) return;
      pressTimer = setTimeout(() => {
        startDrag();
        document.addEventListener("mousemove", onMouseMove);
        document.addEventListener("mouseup", onMouseUp);
      }, 220);
      document.addEventListener("mouseup", onMouseUp, { once: true });
    });
  }

  /* ---------- ADD SUB-SECTION INSIDE ANY FEEDER ---------- */
  function createAddSubButton(parentDetails, parentKey, is33) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-o";
    btn.style.fontSize = "11px";
    btn.style.padding = "5px 9px";
    btn.textContent = "+ ADD SECTION";
    btn.onclick = () => {
      const choice = prompt(
        "कोणता सेक्शन जोडायचा आहे?\n" +
        "1 = ENERGY METER\n" +
        "2 = PQM (POWER QUALITY METER)\n" +
        "3 = BREAKER DETAILS\n" +
        "4 = BREAKER PANEL DETAILS\n" +
        "5 = RELAY DETAILS\n" +
        "6 = CT DETAILS\n" +
        "7 = PT DETAILS",
        "1"
      );
      if (!choice) return;
      const map = {
        "1": "meter",
        "2": "pqm",
        "3": "breaker",
        "4": "panel",
        "5": "relay",
        "6": "ct",
        "7": is33 ? "pt33" : "pt11"
      };
      const type = map[choice.trim()];
      if (!type) return toast("कृपया 1 ते 7 मधून नंबर निवडा.");
      const defTitle = SUB_TYPE_MAP[type].label;
      const customName = prompt("सेक्शनचे नाव (हवे असल्यास बदला):", defTitle);
      const title = (customName && customName.trim()) ? customName.trim() : defTitle;

      if (!db.extraSubs[parentKey]) db.extraSubs[parentKey] = [];
      const item = { id: uid("esub"), type: type, title: title };
      db.extraSubs[parentKey].push(item);
      const newSub = makeSub(item.id, item.title, SUB_TYPE_MAP[type].fields, true, parentKey);
      parentDetails.append(newSub);
      saveDB("नवीन सेक्शन जोडले!");
    };
    return btn;
  }

  function appendSavedExtraSubs(parentDetails, parentKey) {
    const list = db.extraSubs[parentKey];
    if (!Array.isArray(list)) return;
    list.forEach(item => {
      const def = SUB_TYPE_MAP[item.type] || { fields: [["MAKE"], ["SR. NO."]] };
      parentDetails.append(makeSub(item.id, item.title, def.fields, true, parentKey));
    });
  }

  /* ---------- FIELD & SUB-SECTION BUILDERS ---------- */
  function makeField(subId, label, type, listKey, body) {
    const k = subId + "_" + label;
    const row = document.createElement("div");
    row.className = "row";
    row.dataset.rowKey = "f:" + label;

    const lbl = document.createElement("div");
    lbl.className = "lbl";
    const sp = document.createElement("span");
    sp.innerHTML = '<span class="drag-hint">⋮⋮</span>' + esc(label);
    lbl.append(sp);
    lbl.title = "वर-खाली करण्यासाठी दाबून धरा (Long Press)";
    row.append(lbl);

    let remarkRow = null;
    function syncRemarkRow(val) {
      if (listKey !== "eqStatus") return;
      const needRemark = ["UNHEALTHY", "BYPASS", "FAULTY"].includes(String(val || "").toUpperCase());
      const rk = k + "_REMARK";
      if (needRemark) {
        if (!remarkRow) {
          remarkRow = document.createElement("div");
          remarkRow.className = "row remark-row";
          remarkRow.dataset.isRemark = "1";
          remarkRow.dataset.remarkFor = "f:" + label;
          const rLbl = document.createElement("div");
          rLbl.className = "lbl";
          rLbl.style.color = "#b45309";
          rLbl.innerHTML = "<span>REMARK (" + esc(val) + ")</span>";
          const rInp = document.createElement("input");
          rInp.type = "text";
          rInp.dataset.label = "REMARK";
          rInp.placeholder = "कारण / Remark लिहा...";
          rInp.value = db.vals[rk] || "";
          rInp.oninput = () => { db.vals[rk] = rInp.value; saveDB(); };
          remarkRow.append(rLbl, rInp);
        } else {
          remarkRow.querySelector(".lbl span").textContent = "REMARK (" + val + ")";
        }
        if (row.nextSibling !== remarkRow) {
          row.parentNode.insertBefore(remarkRow, row.nextSibling);
        }
      } else {
        if (remarkRow && remarkRow.parentNode) {
          remarkRow.remove();
        }
      }
    }

    if (listKey) {
      const wrap = document.createElement("div");
      wrap.className = "sel-wrap";
      const sel = document.createElement("select");
      sel.dataset.listKey = listKey;
      sel.dataset.label = label;
      const fill = () => {
        sel.innerHTML = '<option value="">-- निवडा --</option>' +
          (db.lists[listKey] || []).map(v => '<option value="' + esc(v) + '" ' + (db.vals[k] === v ? "selected" : "") + '>' + esc(v) + '</option>').join("");
      };
      fill();
      sel.onchange = () => {
        db.vals[k] = sel.value;
        syncRemarkRow(sel.value);
        saveDB();
      };
      sel.addEventListener("refreshList", fill);

      if (listKey === "eqStatus") {
        wrap.append(sel);
      } else {
        const plus = document.createElement("button");
        plus.type = "button";
        plus.className = "plus";
        plus.textContent = "+";
        plus.onclick = () => {
          const v = prompt("नवीन " + label + " टाका:");
          if (!v || !v.trim()) return;
          const clean = v.trim();
          if (!db.lists[listKey].includes(clean)) db.lists[listKey].push(clean);
          db.vals[k] = clean;
          document.querySelectorAll('select[data-list-key="' + listKey + '"]').forEach(s => s.dispatchEvent(new Event("refreshList")));
          fill();
          saveDB('"' + clean + '" ॲड झाले!');
        };
        wrap.append(sel, plus);
      }
      row.append(wrap);
      if (listKey === "eqStatus") {
        setTimeout(() => syncRemarkRow(db.vals[k]), 0);
      }
    } else {
      const inp = document.createElement("input");
      inp.type = type || "text";
      inp.dataset.label = label;
      inp.value = db.vals[k] || "";
      inp.oninput = () => { db.vals[k] = inp.value; saveDB(); };
      row.append(inp);
    }

    enableLongPressDrag(lbl, row, subId, body);
    return row;
  }

  function makeSub(id, title, fields, isRemovable, parentKey) {
    const theme = getSubTheme(title);
    const d = document.createElement("details");
    d.className = "sub";
    d.style.setProperty("--sub-color", theme[0]);
    d.style.setProperty("--sub-bg", theme[1]);
    d.dataset.title = title;
    d.dataset.statusKey = "sub_" + id;
    d.innerHTML = createSummaryHtml(title);

    const subTb = document.createElement("div");
    subTb.className = "sub-toolbar";
    const subPdf = document.createElement("button");
    subPdf.type = "button";
    subPdf.className = "btn-b";
    subPdf.style.fontSize = "10.5px";
    subPdf.style.padding = "5px 9px";
    subPdf.textContent = "PDF";
    subPdf.onclick = () => generateCleanA4Pdf(d, title);
    subTb.append(subPdf);

    if (isRemovable && parentKey) {
      const delSub = document.createElement("button");
      delSub.type = "button";
      delSub.className = "btn-r";
      delSub.textContent = "DEL";
      delSub.onclick = () => {
        if (!confirm('"' + title + '" सेक्शन डिलिट करायचे का?')) return;
        db.extraSubs[parentKey] = (db.extraSubs[parentKey] || []).filter(x => x.id !== id);
        d.remove();
        saveDB("सेक्शन डिलिट केले.");
      };
      subTb.append(delSub);
    }

    d.append(subTb);

    const body = document.createElement("div");
    body.className = "body";

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "btn-o";
    addBtn.textContent = "+ ADD MORE";

    fields.forEach(f => body.append(makeField(id, f[0], f[1] || "text", f[2] || null, body)));

    const addExtraUI = (item) => {
      const row = document.createElement("div");
      row.className = "row";
      row.dataset.rowKey = "e:" + item.id;

      const lbl = document.createElement("div");
      lbl.className = "lbl";
      const sp = document.createElement("span");
      sp.innerHTML = '<span class="drag-hint">⋮⋮</span>' + esc(item.label || "EXTRA DETAIL");
      lbl.append(sp);
      lbl.title = "वर-खाली करण्यासाठी दाबून धरा (Long Press)";

      const actions = document.createElement("span");
      actions.className = "lbl-actions";
      const del = document.createElement("button");
      del.type = "button";
      del.className = "btn-r";
      del.textContent = "DEL";
      actions.append(del);
      lbl.append(actions);

      const inp = document.createElement("input");
      inp.placeholder = "Value टाका";
      inp.dataset.label = item.label || "EXTRA DETAIL";
      inp.value = item.value || "";
      inp.oninput = () => { item.value = inp.value; saveDB(); };

      del.onclick = () => {
        db.extras[id] = (db.extras[id] || []).filter(x => x.id !== item.id);
        row.remove();
        saveRowOrder(id, body);
        saveDB("डिलिट केले.");
      };
      row.append(lbl, inp);
      body.insertBefore(row, addBtn);
      enableLongPressDrag(lbl, row, id, body);
    };

    addBtn.onclick = () => {
      const name = prompt("नवीन रकान्याचे नाव (Heading) टाका:");
      if (!name || !name.trim()) return;
      if (!db.extras[id]) db.extras[id] = [];
      const item = { id: uid("ex"), label: name.trim(), value: "" };
      db.extras[id].push(item);
      addExtraUI(item);
      saveRowOrder(id, body);
    };

    body.append(addBtn);
    (db.extras[id] || []).forEach(addExtraUI);
    applyRowOrder(id, body, addBtn);

    d.append(body);
    return d;
  }

  function makeMain(id, title, color, allowAddSub, is33, hideStatus) {
    const d = document.createElement("details");
    d.className = "main";
    d.id = id;
    d.dataset.title = title;
    d.dataset.statusKey = id;
    d.style.setProperty("--sec-color", color || "#0f3057");
    d.innerHTML = createSummaryHtml(title);

    const tb = document.createElement("div");
    tb.className = "toolbar";
    if (!hideStatus) {
      tb.append(createStatusSelect(d, id));
    }

    const pdfBtn = document.createElement("button");
    pdfBtn.type = "button";
    pdfBtn.className = "btn-b";
    pdfBtn.textContent = "DOWNLOAD " + title + " PDF";
    pdfBtn.onclick = () => generateCleanA4Pdf(d, title);
    tb.append(pdfBtn);

    if (allowAddSub) {
      tb.append(createAddSubButton(d, id, is33));
    }

    d.append(tb);
    if (!hideStatus) {
      applyStatusBadge(d, id);
    }
    return d;
  }

  function addStandardSubs(parent, prefix, is33, opts) {
    if (opts.basic) parent.append(makeSub(prefix + "_b", "BASIC DETAILS", opts.basic));
    if (opts.meter) parent.append(makeSub(prefix + "_m", "ENERGY METER DETAILS", F_METER));
    if (opts.pqm) parent.append(makeSub(prefix + "_pqm", "PQM (POWER QUALITY METER)", F_PQM));
    parent.append(makeSub(prefix + "_br", "BREAKER DETAILS", F_BREAKER));
    parent.append(makeSub(prefix + "_p", "BREAKER PANEL DETAILS", F_PANEL));
    parent.append(makeSub(prefix + "_r", "RELAY DETAILS", F_RELAY));
    ["R", "Y", "B"].forEach(ph => parent.append(makeSub(prefix + "_ct_" + ph, ph + " PHASE CT", F_CT)));
    if (opts.pt) ["R", "Y", "B"].forEach(ph => parent.append(makeSub(prefix + "_pt_" + ph, ph + " PHASE PT", fPT(is33))));
  }

  /* ---------- CLEAN A4 PDF GENERATION (LARGE FONT + BORDERED + FILLED ONLY) ---------- */
  function collectFilledRows(subEl) {
    const rows = [];
    const body = subEl.querySelector(":scope > .body");
    if (!body) return rows;
    body.querySelectorAll(":scope > .row").forEach(r => {
      const f = r.querySelector("input, select");
      if (!f) return;
      const val = String(f.value || "").trim();
      if (!val) return;
      const sp = r.querySelector(".lbl span");
      const rawLbl = sp ? sp.textContent.replace(/⋮⋮/g, "").replace(/\bDEL\b/g, "").trim() : "";
      const lbl = rawLbl || f.dataset.label || "";
      rows.push([lbl, val]);
    });
    return rows;
  }

  function statusTagHtml(el) {
    const key = el.dataset.statusKey;
    if (!key || key === "sec_dash") return "";
    const st = db.statuses[key] || "WORKING";
    if (st === "DUMMY") return ' <span style="background:#64748b;color:#fff;font-size:10px;padding:2px 7px;border-radius:10px;margin-left:6px;">DUMMY</span>';
    if (st === "IN PROGRESS") return ' <span style="background:#f59e0b;color:#111;font-size:10px;padding:2px 7px;border-radius:10px;margin-left:6px;">IN PROGRESS</span>';
    if (st === "NOT AVAILABLE") return ' <span style="background:#dc2626;color:#fff;font-size:10px;padding:2px 7px;border-radius:10px;margin-left:6px;">NOT AVAILABLE</span>';
    return "";
  }

  function buildSectionReportHtml(el) {
    let html = "";
    const isSub = el.classList.contains("sub");
    const subTitle = el.dataset.title || "";
    const directSubs = Array.from(el.querySelectorAll(":scope > details.sub"));
    const ownRows = isSub ? collectFilledRows(el) : [];
    const stKey = el.dataset.statusKey;
    const isNonWorking = stKey && stKey !== "sec_dash" && (db.statuses[stKey] || "WORKING") !== "WORKING";
    const stTag = statusTagHtml(el);

    if (ownRows.length) {
      html += '<div style="margin-bottom:14px;page-break-inside:avoid;break-inside:avoid;">' +
        '<div style="color:#0f3057;font-weight:700;font-size:14.5px;padding:5px 8px;background:#eef4fb;border-left:4px solid #0f3057;margin-bottom:4px;">' + esc(subTitle) + stTag + '</div>' +
        '<table style="width:100%;border-collapse:collapse;font-size:13.5px;table-layout:fixed;">' +
        ownRows.map(pair =>
          '<tr>' +
            '<td style="width:36%;padding:7px 10px;border:1px solid #cbd5e1;font-weight:700;color:#1e293b;background:#f8fafc;word-break:break-word;">' + esc(pair[0]) + '</td>' +
            '<td style="width:64%;padding:7px 10px;border:1px solid #cbd5e1;color:#0f172a;word-break:break-word;">' + esc(pair[1]) + '</td>' +
          '</tr>'
        ).join("") +
        '</table></div>';
    }

    if (directSubs.length) {
      let inner = "";
      directSubs.forEach(s => { inner += buildSectionReportHtml(s); });
      if (inner) {
        if (el.classList.contains("main")) {
          const col = el.style.getPropertyValue("--sec-color") || "#0f3057";
          html += '<div style="margin-bottom:18px;"><div style="background:' + col + ';color:#fff;font-weight:700;font-size:16px;padding:8px 12px;margin-bottom:8px;border-radius:3px;page-break-after:avoid;break-after:avoid;">' + esc(subTitle) + stTag + '</div>' + inner + '</div>';
        } else {
          html += '<div style="margin:8px 0 14px 4px;"><div style="font-weight:700;font-size:14.5px;color:#0f3057;padding-bottom:3px;margin-bottom:6px;page-break-after:avoid;break-after:avoid;">' + esc(subTitle) + stTag + '</div>' + inner + '</div>';
        }
      } else if (isNonWorking && el.classList.contains("main")) {
        const col = el.style.getPropertyValue("--sec-color") || "#0f3057";
        html += '<div style="margin-bottom:14px;"><div style="background:' + col + ';color:#fff;font-weight:700;font-size:15px;padding:7px 12px;border-radius:3px;">' + esc(subTitle) + stTag + '</div></div>';
      }
    }
    return html;
  }

  function generateCleanA4Pdf(targetEl, reportTitle) {
    saveDB();
    const ssName = getSubstationName() || DEFAULT_SUBSTATION_NAME;
    const sections = targetEl ? [targetEl] : Array.from(document.querySelectorAll("#app > details.main"));
    let bodyHtml = "";
    sections.forEach(sec => { bodyHtml += buildSectionReportHtml(sec); });

    if (!bodyHtml.trim()) {
      alert("PDF तयार करण्यासाठी कृपया आधी किमान एक रकाना भरा किंवा स्थिती निवडा.");
      return;
    }

    const now = new Date();
    const dateStr = now.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

    const container = document.createElement("div");
    container.style.cssText = "width:190mm;font-family:Arial,sans-serif;color:#0f172a;background:#fff;padding:6px;";
    container.innerHTML =
      '<div style="background:#0f3057;color:#fff;padding:12px 14px;margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;border-radius:4px;">' +
        '<div><div style="font-size:16px;font-weight:700;">MSEDCL • ' + esc(ssName) + '</div><div style="font-size:12.5px;opacity:0.95;margin-top:3px;">' + esc(reportTitle) + '</div></div>' +
        '<div style="text-align:right;font-size:12px;color:#fde68a;"><div>Substation Report</div><div>' + esc(dateStr) + '</div></div>' +
      '</div>' +
      '<div>' + bodyHtml + '</div>';

    const safeFile = (ssName + "_" + reportTitle).replace(/[^a-zA-Z0-9_-]+/g, "_") + ".pdf";
    const opt = {
      margin: [10, 10, 16, 10],
      filename: safeFile,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, backgroundColor: "#ffffff" },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      pagebreak: { mode: ["css", "legacy"] }
    };

    if (typeof window.html2pdf === "function") {
      window.html2pdf().set(opt).from(container).toPdf().get("pdf").then(pdf => {
        const total = pdf.internal.getNumberOfPages();
        for (let i = 1; i <= total; i++) {
          pdf.setPage(i);
          pdf.setFontSize(9.5);
          pdf.setTextColor(71, 85, 105);
          pdf.text(ssName + " — MSEDCL Substation Management System", 10, 290);
          pdf.text("Page " + i + " of " + total, 200, 290, { align: "right" });
        }
      }).save();
    } else {
      window.print();
    }
  }

  /* ---------- CUSTOM EDITING ---------- */
  function renderCustom() {
    const holder = document.getElementById("custHolder");
    if (!holder) return;
    holder.innerHTML = "";

    db.customSections.forEach(sec => {
      const dd = document.createElement("details");
      dd.className = "sub";
      dd.dataset.title = sec.title;
      dd.dataset.statusKey = "cs_" + sec.id;
      dd.style.setProperty("--sub-color", "#0f766e");
      dd.style.setProperty("--sub-bg", "#f0fdfa");
      dd.innerHTML = createSummaryHtml(sec.title);
      applyStatusBadge(dd, "cs_" + sec.id);

      const body = document.createElement("div");
      body.className = "body";

      if (sec.fields.length) {
        body.append(makeSub(sec.id + "_fields", "BASIC / CUSTOM FIELDS", sec.fields));
      }

      (sec.subs || []).forEach(sub => {
        const def = SUB_TYPE_MAP[sub.type] || { fields: [["MAKE"], ["SR. NO."]] };
        body.append(makeSub(sub.id, sub.title, def.fields));
      });

      const bar = document.createElement("div");
      bar.style.cssText = "display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;align-items:center;";
      bar.append(createStatusSelect(dd, "cs_" + sec.id));

      const addFld = document.createElement("button");
      addFld.type = "button";
      addFld.className = "btn-o";
      addFld.textContent = "+ ADD FIELD";
      addFld.onclick = () => {
        const name = prompt("नवीन फील्डचे नाव टाका:");
        if (!name || !name.trim()) return;
        sec.fields.push([name.trim()]);
        saveDB();
        renderCustom();
      };

      const addSubBtn = document.createElement("button");
      addSubBtn.type = "button";
      addSubBtn.className = "btn-b";
      addSubBtn.textContent = "+ ADD SUB-DROPDOWN";
      addSubBtn.onclick = () => {
        const choice = prompt("कोणता सब-ड्रॉपडाऊन हवा?\n1 = BREAKER\n2 = PANEL\n3 = ENERGY METER\n4 = PQM\n5 = RELAY\n6 = CT\n7 = PT 33KV\n8 = PT 11KV", "1");
        const types = {
          "1": ["breaker", "BREAKER DETAILS"],
          "2": ["panel", "BREAKER PANEL DETAILS"],
          "3": ["meter", "ENERGY METER DETAILS"],
          "4": ["pqm", "PQM (POWER QUALITY METER)"],
          "5": ["relay", "RELAY DETAILS"],
          "6": ["ct", "CT DETAILS"],
          "7": ["pt33", "PT 33KV DETAILS"],
          "8": ["pt11", "PT 11KV DETAILS"]
        };
        const picked = types[choice] || ["breaker", prompt("सब-ड्रॉपडाऊनचे नाव टाका:") || "CUSTOM DETAILS"];
        sec.subs.push({ id: uid("csub"), title: picked[1], type: picked[0] });
        saveDB();
        renderCustom();
      };

      const delSec = document.createElement("button");
      delSec.type = "button";
      delSec.className = "btn-r";
      delSec.textContent = "DELETE SECTION";
      delSec.onclick = () => {
        if (!confirm('"' + sec.title + '" डिलिट करायचे का?')) return;
        db.customSections = db.customSections.filter(x => x.id !== sec.id);
        saveDB("डिलिट केले.");
        renderCustom();
      };

      bar.append(addFld, addSubBtn, delSec);
      body.append(bar);
      dd.append(body);
      holder.append(dd);
    });
  }

  /* ---------- RENDER ALL SECTIONS ---------- */
  function render() {
    const app = document.getElementById("app");
    if (!app) return;
    app.innerHTML = "";

    // 1. DASHBOARD
    const dash = makeMain("sec_dash", "DASHBOARD", "#1e293b", false, false, true);
    dash.append(makeSub("dash", "SUB-STATION INFO", [
      ["ZONE"],["CIRCLE"],["DIVISION"],["SUB-DIVISION"],["SECTION"],["SUB-STATION"],
      ["ESTABLISH YEAR","number"],["MO. NO.","tel"],["EMAIL","email"],["VILLAGE"]
    ]));
    app.append(dash);

    // 2. 33KV MAIN INCOMER
    const m33 = makeMain("sec_m33", "33KV MAIN INCOMER", "#15803d", true, true, false);
    addStandardSubs(m33, "m33", true, { basic: [["CODE"],["SOURCE SUBSTATION"],["LINE LENGTH"]], meter: true, pqm: false, pt: true });
    appendSavedExtraSubs(m33, "sec_m33");
    app.append(m33);

    // 3. 33KV INCOMER 1, 2, 3
    [1, 2, 3].forEach(n => {
      const key = "sec_inc33_" + n;
      const s = makeMain(key, "33KV INCOMER NO. " + n, "#16a34a", true, true, false);
      addStandardSubs(s, "inc33_" + n, true, { basic: [["CODE"]], meter: true, pqm: true, pt: true });
      appendSavedExtraSubs(s, key);
      app.append(s);
    });

    // 4. TRANSFORMER 1, 2, 3
    [1, 2, 3].forEach(n => {
      const key = "sec_tx_" + n;
      const s = makeMain(key, "TRANSFORMER NO. " + n, "#0f4c81", true, false, false);
      s.append(
        makeSub("tx" + n + "_d", "TRANSFORMER " + n + " DETAILS", [
          ["MAKE", null, "txMake"],["SR. NO."],["CAPACITY"],["VOLTAGE HV"],["VOLTAGE LV"],["CURRENT HV"],["CURRENT LV"],
          ["VECTOR GROUP"],["CORE & WDG"],["WEIGHT OF OIL"],["TOTAL WEIGHT"],["OIL QUANTITY"],
          ["MFG DATE","date"],["CHARGED DATE","date"],["COMMISSION DATE","date"]
        ]),
        makeSub("tx" + n + "_p", "TRANSFORMER " + n + " PANEL DETAILS", F_PANEL),
        makeSub("tx" + n + "_oltc", "TRANSFORMER " + n + " OLTC DETAILS", [
          ["MAKE"],["SR. NO."],["RATED VOLTAGE"],["RATED CURRENT"],["WORKING CURRENT"],
          ["NO. OF STEP","number"],["RATED STEP VOLTAGE"],["WEIGHT WITHOUT OIL"],["OIL WEIGHT"],
          ["QTY. OF OIL (LTR)"],["TOTAL WEIGHT"],["MFG DATE","date"],["CHARGED DATE","date"],["COMMISSION DATE","date"]
        ]),
        makeSub("tx" + n + "_oltcp", "TRANSFORMER OLTC " + n + " PANEL DETAILS", F_PANEL)
      );
      appendSavedExtraSubs(s, key);
      app.append(s);
    });

    // 5. 11KV INCOMER 1, 2, 3
    [1, 2, 3].forEach(n => {
      const key = "sec_inc11_" + n;
      const s = makeMain(key, "11KV INCOMER NO. " + n, "#ca8a04", true, false, false);
      addStandardSubs(s, "inc11_" + n, false, { basic: [["CODE"]], meter: true, pqm: true, pt: true });
      appendSavedExtraSubs(s, key);
      app.append(s);
    });

    // 6. CAPACITOR BANK 1, 2, 3
    [1, 2, 3].forEach(n => {
      const key = "sec_cap_" + n;
      const s = makeMain(key, "CAPACITOR BANK NO. " + n, "#0284c7", true, false, false);
      addStandardSubs(s, "cap_" + n, false, {
        basic: [["CODE"],["CAPACITY"],["CHARGED DATE","date"],["COMMISSION DATE","date"]], meter: false, pqm: false, pt: false
      });
      appendSavedExtraSubs(s, key);
      app.append(s);
    });

    // 7. SOLAR FEEDER 1, 2, 3
    [1, 2, 3].forEach(n => {
      const key = "sec_sol_" + n;
      const s = makeMain(key, "SOLAR FEEDER NO. " + n, "#ea580c", true, false, false);
      addStandardSubs(s, "sol_" + n, false, {
        basic: [["CODE"],["CAPACITY"],["CHARGED DATE","date"]], meter: true, pqm: false, pt: true
      });
      appendSavedExtraSubs(s, key);
      app.append(s);
    });

    // 8. OUTGOING AG AND GT FEEDER
    const groups = [
      { inc: 1, ag: 3, gt: 1 },
      { inc: 2, ag: 3, gt: 1 },
      { inc: 3, ag: 1, gt: 1 }
    ];
    const outMain = makeMain("sec_out", "OUTGOING AG AND GT FEEDER", "#0f766e", false, false, false);
    groups.forEach(g => {
      const incDd = document.createElement("details");
      incDd.className = "sub";
      const incKey = "out_inc_" + g.inc;
      const title = "INCOMER " + g.inc + " (" + g.ag + " AG + " + g.gt + " गावठाण)";
      incDd.dataset.title = title;
      incDd.dataset.statusKey = incKey;
      incDd.style.setProperty("--sub-color", "#0f4c81");
      incDd.style.setProperty("--sub-bg", "#eef5fc");
      incDd.innerHTML = createSummaryHtml(title);
      applyStatusBadge(incDd, incKey);

      const incTb = document.createElement("div");
      incTb.className = "sub-toolbar";
      incTb.append(createStatusSelect(incDd, incKey));
      incDd.append(incTb);

      const feeders = [];
      for (let i = 1; i <= g.ag; i++) feeders.push("AG FEEDER " + i);
      for (let i = 1; i <= g.gt; i++) feeders.push("गावठाण FEEDER " + i);

      feeders.forEach((fname, idx) => {
        const fKey = "out_" + g.inc + "_" + idx;
        const fDd = document.createElement("details");
        fDd.className = "sub";
        fDd.dataset.title = fname;
        fDd.dataset.statusKey = fKey;
        const theme = getSubTheme(fname);
        fDd.style.setProperty("--sub-color", theme[0]);
        fDd.style.setProperty("--sub-bg", theme[1]);
        fDd.innerHTML = createSummaryHtml(fname);

        const fTb = document.createElement("div");
        fTb.className = "sub-toolbar";
        fTb.append(createStatusSelect(fDd, fKey));
        const fPdf = document.createElement("button");
        fPdf.type = "button";
        fPdf.className = "btn-b";
        fPdf.style.fontSize = "10.5px";
        fPdf.style.padding = "5px 9px";
        fPdf.textContent = "PDF";
        fPdf.onclick = () => generateCleanA4Pdf(fDd, fname);
        fTb.append(fPdf);
        fTb.append(createAddSubButton(fDd, fKey, false));
        fDd.append(fTb);
        applyStatusBadge(fDd, fKey);

        addStandardSubs(fDd, fKey, false, {
          basic: [["NAME"],["CODE"],["CHARGED DATE","date"]], meter: true, pqm: false, pt: true
        });
        appendSavedExtraSubs(fDd, fKey);
        incDd.append(fDd);
      });
      outMain.append(incDd);
    });
    app.append(outMain);

    // 9. SDT
    const sdtMain = makeMain("sec_sdt", "SDT (SPECIAL DESIGN TRANSFORMER - AG ONLY)", "#9f1239", false, false, false);
    groups.forEach(g => {
      const incKey = "sdt_inc_" + g.inc;
      const incDd = document.createElement("details");
      incDd.className = "sub";
      const title = "INCOMER " + g.inc + " (" + g.ag + " AG)";
      incDd.dataset.title = title;
      incDd.dataset.statusKey = incKey;
      incDd.style.setProperty("--sub-color", "#9a3412");
      incDd.style.setProperty("--sub-bg", "#fff7ed");
      incDd.innerHTML = createSummaryHtml(title);
      applyStatusBadge(incDd, incKey);

      for (let i = 1; i <= g.ag; i++) {
        const label = "AG FEEDER " + i;
        const id = "sdt_" + g.inc + "_ag_" + i;
        incDd.append(
          makeSub(id, "SDT - " + label, [
            ["CONNECT AG FEEDER NAME"],
            ["MAKE"],
            ["RATED VOLTAGE"],
            ["RATED CURRENT"],
            ["CHARGED DATE", "date"],
            ["STATUS", null, "eqStatus"]
          ]),
          makeSub(id + "_rel", "SDT RELAY - " + label, [
            ["MAKE", null, "relay"],
            ["TYPE", null, "relayType"],
            ["CT RATIO", null, "ct"],
            ["CT CONNECT"],
            ["STATUS", null, "eqStatus"]
          ])
        );
      }
      sdtMain.append(incDd);
    });
    app.append(sdtMain);

    // 10. SUB STATION TRANSFORMER
    const sst = makeMain("sec_sst", "SUB STATION TRANSFORMER", "#334155", true, false, false);
    sst.append(
      makeSub("sst_m", "TRANSFORMER DETAILS", [["MAKE", null, "txMake"],["TYPE"],["CAPACITY"]]),
      makeSub("sst_em", "ENERGY METER DETAILS", F_METER),
      makeSub("sst_p", "SUB STATION TRANSFORMER PANEL", [["MAKE"],["TYPE"],["MFG YEAR","number"]])
    );
    appendSavedExtraSubs(sst, "sec_sst");
    app.append(sst);

    // 11. BATTERY SET AND CHARGER
    const bat = makeMain("sec_bat", "BATTERY SET AND CHARGER DETAILS", "#6d28d9", true, false, false);
    bat.append(makeSub("bat", "BATTERY & CHARGER", [
      ["MAKE"],["TYPE"],["CELL"],["INPUT VOLT", null, "acVolt"],["OUTPUT VOLT", null, "dcVolt"],["INPUT CURRENT"],["OUTPUT CURRENT"],["MFG YEAR","number"]
    ]));
    appendSavedExtraSubs(bat, "sec_bat");
    app.append(bat);

    // 12. CUSTOM EDITING
    const cust = makeMain("sec_custom", "CUSTOM EDITING (नवीन EQUIPMENT सेक्शन)", "#475569", false, false, false);
    const box = document.createElement("div");
    box.className = "custom-box";
    box.innerHTML =
      '<div class="row"><div class="lbl"><span>NEW EQUIPMENT SECTION HEADLINE</span></div><input type="text" id="custTitle" placeholder="उदा. LIGHTNING ARRESTOR / ISOLATOR"></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;"><button type="button" class="btn-g" id="addCustSec">+ CREATE SECTION</button></div>';
    cust.append(box);

    const holder = document.createElement("div");
    holder.id = "custHolder";
    cust.append(holder);
    app.append(cust);

    box.querySelector("#addCustSec").onclick = () => {
      const inp = box.querySelector("#custTitle");
      const title = inp.value.trim();
      if (!title) return toast("कृपया सेक्शनचे नाव टाका.");
      db.customSections.push({ id: uid("cs"), title: title, fields: [], subs: [] });
      inp.value = "";
      saveDB("नवीन सेक्शन तयार झाले!");
      renderCustom();
    };

    renderCustom();
    updateHeaderSubstation();
  }

  document.addEventListener("DOMContentLoaded", () => {
    const saveBtn = document.getElementById("saveBtn");
    const fullPdfBtn = document.getElementById("fullPdfBtn");
    const toggleBtn = document.getElementById("toggleBtn");
    const resetBtn = document.getElementById("resetBtn");

    if (saveBtn) saveBtn.onclick = () => saveDB("डेटा सेव्ह झाला!");
    if (fullPdfBtn) fullPdfBtn.onclick = () => generateCleanA4Pdf(null, "Full Substation Report");

    let expanded = false;
    if (toggleBtn) {
      toggleBtn.onclick = function () {
        expanded = !expanded;
        document.querySelectorAll("#app details").forEach(d => { d.open = expanded; });
        this.textContent = expanded ? "COLLAPSE ALL" : "EXPAND ALL";
      };
    }

    if (resetBtn) {
      resetBtn.onclick = () => {
        if (!confirm("सर्व डेटा डिलिट करायचा आहे का?")) return;
        localStorage.removeItem(KEY);
        location.reload();
      };
    }

    loadDB();
    render();
  });
})();
