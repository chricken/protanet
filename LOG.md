# LOG.md – ProtaNet Änderungsprotokoll

## 2025-01-18 – Umstellung auf Node.js/Express Backend

### Änderungen
- `package.json` erstellt mit Express-Abhängigkeit
- `server/index.js` – Express-Server mit API-Routen und statischem File-Serving
- `server/fileStore.js` – JSON-Datei-Management im `data/`-Verzeichnis
- `server/settings.json` – Server-Einstellungen (loginRequired: false)
- `server/routes/works.js` – CRUD für Werke
- `server/routes/volumes.js` – CRUD für Bände
- `server/routes/chapters.js` – CRUD für Kapitel
- `server/routes/segments.js` – CRUD für Abschnitte
- `server/routes/entities.js` – CRUD für Entitäten (Personen, Orte, etc.)
- `assets/js/api.js` – Neuer API-Client für HTTP-Kommunikation
- `assets/js/db.js` – Umgeschrieben als Wrapper um api.js (abwärtskompatibel)
- `assets/js/index.js` – Angepasst für API-basiertes Laden
- Klassen (Work, Volume, Chapter, Segment, Person, Place, Event, Thing) auf API umgestellt
- Views (ManageWorks, CreateNewWork) auf API umgestellt

### Gelöscht
- IndexedDB-basierte Datenspeicherung (ersetzt durch Server-API)
