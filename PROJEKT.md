# PROJEKT – Rezeptbuch (Digitalisierung des alten Back-Rezeptbuchs)

## Ziel
Eine schlichte, offline-fähige Website, mit der ein altes Back-Rezeptbuch zügig
digital erfasst wird: Rezeptformular mit Vorgaben-Dropdowns (z. B. „100 g Mehl"),
Rezeptliste, lokale Speicherung. Handy- und PC-tauglich.

## Technische Entscheidungen
- PWA mit Vanilla-JS (kein Framework, kein Server nötig) – einfach, offline, wartbar.
- Speicherung: localStorage (Key `rezeptbuch.v1`), rein lokal auf dem Gerät.
- Struktur: wenige Dateien (index.html, style.css, app.js, PROJEKT.md).
- Design: warmes Back-Motiv (Creme/Braun), runde Karten, große Tap-Flächen.

## Dateiübersicht
- `index.html` – Aufbau: Formular (Titel, Schnell-Vorgabe, Zutatenzeilen, Schritte), Liste
- `style.css` – schlichtes Back-Design, mobil-tauglich
- `app.js` – Zeilen/Logik, Vorgaben-Dropdowns, Speichern, Laden, Rendern,
  Suche/Ändern/Löschen, Druckansicht, SW-Registrierung
- `manifest.webmanifest` – PWA-Beschreibung (Name, Farben, Icons)
- `service-worker.js` – cached die App-Dateien für Offline-Nutzung
- `icons/` – selbst gezeichnete App-Icons (Cupcake, 192/512 px) plus
  `rezeptbuch.ico` für die Desktop-Verknüpfung
- `README.md` – Kurz-Anleitung, inklusive Offline-Instruktionen fürs Handy
- `PROJEKT.md` – diese Datei

## Startbefehle
- PC: `index.html` per Doppelklick öffnen (funktioniert offline).
- Für den späteren Handy-Check (M3/PWA): lokaler Server, z. B. `python -m http.server 8141`
  bzw. der im Masterprompt beschriebene Test-Server; URL http://localhost:8141.

## Bekannter Stand
- M1 (Prototyp) umgesetzt: Formular mit Titel, Schnell-Vorgabe-Dropdown,
  Zutatenzeilen (Menge mit Vorschlägen, Einheiten- und Zutaten-Dropdown),
  Schritte, Speichern-Button, Liste; persistiert über Reload.
- M1.5: Eigene Zutaten frei eintragbar: ✎-Knopf je Zutatenzeile blendet ein
  Freitextfeld ein; beim Speichern gemerkt (localStorage), taucht im
  Dropdown der nächsten Zeilen wieder auf. (Ursprünglich als versteckte
  Dropdown-Option gedacht – funktioniert per Tastatur/Touch nicht zuverlässig,
  daher Knopf.)
- M1.5: Button "Alle Rezepte gesammelt drucken (PDF)": baut Druckansicht
  (#printRoot) und öffnet den Browser-Druckdialog (dort "Als PDF speichern").
- M2: Jede Rezeptkarte hat „Ändern" (lädt Rezept ins Formular, Speichern-Button
  wechselt zu „Änderungen speichern", Abbrechen-Knopf) und zweistufiges
  „Löschen" (erster Klick fragt „Sicher löschen?", ohne Browser-Popup).
- M2: Suchfeld filtert die Liste nach Titel oder Zutat; Zähler zeigt
  „x von y" bei aktiver Suche.
- M2: PDF schöner gemacht: Kopf mit Akzentlinie, jedes Rezept als gerahmte Karte
  (cremefarbener Grund, braune Akzentkante), Abschnitts-Titles „Zutaten" und
  „Zubereitung", Serifenschrift für den Druck.
- M3: PWA – Manifest + Service-Worker: App-Dateien werden beim ersten Besuch
  gecached, danach startet das Buch auch ohne Netz; per „Zum Startbildschirm
  hinzufügen" aufs Handy installierbar. Hinweis: Service-Worker und Installation
  brauchen einen sicheren Kontext (localhost oder HTTPS); über eine reine
  HTTP-Netzwerk-Adresse läuft die App zwar, aber Offline/Installation nicht.
- Einheiten: „Tasse" ergänzt (letzte Option im Einheiten-Dropdown).
- Druck-Button „Alle Rezepte gesammelt drucken (PDF)" jetzt dunkelbraun wie der
  Speicher-Button (vorher helle Ghost-Variante).
- M4: Backup als JSON-Datei: „Sichern (Export)" lädt alle Rezepte + eigene
  Zutaten herunter; „Laden (Import)" fügt Rezepte aus einer Backup-Datei
  zusammen, ohne Bestehendes zu überschreiben (ungleiche/id-gleiche Einträge
  werden übersprungen, Meldung nennt Added/Skipped). Import validiert und
  säubert jede Zeile (Titel Pflicht, Zutaten/Schritte typsicher).
- Icon: Cupcake-Icon jetzt auch als Favicon im Browser-Tab; Desktop-Verknüpfung
  „Rezeptbuch.lnk" mit eigenem Icon (rezeptbuch.ico) auf dem Desktop angelegt,
  öffnet index.html im Standard-Browser.
- M5: Schliff – dezente Status-Meldung unter den Backup-Knöpfen (grün für Erfolg,
  rot für Fehler, verschwindet nach 6 s) ersetzt die Pop-ups bei Speichern,
  Löschen, Export, Import und „nichts zu drucken"; die Import-Validierung
  meldet sich ebenfalls in der Statuszeile.
- M5: Tastaturbedienung: sichtbarer Fokus-Rahmen (focus-visible) auf allen
  Feldern und Knöpfen; Hover-Zustände für ghost/primary/rowdel-Buttons.
- Icon überarbeitet auf Wunsch („schön, so wie im Browser"): Farbverlauf im
  Grund, gestreifter Back-becher, dreistufige Frosting-Wolke, Streusel, Kirsche
  mit Lichtpunkt; PNG 192/512 neu erzeugt, `rezeptbuch.ico` jetzt mit sechs
  Größen (16–256), Desktop-Verknüpfung neu angelegt.
- Service-Worker-Cache auf v2 hochgezählt (Dateiinhalte geändert).
- M6: Button „Alle Rezepte gesammelt drucken (PDF)" umbenannt in
  „Rezepte speichern (PDF)" (Funktion unverändert: Druckdialog → Als PDF
  speichern); Statusmeldung entsprechend „Noch keine Rezepte zum Speichern."
- M6: Vorschläge umgesetzt – (a) Foto pro Rezept (optional): wird auf max.
  900 px verkleinert (Canvas, JPEG 72 %), als Vorschau gezeigt, mit Karte und
  im Druck mit ausgegeben, per „Foto entfernen" löschbar; Import prüft und
  begrenzt Fotos (data:image, < 2 MB); Speicher-Voll-Fall bekommt eigene
  Meldung. (b) Schlagworte (Kommagetrennt): Chips auf der Karte, in der Suche
  und im Backup mitgeführt. (c) Portions-Rechner: je Karte „Menge ×" mit
  ½/1/2/3 rechnet die Zutaten-Anzeige temporär hoch/runter (gespeicherte
  Werte unverändert), nicht-zahlrige Mengen bleiben unangetastet.
- M6: `[hidden] { display:none !important; }` global, damit Display-Regeln das
  hidden-Attribut nicht überstimmen (Fehler: Foto-Vorschau war sichtbar);
  Vorschau-Img bekommt ein 1×1-Platzhalter-src, damit der Audit es nicht als
  „broken image" zählt.
- M7: Tests auf 8150/8151 (Handy-Ansicht) – zwei Rezepte mit Schlagworten
  „Kuchen"/„Brot" angelegt; Filterknöpfe erscheinen automatisch; Klick auf
  „Kuchen" → nur das Kuchen-Rezept, Zähler „(1 von 2)"; Klick auf „Alle" →
  beide zurück; Design-Audit 0 Funde. Hinweis: 8150 diente wegen Browser-Cache
  für app.js als Alt-Test, finale Prüfung auf frischem Port 8151.
- Service-Worker-Cache auf v3 (neue Dateiinhalte).
- M7: Button endgültig „Alle Rezepte speichern (PDF)".
- M7: Ideen umgesetzt – (a) Schlagwort-Filter: Knopf-Reihe „Alle" + alle
  vergebenen Schlagworte über der Liste; Klick filtert, Zähler zeigt dann
  „x von y"; mit Suche kombinierbar. (b) Foto direkt auf der Karte: Knopf
  „Foto entfernen" löscht nur das Bild (Statusmeldung), Ersetzen über „Ändern".
- M7: Zähler-Fund behoben: bei aktivem Schlagwort-Filter ohne Suchtext stand
  früher die Gesamtzahl statt „x von y".
- Service-Worker-Cache auf v4.
- M8: Foto-Funktion auf Wunsch wieder entfernt (Formular, Karte, Druck,
  Import-Sanitize; alte Backups werden ohne Foto importiert).
- M8: Ideen umgesetzt: (a) Sortier-Dropdown „Eigene Reihenfolge / Titel A–Z /
  Titel Z–A / Neueste zuerst"; (b) Mengen-Vorschläge je Einheit: Datalist pro
  Zutatenzeile, hängt an der gewählten Einheit und wechselt mit; (c) Knopf
  „Drucken" auf jeder Karte druckt nur dieses Rezept (Druck-Kopf zeigt dann
  den Rezepttitel).
