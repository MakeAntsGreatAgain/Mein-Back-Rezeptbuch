# Mein Back-Rezeptbuch

Eine kleine Website, um ein altes Back-Rezeptbuch zu digitalisieren:
Rezepte erfassen, speichern, suchen, ändern, löschen – und alle gesammelt
als PDF drucken. Läuft ohne Internet, die Daten bleiben auf dem Gerät.

## Am PC starten
`index.html` per Doppelklick öffnen (oder die Verknüpfung „Rezeptbuch"
auf dem Desktop). Die Rezepte werden im Browser dieses PCs gespeichert.

## Am Handy – offline nutzen
https://makeantsgreatagain.github.io/Mein-Back-Rezeptbuch/
Der letzte Schritt fürs iPhone: die Adresse in Safari öffnen, kurz testen (Rezept anlegen), dann Teilen-Symbol → „Zum Startbildschirm hinzufügen" – das Cupcake-Icon kommt aufs Home-Display, und nach dem ersten Laden läuft alles auch ohne Netz.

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
