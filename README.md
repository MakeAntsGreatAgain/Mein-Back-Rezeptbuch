# Mein Back-Rezeptbuch

Eine kleine Website, um ein altes Back-Rezeptbuch zu digitalisieren:
Rezepte erfassen, speichern, suchen, ändern, löschen – und alle gesammelt
als PDF drucken. Läuft ohne Internet, die Daten bleiben auf dem Gerät.

## Am PC starten
`index.html` per Doppelklick öffnen (oder die Verknüpfung „Rezeptbuch"
auf dem Desktop). Die Rezepte werden im Browser dieses PCs gespeichert.

## Am Handy – offline nutzen

**Variante A (empfohlen, mit App-Icon):**
1. Den Ordner auf einen Webspace mit **HTTPS** legen (z. B. GitHub Pages
   oder ein beliebiger Hosting-Anbieter).
2. Die Adresse am Handy im Browser öffnen.
3. Im Browser-Menü **„Zum Startbildschirm hinzufügen"** bzw.
   **„App installieren"** wählen – das Cupcake-Icon landet auf dem Startbildschirm.
4. Ab dem ersten Besuch funktioniert das Buch **auch ohne Internet**;
   das Icon öffnet es wie eine richtige App.

*Wichtig:* Ohne HTTPS (reine `http://`-Adresse) gibt es kein Installieren
und keinen Offline-Cache – die App lädt dann nur, solange das Netz bzw.
der PC-Server läuft.

**Variante B (iPhone, ohne eigenes Hosting):**
Auf dem iPhone lässt sich `index.html` nicht einfach aus der Dateien-App
öffnen: Safari führt dort kein JavaScript aus, die Seite bliebe leer.
Am einfachsten ist ein kurzer Test-Server auf dem PC (gleiches WLAN):
1. Im Rezeptbuch-Ordner ein PowerShell-Fenster öffnen und starten:
   `python -m http.server 8000`  (oder einen beliebigen Static-Server,
   z. B. den „Live Server"-Knopf im VS-Code-Editor)
2. Die PC-Adresse im WLAN heraussuchen, z. B. `192.168.1.23`.
3. Auf dem iPhone im Browser `http://192.168.1.23:8000/` eingeben –
   die App läuft dann in Safari.
Einschränkung: Bei `http://` gibt es kein Startbildschirm-Icon und keinen
Offline-Cache; die Rezepte liegen im Browser des Handys (für den Wechsel
Export/Import, siehe unten).

**Variante C (Android, ohne Server):** Den Ordner aufs Handy kopieren
(USB oder Cloud) und `index.html` im Browser öffnen – funktioniert,
auch offline.

## Rezepte zwischen Geräten umziehen
- Auf dem alten Gerät: **„Sichern (Export)"** → eine `.json`-Datei
  (z. B. `rezeptbuch-backup-2026-12-13.json`) wird heruntergeladen.
- Auf dem neuen Gerät: **„Laden (Import)"** → diese Datei wählen.
  Bestehende Rezepte bleiben dabei unangetastet, es wird nur ergänzt.

## Als PDF speichern
 **„Alle Rezepte speichern (PDF)"** drücken und im Dialog **„Als PDF speichern"**
 wählen – alle Rezepte landen gesammelt in einer Datei.
 Über **„Drucken"** auf einer Karte lässt sich auch nur ein einzelnes Rezept
 drucken/speichern.

## Neu seit Schritt 7
- **Sortierung:** Über der Liste wählbar – eigene Reihenfolge, Titel A–Z,
  Titel Z–A oder „Neueste zuerst".
- **Mengen-Vorschläge je Einheit:** Beim Eingeben der Menge schlagen die
  üblichen Werte zur gewählten Einheit vor (g: 10–1000, TL/EL: ½–5, Prise:
  1–3 …).
- **Schlagwort-Filter:** Oberhalb der Liste erscheinen Knöpfe mit allen
  vergebenen Schlagworten; ein Knopf filtert die Liste, „Alle" nimmt den
  Filter wieder weg.
- **Schlagworte** (Kommagetrennt), die auch in der Suche mitzählen.
- Neues Aussehen in Grau/Rot (weniger Brauntöne); die Knöpfe
  „Sichern (Export)" / „Laden (Import)" sind etwas dunkler gehalten.
- Der Mengenumrechner (½ / 1 / 2 / 3) wurde auf Wunsch wieder entfernt.
- Die Foto-Funktion wurde auf Wunsch wieder entfernt.

## Gut zu wissen
- Alle Daten liegen lokal im Browser (`localStorage`); es wird nichts
  an einen Server gesendet.
- Das PDF ist bewusst nur zum Drucken/Speichern gedacht und **kein** Archiv:
  Es ist eine Druckansicht ohne Struktur und lässt sich nicht sauber zurück
  ins Buch importieren. Zum Sichern/Umtauchen immer den JSON-Export nutzen.
- Bei Änderungen am Programm (Dateien app.js / style.css / index.html)
  die Service-Worker-Version in `service-worker.js` hochzählen
  (`rezeptbuch-v1` → `rezeptbuch-v2`), damit Handy-Geräte die neue Fassung
  aus dem Cache bekommen.