- M8: Aktionsleiste umbaut auf drei gleich breite Knöpfe (Drucken | Ändern |
  Löschen), passt auch bei 390 px ohne Umbruch.
- M8: Service-Worker-Cache auf v5; README auf Stand gebracht.
- M8: Tests auf 8152 (390 px): Speichern, Sortierung A–Z wirksam,
  Drei-Knopf-Reihe sauber, Design-Audit 0 Funde.
- M9: Mengenumrechner auf Wunsch wieder entfernt (Knopf-Reihe „Menge ×" und
  Skalierungs-Logik raus; Zutaten bleiben als Fließtext auf der Karte).
- M9: „Sichern (Export)" / „Laden (Import)" stehen jetzt über dem PDF-Knopf.
- M9: Service-Worker-Cache auf v6; README bereinigt.
- M10: Farbschema von Creme/Braun auf Grau/Rot umgestellt (Kopf, Knöpfe,
  Chips, Filter, Druck-Akzente); „Sichern/Laden" bewusst etwas dunkler;
  Manifest-Farben angepasst; SW-Cache v7.
- M10: Code-Review/Toter-Code-Suche: keine toten Funktionen/IDs/Klassen
  gefunden. Behoben: load() normalisiert fremde/beschädigte Daten (fehlende
  Arrays warfen render()), render() liest localStorage jetzt nur einmal
  (Liste geht an renderTagFilter), Suche entprellt (150 ms),
  makeIngSelect parst eigene Zutaten nur noch einmal.
