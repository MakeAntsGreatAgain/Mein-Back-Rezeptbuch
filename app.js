/* Rezeptbuch M1: Rezept erfassen (mit Vorgaben-Dropdowns), speichern (localStorage),
   als Liste anzeigen. Keine Abhängigkeiten, läuft offline. */
"use strict";
var KEY = "rezeptbuch.v1";

/* Übliche Backzutaten und Einheiten für die Dropdowns */
var INGREDIENTS = ["Mehl", "Zucker", "Butter", "Milch", "Eier", "Backpulver",
  "Salz", "Vanillezucker", "Kakao", "Hefe", "Speisestärke", "Margarine",
  "Sahne", "Apfelmus", "Zimt"];

/* Schnell-Vorgaben: [Anzeige, Menge, Einheit, Zutat] */
var PRESETS = [
  [100, "g", "Mehl"], [250, "g", "Mehl"], [500, "g", "Mehl"],
  [100, "g", "Zucker"], [200, "g", "Zucker"],
  [100, "g", "Butter"], [250, "g", "Butter"],
  [250, "ml", "Milch"], [1, "Stück", "Eier"], [2, "Stück", "Eier"],
  [1, "Packung", "Backpulver"], [1, "Packung", "Vanillezucker"],
  [1, "TL", "Salz"], [50, "g", "Kakao"], [10, "g", "Hefe"], [1, "TL", "Zimt"]
];
var UNITS = ["g", "kg", "ml", "l", "TL", "EL", "Prise", "Stück", "Packung", "Tasse"];

/* Eigene Zutaten: neben den Vorgaben frei eintragbar; beim Speichern gemerkt,
   damit sie im Dropdown der nächsten Eingabe wieder auftauchen */
var CUSTOM_KEY = "rezeptbuch.zutaten.v1";
function customList() {
  try { return JSON.parse(localStorage.getItem(CUSTOM_KEY) || "[]"); }
  catch (err) { return []; }
}
function saveCustom(arr) {
  try { localStorage.setItem(CUSTOM_KEY, JSON.stringify(arr)); } catch (err) {}
  fillPresets();   /* Schnell-Vorgaben-Dropdown sofort mit aktualisieren */
}
function ingNames() { return INGREDIENTS.concat(customList()); }
function makeIngSelect(value) {
  var s = document.createElement("select");
  s.className = "ing";
  var names = ingNames();   /* einmal parsen, nicht pro Option */
  names.forEach(function (n) {
    var op = document.createElement("option");
    op.value = n; op.textContent = n;
    s.appendChild(op);
  });
  s.value = (value && names.indexOf(value) >= 0) ? value : "Mehl";
  return s;
}

/* Zutat im Dropdown sicherstellen und waehlen (fuer eigene Zutaten) */
function setIng(s, name) {
  var found = false;
  for (var i = 0; i < s.options.length; i++)
    if (s.options[i].value === name) { found = true; break; }
  if (!found) {
    var op = document.createElement("option");
    op.value = name; op.textContent = name;
    s.appendChild(op);
  }
  s.value = name;
}

var rowsBox = document.getElementById("rows");
var presetSel = document.getElementById("preset");
var titelInp = document.getElementById("titel");
var schritteTa = document.getElementById("schritte");
var editId = null;   /* id des Rezepts, das gerade geändert wird (null = neu) */
var tagsInp = document.getElementById("tags");
var tagFilter = "";  /* aktiver Schlagwort-Filter ("" = alle) */

/* ---------- Dezente Status-Meldung (statt Pop-ups) ---------- */
var statusTimer = null;
function zeigStatus(msg, ok) {
  var el = document.getElementById("status");
  el.hidden = false;
  el.textContent = msg;
  el.className = "status " + (ok ? "ok" : "fehler");
  clearTimeout(statusTimer);
  statusTimer = setTimeout(function () { el.hidden = true; }, 6000);
}

function makeSelect(options, value) {
  var s = document.createElement("select");
  options.forEach(function (o) {
    var op = document.createElement("option");
    op.value = o; op.textContent = o;
    s.appendChild(op);
  });
  s.value = value;
  return s;
}

