// server/routes/entities.js
// API-Routen für Zusatzentitäten (Personen, Orte, Gegenstände, Ereignisse, etc.)

import express from 'express';
import fileStore from '../fileStore.js';

const router = express.Router({ mergeParams: true });

// Erlaubte Entitätstypen
const ENTITY_TYPES = ['persons', 'places', 'things', 'events', 'groups', 'roles', 'notes', 'images'];

// Alle Entitäten eines Typs auflisten
router.get('/:type', (req, res) => {
    const { workId } = req.params;
    const { type } = req.params;
    if (!ENTITY_TYPES.includes(type)) return res.status(400).json({ error: 'Invalid entity type' });

    const files = fileStore.list(`${workId}/${type}`);
    const entities = files
        .map(filename => fileStore.read(`${workId}/${type}/${filename}`))
        .filter(Boolean);
    res.json(entities);
});

// Einzelne Entität laden
router.get('/:type/:id', (req, res) => {
    const { workId, type, id } = req.params;
    if (!ENTITY_TYPES.includes(type)) return res.status(400).json({ error: 'Invalid entity type' });

    const entity = fileStore.read(`${workId}/${type}/${id}.json`);
    if (!entity) return res.status(404).json({ error: 'Entity not found' });
    res.json(entity);
});

// Neue Entität anlegen
router.post('/:type', (req, res) => {
    const { workId, type } = req.params;
    if (!ENTITY_TYPES.includes(type)) return res.status(400).json({ error: 'Invalid entity type' });

    const id = type.slice(0, 2) + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
    const now = Date.now();

    const entity = {
        id,
        workID: workId,
        crDate: now,
        chDate: now,
        ...req.body
    };

    fileStore.write(`${workId}/${type}/${id}.json`, entity);
    res.status(201).json(entity);
});

// Entität aktualisieren
router.put('/:type/:id', (req, res) => {
    const { workId, type, id } = req.params;
    if (!ENTITY_TYPES.includes(type)) return res.status(400).json({ error: 'Invalid entity type' });

    const existing = fileStore.read(`${workId}/${type}/${id}.json`);
    if (!existing) return res.status(404).json({ error: 'Entity not found' });

    const updated = { ...existing, ...req.body, id, chDate: Date.now() };
    fileStore.write(`${workId}/${type}/${id}.json`, updated);
    res.json(updated);
});

// Entität löschen
router.delete('/:type/:id', (req, res) => {
    const { workId, type, id } = req.params;
    if (!ENTITY_TYPES.includes(type)) return res.status(400).json({ error: 'Invalid entity type' });

    const deleted = fileStore.delete(`${workId}/${type}/${id}.json`);
    if (!deleted) return res.status(404).json({ error: 'Entity not found' });
    res.json({ deleted: true, id });
});

export default router;