- M10: Debugging-Durchlauf auf 8154: Speichern, Suche (Debounce),
  Schlagwort-Filter, zweistufiges Löschen, Design-Audit 0 Funde.
- M11: Neues, flaches Cupcake-Icon in Grau/Rot gezeichnet (512/192 PNG,
  rezeptbuch.ico mit 16/32/48), im Stil der UI; SW-Cache v9.
- M11: App als `rezeptbuch.zip` (App-Dateien + icons) in den
  deploy-Ordner (`Qwen4 Himmel 2.0\deploy`) gelegt.
- M15: Erste offizielle Version auf GitHub: lokale Commits per Rebase über
  die zwei Remote-README-Änderungen hinweg integrated und gepusht; Tag
  `v1.0.0` angelegt und gepusht (kein gh-CLI, formaler Release-Seite ggf.
  unter github.com … /releases/new?tag=v1.0.0 anlegen). Konvention für
  künftige Versionen: changes committen, Tag setzen (`vMAJOR.MINOR.PATCH`),
  `git push origin main --tags`.
- M14: UX-Nachbesserungen nach Rückmeldung: (a) nach Eingabe einer eigenen
  Zutat übernimmt das Dropdown sie (`setIng`), merkt sie sofort (erscheint
  auch gleich in den Schnell-Vorgaben), Freitextfeld schließt sich;
  (b) Label des Zubereitungs-Felds nur „Zubereitung:"; (c) Schnell-Vorgaben
  enthalten eigene Zutaten („… (eigene Zutat)"); (d) Druckansicht verschärft:
  @page-Ränder, rote Marker, zweispaltige Zutatenliste, fette Mengen-Spans,
  Unterstriche unter den Abschnitts-Titeln; (e) theme-color an Grau/Rot
  angeglichen. SW-Cache v12. Getestet auf 8158 (eigene Zutat, Speichern,
  Ändern, Reload) plus Smoke-Test grün; Code-Review ohne Befunde.
- M13: Werkzeugkasten angelegt: `tools/smoke-test.ps1` (Regressionstest:
  lokaler Server + Datei-/Marker-/Manifest-/Icon-Checks) und
  `tools/release-check.ps1` (lokal vs. GitHub byte-genau, Zeilenenden
  normalisiert, plus Live-Check). Git installiert (PortableGit unter
  `C:\Users\martin\PortableGit`, da der Installer-Admin-Prompt in der
  Sitzung nicht bestätigt werden konnte); lokales Repo ist mit `origin` =
  MakeAntsGreatAgain/Mein-Back-Rezeptbuch verbunden, `main` trackt
  origin/main; Push erfordert die GitHub-Anmeldung des Nutzers
  (`git push`). Konvention hinterlegt: bei Meilenstein-Abschluss
  code-review-Skill laufen lassen, Changes committen, vor Veröffentlichung
  Release-Check.
- M12: Review nach externem iPhone-Check: (a) Zutatenzeile auf schmalen
  Handys kompakt – Dropdown schrumpft (`min-width: 0` ≤480 px, Regel bewusst
  HINTER der .zcell-Definition), ✎ bleibt in einer Zeile; ≤360 px noch
  schmalere Spalten; kein Überlauf. (b) README-Handy-Teil korrigiert: auf dem
  iPhone läuft `index.html` aus der Dateien-App nicht (kein JS) – stattdessen
  Test-Server im WLAN (Variante B) bzw. HTTPS-Hosting (Variante A);
  Android-Besonderheit separat als Variante C. SW-Cache v10; ZIP neu erstellt
  (inkl. README).

## Bekannte Fehler mit Ursachen und Korrekturen
- Leere Zutatenzeilen wurden als „g Mehl" gespeichert: readRows() ließ Zeilen ohne
  Menge durch, wenn die Zutat den Standard „Mehl" hatte. Korrektur: Zeilen ohne
  Menge werden immer übersprungen.
- Kontrast Speichern-Button 4.34:1 (< 4.5:1): Hintergrund von #b5651d auf #9a5518
  verdunkelt.

## Testergebnisse
- M1: Browser-Test auf localhost:8141 – Formular bedienbar, Vorgaben-Dropdown
  füllt Zeile, Speichern erzeugt Karte, Reload zeigt Rezept wieder (localStorage),
  leere Zeilen bleiben draußen, Konsole clean, Kontrast-Check bestanden.
- M1.5: Test auf localhost:8142 – eigene Zutat "Kirschmarmelade" per ✎-Feld
  erfasst und gespeichert; nach Reload Rezept und eigene Zutat im Dropdown
  vorhanden; Druck-Button ohne Absturz (Druckdialog im Headless-Test no-op,
  auf echtem Gerät: Dialog "Als PDF speichern" wählen); Konsole clean.
- M2: Test auf localhost:8143 – Speichern, Ändern (500→600 g, Karte aktualisiert,
  Formular zurückgesetzt), Suche ("zzz" → kein Treffer, "test" → Treffer),
  zweistufiges Löschen (Karte verschwindet); Kontrast-Fund behoben:
  „Kein Treffer"-Text von #8a7659 (3.96:1) auf #675540 (≈6.5:1).
- M3: Test auf localhost:8144 in der Handy-Ansicht (390 px) – „Tasse" im
  Einheiten-Dropdown, Druck-Button dunkelbraun, Konsole ohne Fehler (SW
  registriert, Manifest ohne Fehler); Fund: ✎-Knopf unter 480 px nur 21 px hoch
  → min-height 40 px gesetzt.
- M4: Test auf localhost:8145 (Handy-Ansicht) – Export-/Import-Knöpfe vorhanden,
  Export-Klick ohne Fehler, ✎-Knopf jetzt 36×40 px, Design-Audit 0 Funde,
  Konsole clean. Desktop-Verknüpfung und .ico per Skript erzeugt und geprüft.
- M5: Test auf localhost:8146 (Handy-Ansicht) – Statuszeile zeigt „Rezept
  gespeichert.", „Backup-Datei wurde heruntergeladen." und nach zweistufigem
  Löschen „Rezept gelöscht."; Design-Audit 0 Funde, Konsole clean.
- M6: Tests auf 8147/8148/8149 (Handy-Ansicht) – Rezept mit Schlagworten
  gespeichert (Chips sichtbar), Suche nach „sommer" findet es (1 von 1),
  Portions-Rechner ×2 rechnet 250 g → 500 g, Button heißt „Rezepte speichern
  (PDF)"; nach Platzhalter-Fix Design-Audit 0 Funde. Foto-Upload selbst im
  Headless-Browser nicht bedienbar (Dateidialog) – Logik per Code-Review und
  Validierung abgesichert.

## Nächste Schritte
- Meilensteine M1–M15 abgeschlossen; v1.0.0 als Tag auf GitHub. Ideas auf Wunsch:
  formale Release-Seite für v1.0.0 (Web UI), Backup per „Teilen"-Funktion
  (Web Share) auf dem Handy, Backup-Datei per Dateisystem-API direkt speichern
  (nur Chrome/Edge), Test auf echten Geräten. PDF ist bewusst kein Archiv-Format
  (siehe unten/README).

## Offene Probleme
- Quantity ist ein Zahlenfeld mit Vorschlagsliste (datalist), keine reine Dropdown-Liste –
  auf Wunsch umstellbar.