/* Mengen-Vorschläge passend zur gewählten Einheit (Datalist pro Zeile) */
var MENGEN = {
  "g":      [10, 25, 50, 75, 100, 125, 150, 200, 250, 300, 400, 500, 750, 1000],
  "kg":     [0.25, 0.5, 1, 1.5, 2, 3, 5],
  "ml":     [10, 25, 50, 75, 100, 125, 150, 200, 250, 300, 500, 750, 1000],
  "l":      [0.5, 1, 1.5, 2],
  "TL":     [0.5, 1, 2, 3, 4, 5],
  "EL":     [0.5, 1, 2, 3, 4, 5],
  "Prise":  [1, 2, 3],
  "Stück":  [1, 2, 3, 4, 6],
  "Packung": [1, 2],
  "Tasse":  [0.5, 1, 1.5, 2]
};
var dlSeq = 0;
function mengenFuellen(dl, einheit) {
  dl.innerHTML = "";
  (MENGEN[einheit] || []).forEach(function (v) {
    var op = document.createElement("option");
    op.value = String(v);
    dl.appendChild(op);
  });
}

/* Eine Zutatenzeile: Menge (Zahlenfeld mit Vorschlägen), Einheit-Dropdown,
   Zutat-Dropdown, Löschen-Knopf */
function addRow(menge, einheit, zutat) {
  var row = document.createElement("div");
  row.className = "ing-row";

  var m = document.createElement("input");
  m.type = "number"; m.className = "menge";
  m.inputMode = "decimal"; m.placeholder = "Menge";
  if (menge) m.value = menge;

  /* eigene Datalist pro Zeile, hängt an der gewählten Einheit */
  var dl = document.createElement("datalist");
  dl.id = "mgList" + (++dlSeq);
  m.setAttribute("list", dl.id);

  var e = makeSelect(UNITS, einheit || "g");
  mengenFuellen(dl, e.value);
  e.addEventListener("change", function () { mengenFuellen(dl, e.value); });
  row.appendChild(dl);

  var z = makeIngSelect(zutat || "Mehl");
  /* Freitext für eigene Zutaten: der ✎-Knopf blendet das Feld ein
     (zuverlässiger als eine versteckte Dropdown-Option, auch per Touch) */
  var zb = document.createElement("button");
  zb.type = "button"; zb.className = "zedit"; zb.textContent = "✎";
  zb.title = "Eigene Zutat eintragen";
  var zi = document.createElement("input");
  zi.type = "text"; zi.className = "zcustom"; zi.placeholder = "Zutat eintragen";
  zi.hidden = true;
  zb.addEventListener("click", function () {
    zi.hidden = !zi.hidden;
    if (!zi.hidden) zi.focus();
  });
  /* Nach Eingabe uebernimmt das Dropdown die eigene Zutat (statt "Mehl"
     drueber zu lassen); Enter bestaetigt, Feld schliesst sich wieder */
  zi.addEventListener("change", function () {
    var name = zi.value.trim();
    if (!name) return;
    setIng(z, name);
    var cus = customList();
    if (cus.indexOf(name) < 0) { cus.push(name); saveCustom(cus); }
    zi.hidden = true;
  });
  zi.addEventListener("keydown", function (ev) {
    if (ev.key === "Enter") { ev.preventDefault(); zi.blur(); }
  });
  var zc = document.createElement("div"); zc.className = "zcell";
  zc.appendChild(z); zc.appendChild(zb); zc.appendChild(zi);

  var del = document.createElement("button");
  del.className = "rowdel"; del.type = "button"; del.textContent = "×";
  del.title = "Zeile entfernen";
  del.addEventListener("click", function () { row.remove(); });

  row.appendChild(m); row.appendChild(e); row.appendChild(zc); row.appendChild(del);
  rowsBox.appendChild(row);
  return row;
}

/* Vorgaben-Dropdown befüllen: Eintrag "100 g Mehl" füllt eine neue Zeile;
   eigene Zutaten haengen ebenfalls dran und waehlen in der Zeile die Zutat */
function fillPresets() {
  while (presetSel.options.length > 1) presetSel.remove(1);  /* Platzhalter bleibt */
  PRESETS.forEach(function (p, i) {
    var op = document.createElement("option");
    op.value = String(i);
    op.textContent = p[0] + " " + p[1] + " " + p[2];
    presetSel.appendChild(op);
  });
  customList().forEach(function (n) {
    var op = document.createElement("option");
    op.value = "c:" + n;
    op.textContent = n + " (eigene Zutat)";
    presetSel.appendChild(op);
  });
}
fillPresets();
presetSel.addEventListener("change", function () {
  var v = presetSel.value;
  if (v.indexOf("c:") === 0) {
    addRow(null, null, v.slice(2));
  } else {
    var i = parseInt(v, 10);
    if (!isNaN(i)) {
      var p = PRESETS[i];
      addRow(p[0], p[1], p[2]);
    }
  }
  presetSel.value = "";
});

