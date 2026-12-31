# Bewerbungs-Auswertung
Wertet einen Gmail-Export (.mbox) direkt im Browser aus. Es werden keine Daten hochgeladen.

## Jedes Jahr
1. In Gmail die Bewerbungs-Mails mit dem Label „Bewerbung“ versehen (auch Antworten der Firmen).
2. takeout.google.com: nur „E-Mail“ wählen, unter „Alle E-Mail-Daten enthalten“ nur das Label, exportieren.
3. ZIP entpacken und die .mbox-Datei auf der Seite hochladen.

Die Erkennung arbeitet mit Textregeln. Firma, Stelle und Status lassen sich in der Tabelle korrigieren.

## Entwicklung
`sh build.sh` erzeugt `index.html`. Test: `node test.js Datei.mbox`
