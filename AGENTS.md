# Overview 
Ein Programm, das helfen soll, Geschichten zu schreiben

# Tech

## Self Care
Lege fehlende Self Care Dateien selbstständig an.
Schreibe Erkenntnisse und Entscheidungen selbstständig in die AGENTS.md
Schreibe Änderungen und Löschungen in die LOG.md
Schreibe unerledigte Aufgaben in die TODO.md

## Techstack
Backend:
- Node.js 
- Express

Frontend:
- VanillaJS
- ES2024
- ESM
- Arrow Functions mit Named Arguments
- Promises mit then-Chaining


## Datenstruktur
Die Geschichten sind in verschiedenen Ebenen hierarchisch strukturiert
- WerK: Eine Sammlung aus mehreren Bänden. 
Die meisten Werke bestehen nur aus einem Band. So ist aber die Struktur schon vorbereitet
- Band: Eine abgeschlossene Geschichte innerhalb eines Werks
- Kapitel: Ein Teil der Struktur einer Geschichte
- Abschnitt: Ein Teil der Struktur eines Kapitels. Dient v.a. der Strukturierung und für die Nodeansicht.
- Fußnoten: Teil des Kapitels. 
Wenn eine Erklärung zu einem bestimmten Wort oder Ausdruck benötigt wird 

Neben der reinen Geschichte werden noch zusätzliche Daten benötigt.
- Charaktere
- Orte
- Gegenstände
- Ereignisse außerhalb des Plots
- Beziehungen

## Datensicherung
Die Daten werden in JSON-Dateien geschrieben.
- Das Werk ist ein eigener Ordner mit einer JSON-Datei
- Jeder Band ist eine JSON-Datei im Werks-Ordner
- Jede Kategorie der Zusatzinformationen ist eine eigene JSON-Datei im Werk-Ordner

# Design
Das Layout soll vom Mood nicht zu stark verändert werden.

Es gibt Modals, Floats.

Alle Elemente werden als Components implementiert, basierend auf einem eigenen Modul zum Anlegen von DOM-Elementen.

Jede Component soll eine Klasse sein mit einer eigenen update-Methode, um neue Daten hineinzuschreiben.

## Layout
Die App ist ein große Tabs aufgeteilt:
- Datenhandling:
- - Werke laden, anlegen, umbenennen, löschen
- - Bände laden, anlegen, verschieben, umbenennen, löschen
- Bandhandling:
- - Kapitel laden, anlegen, verschieben, umbenennen, löschen
- - Bilder zum Band
- - Kapitelübersicht
- Datenhandling:
- - Charaktere, Orte, Geschehnisse, etc anlegen, umbenennen, löschen
- - - Charaktere sollen folgende Eigenschaften haben:
- - - - Name
- - - - Alternative Namen
- - - - Beschreibung
- - - - Character Arc
- - - - Motivation
- - - - Kommunikationsstil
- - - - Äußere Erscheinung
- - - - Bilder
- - - - Beziehungen zu anderen Charakteren
- - - - Beziehungen zu Orten
- - - - Beziehungen zu Gegenständen
- - - - Beziehungen zu Geschehnissen
- - - Orte
- - - - Name
- - - - Alternative Namen
- - - - Beschreibung
- - - - Bilder
- - - - Beziehungen zu anderen Charakteren
- - - - Beziehungen zu Orten
- - - - Beziehungen zu Gegenständen
- - - - Beziehungen zu Geschehnissen
- - - Gegenstände
- - - - Name
- - - - Alternative Namen
- - - - Beschreibung
- - - - Bilder
- - - - Beziehungen zu anderen Charakteren
- - - - Beziehungen zu Orten
- - - - Beziehungen zu Gegenständen
- - - - Beziehungen zu Geschehnissen
- - - Geschehnisse
- - - - Name
- - - - Alternative Namen
- - - - Beschreibung
- - - - Bilder
- - - - Beziehungen zu anderen Charakteren
- - - - Beziehungen zu Orten
- - - - Beziehungen zu Gegenständen
- - - - Beziehungen zu Geschehnissen
- - Zwei Ansichten: 
- - - Listenansicht: Eine Liste aller Elemente mit Titel. Bei Klick auf einen Eintrag werden die Details angezeigt.
- - - Nodeansicht: Jedes Element wird als Knoten dargestellt. Hier können Beziehungen zwischen Elementen angezeigt, neu gezogen und entfernt werden.
- - Filterung
- - Sortierung
- - Gruppierung
- Storyentwicklung:
- - Die Story wird als Nodebaum angezeigt. Mehr weiter unten

### Storyentwicklung
Geschichte in der Node-Ansicht. Jeder Node enthält eine kurze Beschreibung, was hier passiert.
Diese Kurze Beschreibung soll helfen, die Geschichte einigermaßen übersichtlich zu strukturieren.

Wenn der Abschnitt eine Überschrift hat, wird diese angezeigt. Sonst ein kurzer Satz zum Inhalt. 

Jeder Node kann frei bewegt werden. 

Nodes können gruppiert werden (Kapitel).

Die Story wird anhand der Nodes als Übersicht gezeigt.
Vor, hinter und zwischen Knoten können Knoten hinzugefügt, umbenannt und entfernt werden. Beziehungen zwischen Knoten können angezeigt, neu gezogen und entfernt werden.

Von einem Knoten können beliebig viele neue Knoten abgehen, um die Geschichte verzweigen zu lassen.

Jeder Node ist mit einem Abschnitt verknüpft. 
Ein Button auf dem Node führt direkt zur Schreibabsicht mit dem Abschnitt geöffnet. 

Zwischen zwei Nodes können neue Nodes hinzugefügt, umbenannt und entfernt werden.

### Schreibansicht
Die Schreibansicht kann ungefähr vom Jetzt-Zustand übernommen werden:
- Eine Kapitelübersicht rechts. Jedes Kapitel kann ein Bild enthalten.
- Eine Auflistung der Abschnitte im Kapitel
- Texteingabe Abschnitte mit Beschreibung, Text

### Eingabefelder
Statt Eingabefelder sollen P-Tags mit dem contenteditable Attribut angewendet werden.
Dies kannst Du von ist-Zustand übernehmen.

Die Eingabefelder sollen folgende Buttons erlauben. Um die Buttons anzuzeigen, muss beim Anlegen der Component ein entsprechendes Attribut gesetzt werden.
Jeder der Buttons soll mit einem SVG-Icon und einem Tooltipp versehen werden.
Jeder Button hat ein eigenes Attribut, sodass jede Kombination verwendet werden kann:
- Clear: Die Eingabe wird geleert
- Undo: Letzte Eingabe zurücknehmen
- Password: Ist ein Passwort 
- Show Password: Passwort als Klartext anzeigen
- Copy
- Paste

## Responsive
Wir brauchen kein Responsive Design, weil Mobilgeräte keine Rolle spielen

## Sicherheit
Die App muss durch ein Login geschützt werden.
Das werden wir erst später umsetzen, vorerst legen wir in eine globale Server-Settings-Datei eine Flag, ob Login aktiv sein soll (false).