document.getElementById("btnAddRow").addEventListener("click", function () { addRow(); });

/* ---------- Speichern ---------- */
function readRows() {
  var out = [];
  var rows = rowsBox.querySelectorAll(".ing-row");
  for (var i = 0; i < rows.length; i++) {
    var m = rows[i].querySelector(".menge").value.trim();
    var sels = rows[i].querySelectorAll("select");
    var e = sels[0].value;
    var zi = rows[i].querySelector(".zcustom");
    var zz = (zi && !zi.hidden) ? zi.value.trim() : sels[1].value;
    if (m === "" || !zz) continue;   /* Zeile ohne Menge oder ohne Zutat wird nicht gespeichert */
    out.push({ m: m, e: e, z: zz });
  }
  return out;
}

function save() {
  var titel = titelInp.value.trim();
  if (!titel) { alert("Bitte zuerst einen Titel eingeben."); titelInp.focus(); return; }
  var zutaten = readRows();
  /* Eigene Zutaten merken, damit sie im Dropdown der nächsten Eingabe wieder auftauchen */
  var cus = customList(), neu = false;
  zutaten.forEach(function (a) {
    if (INGREDIENTS.indexOf(a.z) < 0 && cus.indexOf(a.z) < 0) { cus.push(a.z); neu = true; }
  });
  if (neu) saveCustom(cus);
  var schritte = schritteTa.value.split("\n").map(function (s) { return s.trim(); })
    .filter(function (s) { return s; });
  if (!zutaten.length && !schritte.length) {
    alert("Noch nichts erfasst: bitte mindestens eine Zutat oder einen Schritt eintragen.");
    return;
  }
  var tags = tagsInp.value.split(",").map(function (s) { return s.trim(); })
    .filter(function (s) { return s; });
  var list = load();
  var eintrag = { id: (editId !== null ? editId : Date.now()),
                  titel: titel, zutaten: zutaten, schritte: schritte,
                  tags: tags };
  if (editId !== null) {
    var idx = -1;
    for (var i = 0; i < list.length; i++) if (list[i].id === editId) { idx = i; break; }
    if (idx >= 0) list[idx] = eintrag; else list.push(eintrag);
  } else {
    list.push(eintrag);
  }
  try { localStorage.setItem(KEY, JSON.stringify(list)); }
  catch (err) {
    alert("Speichern fehlgeschlagen (evtl. lokaler Speicher voll): " + err.message);
    return;
  }
  var warEdit = (editId !== null);
  resetForm();
  render();
  zeigStatus(warEdit ? "Änderungen gespeichert." : "Rezept gespeichert.", true);
}

function load() {
  try {
    var arr = JSON.parse(localStorage.getItem(KEY) || "[]");
    if (!Array.isArray(arr)) return [];
    /* Absicherung gegen beschädigte Fremddaten: Felder sauber machen,
       damit render() nie über fehlende Arrays stolpert */
    return arr.filter(function (r) {
      return r && typeof r === "object" && r.titel;
    }).map(function (r) {
      if (!Array.isArray(r.zutaten)) r.zutaten = [];
      if (!Array.isArray(r.schritte)) r.schritte = [];
      if (!Array.isArray(r.tags)) r.tags = [];
      delete r.foto;   /* alte Fotodaten aus früherer Version verwerfen */
      return r;
    });
  } catch (err) { return []; }
}

/* Zutatenzeile als Fließtext, z. B. „250 g Mehl · 2 Stück Eier" */
function zutatText(r) {
  return r.zutaten.map(function (a) {
    return (a.m ? a.m + " " : "") + a.e + " " + a.z;
  }).join(" · ");
}

