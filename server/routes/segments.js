// server/routes/segments.js
// API-Routen für Abschnitte (Segments) innerhalb eines Kapitels

import express from 'express';
import fileStore from '../fileStore.js';

const router = express.Router({ mergeParams: true });

// Alle Abschnitte eines Kapitels auflisten
router.get('/', (req, res) => {
    const { workId, volumeId, chapterId } = req.params;
    const base = `${workId}/volumes/${volumeId}/chapters/${chapterId}/segments`;
    const files = fileStore.list(base);
    const segments = files
        .map(filename => fileStore.read(`${base}/${filename}`))
        .filter(Boolean);
    res.json(segments);
});

// Einzelnen Abschnitt laden
router.get('/:id', (req, res) => {
    const { workId, volumeId, chapterId } = req.params;
    const segment = fileStore.read(`${workId}/volumes/${volumeId}/chapters/${chapterId}/segments/${req.params.id}.json`);
    if (!segment) return res.status(404).json({ error: 'Segment not found' });
    res.json(segment);
});

// Neuen Abschnitt anlegen
router.post('/', (req, res) => {
    const { workId, volumeId, chapterId } = req.params;
    const { title = '', description = '', text = '', image = null } = req.body;

    const id = 's_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
    const now = Date.now();

    const segment = {
        id,
        title,
        description,
        text,
        image,
        crDate: now,
        chDate: now,
        chapterID: chapterId,
        paragraphs: text ? [{ text }] : []
    };

    fileStore.write(`${workId}/volumes/${volumeId}/chapters/${chapterId}/segments/${id}.json`, segment);

    // Kapitel aktualisieren
    const chapter = fileStore.read(`${workId}/volumes/${volumeId}/chapters/${chapterId}.json`);
    if (chapter) {
        chapter.segments.push(id);
        chapter.chDate = now;
        fileStore.write(`${workId}/volumes/${volumeId}/chapters/${chapterId}.json`, chapter);
    }

    res.status(201).json(segment);
});

// Abschnitt aktualisieren
router.put('/:id', (req, res) => {
    const { workId, volumeId, chapterId } = req.params;
    const existing = fileStore.read(`${workId}/volumes/${volumeId}/chapters/${chapterId}/segments/${req.params.id}.json`);
    if (!existing) return res.status(404).json({ error: 'Segment not found' });

    const updated = { ...existing, ...req.body, id: req.params.id, chDate: Date.now() };
    fileStore.write(`${workId}/volumes/${volumeId}/chapters/${chapterId}/segments/${req.params.id}.json`, updated);
    res.json(updated);
});

// Abschnitt löschen
router.delete('/:id', (req, res) => {
    const { workId, volumeId, chapterId } = req.params;
    const existing = fileStore.read(`${workId}/volumes/${volumeId}/chapters/${chapterId}/segments/${req.params.id}.json`);
    if (!existing) return res.status(404).json({ error: 'Segment not found' });

    fileStore.delete(`${workId}/volumes/${volumeId}/chapters/${chapterId}/segments/${req.params.id}.json`);

    const chapter = fileStore.read(`${workId}/volumes/${volumeId}/chapters/${chapterId}.json`);
    if (chapter) {
        chapter.segments = chapter.segments.filter(s => s !== req.params.id);
        chapter.chDate = Date.now();
        fileStore.write(`${workId}/volumes/${volumeId}/chapters/${chapterId}.json`, chapter);
    }

    res.json({ deleted: true, id: req.params.id });
});

export default router;
