// server/routes/chapters.js
// API-Routen für Kapitel innerhalb eines Bands

import express from 'express';
import fileStore from '../fileStore.js';

const router = express.Router({ mergeParams: true });

// Alle Kapitel eines Bands auflisten
router.get('/', (req, res) => {
    const { workId, volumeId } = req.params;
    const base = `${workId}/volumes/${volumeId}/chapters`;
    const files = fileStore.list(base);
    const chapters = files
        .map(filename => fileStore.read(`${base}/${filename}`))
        .filter(Boolean);
    res.json(chapters);
});

// Einzelnes Kapitel laden (mit Abschnitten)
router.get('/:id', (req, res) => {
    const { workId, volumeId } = req.params;
    const chapter = fileStore.read(`${workId}/volumes/${volumeId}/chapters/${req.params.id}.json`);
    if (!chapter) return res.status(404).json({ error: 'Chapter not found' });

    const segFiles = fileStore.list(`${workId}/volumes/${volumeId}/chapters/${req.params.id}/segments`);
    chapter.segmentsData = segFiles
        .map(filename => fileStore.read(`${workId}/volumes/${volumeId}/chapters/${req.params.id}/segments/${filename}`))
        .filter(Boolean);

    res.json(chapter);
});

// Neues Kapitel anlegen
router.post('/', (req, res) => {
    const { workId, volumeId } = req.params;
    const { title, description = '', image = null, summary = '', roles = [] } = req.body;
    if (!title) return res.status(400).json({ error: 'Title is required' });

    const id = 'c_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
    const now = Date.now();

    const chapter = {
        id,
        title,
        description,
        image,
        summary,
        roles,
        crDate: now,
        chDate: now,
        volumeID: volumeId,
        segments: []
    };

    fileStore.write(`${workId}/volumes/${volumeId}/chapters/${id}.json`, chapter);

    // Volume aktualisieren
    const volume = fileStore.read(`${workId}/volumes/${volumeId}.json`);
    if (volume) {
        volume.chapters.push(id);
        volume.chDate = now;
        fileStore.write(`${workId}/volumes/${volumeId}.json`, volume);
    }

    res.status(201).json(chapter);
});

// Kapitel aktualisieren
router.put('/:id', (req, res) => {
    const { workId, volumeId } = req.params;
    const existing = fileStore.read(`${workId}/volumes/${volumeId}/chapters/${req.params.id}.json`);
    if (!existing) return res.status(404).json({ error: 'Chapter not found' });

    const updated = { ...existing, ...req.body, id: req.params.id, chDate: Date.now() };
    fileStore.write(`${workId}/volumes/${volumeId}/chapters/${req.params.id}.json`, updated);
    res.json(updated);
});

// Kapitel löschen
router.delete('/:id', (req, res) => {
    const { workId, volumeId } = req.params;
    const existing = fileStore.read(`${workId}/volumes/${volumeId}/chapters/${req.params.id}.json`);
    if (!existing) return res.status(404).json({ error: 'Chapter not found' });

    fileStore.deleteDir(`${workId}/volumes/${volumeId}/chapters/${req.params.id}`);
    fileStore.delete(`${workId}/volumes/${volumeId}/chapters/${req.params.id}.json`);

    const volume = fileStore.read(`${workId}/volumes/${volumeId}.json`);
    if (volume) {
        volume.chapters = volume.chapters.filter(c => c !== req.params.id);
        volume.chDate = Date.now();
        fileStore.write(`${workId}/volumes/${volumeId}.json`, volume);
    }

    res.json({ deleted: true, id: req.params.id });
});

export default router;