/* ---------- Liste (mit Suche, Ändern und Löschen) ---------- */
function render() {
  var all = load();
  var q = (document.getElementById("suche").value || "").trim().toLowerCase();
  var list = all.filter(function (r) {
    if (tagFilter && (!Array.isArray(r.tags) || r.tags.indexOf(tagFilter) < 0))
      return false;
    if (!q) return true;
    if (r.titel.toLowerCase().indexOf(q) >= 0) return true;
    for (var i = 0; i < r.zutaten.length; i++)
      if (r.zutaten[i].z.toLowerCase().indexOf(q) >= 0) return true;
    if (Array.isArray(r.tags))
      for (var t = 0; t < r.tags.length; t++)
        if (String(r.tags[t]).toLowerCase().indexOf(q) >= 0) return true;
    return false;
  });
  /* Sortierung: eigene Reihenfolge, Titel A–Z / Z–A, neueste zuerst */
  var sort = document.getElementById("sortSel").value;
  if (sort === "az") list.sort(function (a, b) { return a.titel.localeCompare(b.titel, "de"); });
  else if (sort === "za") list.sort(function (a, b) { return b.titel.localeCompare(a.titel, "de"); });
  else if (sort === "neu") list.sort(function (a, b) { return b.id - a.id; });
  var box = document.getElementById("karten");
  box.innerHTML = "";
  document.getElementById("anzahl").textContent =
    (q || tagFilter) ? "(" + list.length + " von " + all.length + ")"
      : (all.length ? "(" + all.length + ")" : "");
  renderTagFilter(all);   /* Liste mitgeben: kein zweiter localStorage-Lesedurchlauf */
  if (!list.length) {
    var p = document.createElement("p");
    p.className = "leer";
    p.textContent = q ? "Kein Treffer für „" + q + "“."
                      : "Noch keine Rezepte gespeichert.";
    box.appendChild(p);
    return;
  }
  list.forEach(function (r) {
    var card = document.createElement("div");
    card.className = "rezept";
    var h = document.createElement("h3");
    h.textContent = r.titel;
    card.appendChild(h);
    if (Array.isArray(r.tags) && r.tags.length) {
      var cw = document.createElement("div");
      cw.className = "chips";
      r.tags.forEach(function (tg) {
        var sp = document.createElement("span");
        sp.textContent = tg;
        cw.appendChild(sp);
      });
      card.appendChild(cw);
    }
    if (r.zutaten.length) {
      var z = document.createElement("p");
      z.className = "zut";
      z.textContent = zutatText(r);
      card.appendChild(z);
    }
    if (r.schritte.length) {
      var ol = document.createElement("ol");
      r.schritte.forEach(function (s) {
        var li = document.createElement("li");
        li.textContent = s;
        ol.appendChild(li);
      });
      card.appendChild(ol);
    }
    /* Aktionsleiste: Ändern und zweistufiges Löschen (ohne Popup-Dialog) */
    var akt = document.createElement("div");
    akt.className = "aktionen";
    var bP = document.createElement("button");
    bP.type = "button"; bP.className = "ghost"; bP.textContent = "Drucken";
    bP.title = "Nur dieses Rezept drucken/speichern";
    bP.addEventListener("click", function () {
      buildPrint([r]);
      window.print();
    });
    var bE = document.createElement("button");
    bE.type = "button"; bE.className = "ghost"; bE.textContent = "Ändern";
    bE.addEventListener("click", function () { startEdit(r); });
    var bD = document.createElement("button");
    bD.type = "button"; bD.className = "ghost"; bD.textContent = "Löschen";
    bD.addEventListener("click", function () {
      if (bD.dataset.armed) { deleteRec(r.id); return; }
      bD.dataset.armed = "1";
      bD.textContent = "Sicher löschen?";
      setTimeout(function () {
        bD.dataset.armed = "";
        bD.textContent = "Löschen";
      }, 4000);
    });
    akt.appendChild(bP); akt.appendChild(bE); akt.appendChild(bD);
    card.appendChild(akt);
    box.appendChild(card);
  });
}

/* ---------- Schlagwort-Filter: Knopf-Reihe über der Liste ---------- */
function renderTagFilter(all) {
  var box = document.getElementById("tagFilter");
  box.innerHTML = "";
  var seen = {}, tags = [];
  all.forEach(function (r) {
    (Array.isArray(r.tags) ? r.tags : []).forEach(function (t) {
      if (t && !seen[t]) { seen[t] = 1; tags.push(t); }
    });
  });
  if (!tags.length) return;   /* noch nichts zu filtern */
  function mk(label, val) {
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    if (tagFilter === val) b.className = "aktiv";
    b.addEventListener("click", function () {
      tagFilter = val;
      render();
    });
    return b;
  }
  box.appendChild(mk("Alle", ""));
  tags.forEach(function (t) { box.appendChild(mk(t, t)); });
}

