# Flurfunk-Studie online stellen (ca. 15 Minuten)

Die Seite vereint den klickbaren Prototyp und eure Test Cards in einem Durchlauf.
Mitarbeitende brauchen ca. 10 Minuten, HR-Verantwortliche ca. 4 Minuten.

## 1. Speicherort: Google Sheet
1. Neues Google Sheet anlegen, z. B. „Flurfunk Studie“.
2. Menü **Erweiterungen → Apps Script**.
3. Den gesamten Inhalt von `Code.gs` einfügen (vorhandenen Code ersetzen), speichern.
4. **Bereitstellen → Neue Bereitstellung → Typ: Web-App**
   - Ausführen als: **Ich**
   - Zugriff: **Jeder**
5. Berechtigungen erlauben (bei „App nicht verifiziert“: *Erweitert → Weiter zu …*).
6. Die **Web-App-URL** kopieren (endet auf `/exec`).

## 2. URL eintragen
In `index.html` ganz oben:
```js
const ENDPOINT = "https://script.google.com/macros/s/…/exec";
```

## 3. Online stellen
**GitHub Pages**
1. Neues öffentliches Repository anlegen, z. B. `flurfunk-studie`.
2. *Add file → Upload files* → den **gesamten Inhalt** des Ordners hineinziehen
   (`index.html` und der Ordner `prototyp`) → Commit.
3. *Settings → Pages* → Source: **Deploy from a branch**, Branch **main / root** → Save.
4. Nach ca. 1 Minute erreichbar unter `https://<euer-name>.github.io/flurfunk-studie/`.

**Alternative:** app.netlify.com/drop öffnen und den ganzen Ordner hineinziehen.

Wichtig: Die Seite muss über eine Web-Adresse laufen. Per Doppelklick lokal geöffnet
funktioniert alles, nur die automatische Erkennung „Aufgabe geschafft“ im Prototyp nicht.

## 4. Testen
Einmal selbst als Mitarbeiter:in und einmal als HR durchklicken. Im Sheet erscheint ein Tab
„Antworten“, jede Teilnahme ist eine Zeile. Für Plakate einen QR-Code auf die URL erzeugen.

## Welche Spalten zu welcher Test Card gehören

| Test Card | Spalten |
|---|---|
| Kalender und Datenschutz (Michelle) | `vorher`, `nachher` |
| Datenfreigabe im Steckbrief (Jennifer) | `sichtbar_*` (sichtbar/privat; leeres Feld = nicht angegeben), `zeit_option`, `zeit_grund`, `zeit_reihenfolge` |
| Blind-Vergleich Steckbrief-Matching (Julia) | `blind_wahl_ist_matching`, `blind_bewertung_matching`, `blind_bewertung_zufall` |
| Prototyp-Test | `aufgabe1–4_status` (geschafft = automatisch erkannt, selbst_geschafft, aufgegeben), `_sekunden`, `_klicks`, `_pfad`, `proto_*` |
| Erweiterungen kaufen (Julia) | `premium_*` (1 = gewählt), `premium_kaufen` |
| Lunch mit jemand Neuem (Michelle) | `lunch_kontakt` (wer sich für einen echten Lunch meldet) |
| Interviews mit Personalverantwortlichen (Michelle) | alle `hr_*`-Spalten, `hr_testmonat`, `hr_preis_offen` vs. `hr_preis_bewertung` |
| Freigabe Betriebsrat/Datenschutz | `hr_zustimmung`, `hr_ko` |

Die Spalte `rolle_befragte` trennt Mitarbeitende und HR.
