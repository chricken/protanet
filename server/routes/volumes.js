// server/routes/volumes.js
// API-Routen für Bände (Volumes) innerhalb eines Werks

import express from 'express';
import fileStore from '../fileStore.js';

const router = express.Router({ mergeParams: true });

// Alle Bände eines Werks auflisten
router.get('/', (req, res) => {
    const { workId } = req.params;
    const files = fileStore.list(`${workId}/volumes`);
    const volumes = files
        .map(filename => fileStore.read(`${workId}/volumes/${filename}`))
        .filter(Boolean);
    res.json(volumes);
});

// Einzelnen Band laden
router.get('/:id', (req, res) => {
    const { workId } = req.params;
    const volume = fileStore.read(`${workId}/volumes/${req.params.id}.json`);
    if (!volume) return res.status(404).json({ error: 'Volume not found' });

    // Kapitel laden
    const chapterFiles = fileStore.list(`${workId}/volumes/${req.params.id}/chapters`);
    volume.chaptersData = chapterFiles
        .map(filename => fileStore.read(`${workId}/volumes/${req.params.id}/chapters/${filename}`))
        .filter(Boolean);

    res.json(volume);
});

// Neuen Band anlegen
router.post('/', (req, res) => {
    const { workId } = req.params;
    const { title, description = '', image = null, summary = '', roles = [] } = req.body;
    if (!title) return res.status(400).json({ error: 'Title is required' });

    const id = 'v_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
    const now = Date.now();

    const volume = {
        id,
        title,
        description,
        image,
        summary,
        roles,
        crDate: now,
        chDate: now,
        workID: workId,
        chapters: []
    };

    fileStore.write(`${workId}/volumes/${id}.json`, volume);

    // Work aktualisieren: Volume-ID hinzufügen
    const work = fileStore.read(`${workId}/work.json`);
    if (work) {
        work.volumes.push(id);
        work.chDate = now;
        fileStore.write(`${workId}/work.json`, work);
    }

    res.status(201).json(volume);
});

// Band aktualisieren
router.put('/:id', (req, res) => {
    const { workId } = req.params;
    const existing = fileStore.read(`${workId}/volumes/${req.params.id}.json`);
    if (!existing) return res.status(404).json({ error: 'Volume not found' });

    const updated = { ...existing, ...req.body, id: req.params.id, chDate: Date.now() };
    fileStore.write(`${workId}/volumes/${req.params.id}.json`, updated);
    res.json(updated);
});

// Band löschen
router.delete('/:id', (req, res) => {
    const { workId } = req.params;
    const existing = fileStore.read(`${workId}/volumes/${req.params.id}.json`);
    if (!existing) return res.status(404).json({ error: 'Volume not found' });

    fileStore.deleteDir(`${workId}/volumes/${req.params.id}`);
    fileStore.delete(`${workId}/volumes/${req.params.id}.json`);

    // Aus Work entfernen
    const work = fileStore.read(`${workId}/work.json`);
    if (work) {
        work.volumes = work.volumes.filter(v => v !== req.params.id);
        work.chDate = Date.now();
        fileStore.write(`${workId}/work.json`, work);
    }

    res.json({ deleted: true, id: req.params.id });
});

export default router;