function deleteRec(id) {
  var list = load().filter(function (r) { return r.id !== id; });
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (err) {}
  if (editId === id) resetForm();
  render();
  zeigStatus("Rezept gelöscht.", true);
}

/* ---------- Ändern: Rezept ins Formular laden ---------- */
function startEdit(r) {
  editId = r.id;
  titelInp.value = r.titel;
  schritteTa.value = r.schritte.join("\n");
  tagsInp.value = (Array.isArray(r.tags) ? r.tags : []).join(", ");
  rowsBox.innerHTML = "";
  r.zutaten.forEach(function (a) {
    var row = addRow(a.m, a.e, a.z);
    if (INGREDIENTS.indexOf(a.z) < 0) {   /* eigene Zutat: Dropdown kann sie waehlen */
      setIng(row.querySelectorAll("select")[1], a.z);
    }
  });
  if (!r.zutaten.length) addRow();
  document.getElementById("editInfo").textContent = "Rezept wird geändert: " + r.titel;
  document.getElementById("editBox").hidden = false;
  document.getElementById("btnSave").textContent = "Änderungen speichern";
  document.getElementById("formCard").scrollIntoView({ behavior: "smooth" });
}

function resetForm() {
  editId = null;
  titelInp.value = "";
  schritteTa.value = "";
  tagsInp.value = "";
  rowsBox.innerHTML = "";
  addRow();
  document.getElementById("editBox").hidden = true;
  document.getElementById("btnSave").textContent = "Rezept speichern";
}

document.getElementById("btnSave").addEventListener("click", save);
/* Suche leicht entprellen: nicht bei jedem Tastenschlag neu zeichnen */
var sucheTimer = null;
document.getElementById("suche").addEventListener("input", function () {
  clearTimeout(sucheTimer);
  sucheTimer = setTimeout(render, 150);
});
document.getElementById("sortSel").addEventListener("change", render);
document.getElementById("btnCancelEdit").addEventListener("click", resetForm);

/* ---------- Rezepte als PDF speichern ----------
   Baut eine Druckansicht (nur auf Papier sichtbar) und öffnet den
   Browser-Druckdialog; dort lässt sich "Als PDF speichern" wählen.
   Übergeben wird die Liste der zu druckenden Rezepte (alle oder einzeln). */
function buildPrint(list) {
  var root = document.getElementById("printRoot");
  root.innerHTML = "";
  var kopf = document.createElement("div");
  kopf.className = "kopf";
  var h = document.createElement("h1");
  h.textContent = (list.length === 1) ? list[0].titel : "Mein Back-Rezeptbuch";
  kopf.appendChild(h);
  var d = document.createElement("p");
  d.className = "pd";
  d.textContent = "Stand: " + new Date().toLocaleDateString("de-DE");
  kopf.appendChild(d);
  root.appendChild(kopf);
  list.forEach(function (r) {
    var c = document.createElement("div");
    c.className = "rezept-p";
    var h2 = document.createElement("h2");
    h2.textContent = r.titel;
    c.appendChild(h2);
    if (Array.isArray(r.tags) && r.tags.length) {
      var tgp = document.createElement("p");
      tgp.className = "tag-p";
      tgp.textContent = r.tags.join(" · ");
      c.appendChild(tgp);
    }
    if (r.zutaten.length) {
      var ht = document.createElement("h3");
      ht.textContent = "Zutaten";
      c.appendChild(ht);
      var ul = document.createElement("ul");
      r.zutaten.forEach(function (a) {
        var li = document.createElement("li");
        var q = document.createElement("span");
        q.className = "q";   /* Menge+Einheit fetter, Name normal (Druckansicht) */
        q.textContent = (a.m ? a.m + " " : "") + a.e;
        li.appendChild(q);
        li.appendChild(document.createTextNode(" " + a.z));
        ul.appendChild(li);
      });
      c.appendChild(ul);
    }
    if (r.schritte.length) {
      var hs = document.createElement("h3");
      hs.textContent = "Zubereitung";
      c.appendChild(hs);
      var ol = document.createElement("ol");
      r.schritte.forEach(function (s2) {
        var li = document.createElement("li");
        li.textContent = s2;
        ol.appendChild(li);
      });
      c.appendChild(ol);
    }
    root.appendChild(c);
  });
  return list.length;
}
document.getElementById("btnPrint").addEventListener("click", function () {
  var alle = load();
  if (!alle.length) { zeigStatus("Noch keine Rezepte zum Speichern.", false); return; }
  buildPrint(alle);
  window.print();
});

/* Start: eine leere Zeile + Liste anzeigen */
addRow();
render();

/* ---------- Backup: Export als JSON-Datei / Import aus Datei ----------
   Export: alle Rezepte + eigene Zutaten als .json-Datei herunterladen.
   Import: Rezepte aus einer solchen Datei zusammenfügen (bestehende
   Rezepte mit gleicher Id bleiben unberührt, nichts wird überschrieben). */
function safeStr(v) { return (v == null ? "" : String(v)).trim(); }

function sanitizeRezept(r) {
  if (!r || typeof r !== "object") return null;
  var titel = safeStr(r.titel);
  if (!titel) return null;
  var zutaten = Array.isArray(r.zutaten) ? r.zutaten.map(function (a) {
    a = a || {};
    return { m: safeStr(a.m), e: safeStr(a.e) || "g", z: safeStr(a.z) };
  }).filter(function (a) { return a.z; }) : [];
  var schritte = Array.isArray(r.schritte)
    ? r.schritte.map(safeStr).filter(function (s) { return s; }) : [];
  var id = (typeof r.id === "number" && r.id) ? r.id
         : Date.now() + Math.floor(Math.random() * 100000);
  var tags = Array.isArray(r.tags)
    ? r.tags.map(safeStr).filter(function (s) { return s; }) : [];
  return { id: id, titel: titel, zutaten: zutaten, schritte: schritte,
           tags: tags };
}

function exportBackup() {
  var dat = {
    app: "rezeptbuch", version: 1,
    datum: new Date().toISOString(),
    rezepte: load(),
    zutaten: customList()
  };
  var blob = new Blob([JSON.stringify(dat, null, 2)], { type: "application/json" });
  var a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "rezeptbuch-backup-" + new Date().toISOString().slice(0, 10) + ".json";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  zeigStatus("Backup-Datei wurde heruntergeladen.", true);
}

function importBackupFile(file) {
  var reader = new FileReader();
  reader.onload = function () {
    var dat;
    try { dat = JSON.parse(reader.result); }
    catch (err) { zeigStatus("Diese Datei ist kein gültiges JSON-Backup.", false); return; }
    var roh = Array.isArray(dat) ? dat
            : (dat && Array.isArray(dat.rezepte) ? dat.rezepte : null);
    if (!roh) { zeigStatus("In der Datei wurden keine Rezepte gefunden.", false); return; }
    var neuListe = [];
    roh.forEach(function (r) { var s = sanitizeRezept(r); if (s) neuListe.push(s); });
    if (!neuListe.length) { zeigStatus("Die Datei enthielt keine verwertbaren Rezepte.", false); return; }
    var cur = load();
    var ids = cur.map(function (r) { return r.id; });
    var added = 0, skip = 0;
    neuListe.forEach(function (r) {
      if (ids.indexOf(r.id) >= 0) skip++;
      else { cur.push(r); ids.push(r.id); added++; }
    });
    try { localStorage.setItem(KEY, JSON.stringify(cur)); }
    catch (err) { zeigStatus("Import fehlgeschlagen: " + err.message, false); return; }
    /* eigene Zutaten aus dem Backup mit übernehmen */
    if (dat && Array.isArray(dat.zutaten)) {
      var cus = customList();
      dat.zutaten.forEach(function (n) {
        n = safeStr(n);
        if (n && cus.indexOf(n) < 0) cus.push(n);
      });
      saveCustom(cus);
    }
    zeigStatus("Import: " + added + " Rezept(e) hinzugefügt, " + skip + " waren schon vorhanden.", true);
    render();
  };
  reader.readAsText(file);
}

document.getElementById("btnExport").addEventListener("click", exportBackup);
var dateiInp = document.getElementById("datei");
document.getElementById("btnImport").addEventListener("click", function () {
  dateiInp.click();
});
dateiInp.addEventListener("change", function () {
  if (dateiInp.files && dateiInp.files[0]) importBackupFile(dateiInp.files[0]);
  dateiInp.value = "";   /* dieselbe Datei darf erneut importiert werden */
});

/* ---------- PWA: Service-Worker für Offline-Nutzung registrieren ---------- */
if ("serviceWorker" in navigator) {
  window.addEventListener("load", function () {
    navigator.serviceWorker.register("service-worker.js").catch(function (err) {
      console.warn("Service-Worker nicht registriert:", err);
    });
  });
}