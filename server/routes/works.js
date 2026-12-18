// server/routes/works.js
// API-Routen für Werke (Works)

import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fileStore from '../fileStore.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', '..', 'data');

const router = express.Router();

// Alle Werke auflisten (nur Metadaten)
router.get('/', (req, res) => {
    const works = [];
    if (fs.existsSync(DATA_DIR)) {
        const dirs = fs.readdirSync(DATA_DIR, { withFileTypes: true });
        for (const dir of dirs) {
            if (dir.isDirectory()) {
                const work = fileStore.read(`${dir.name}/work.json`);
                if (work) {
                    works.push({
                        id: work.id,
                        title: work.title,
                        volumes: work.volumes?.length || 0,
                        crDate: work.crDate,
                        summary: work.summary
                    });
                }
            }
        }
    }
    res.json(works);
});

// Einzelnes Werk laden (vollständig mit allen Bänden)
router.get('/:id', (req, res) => {
    const work = fileStore.read(`${req.params.id}/work.json`);
    if (!work) return res.status(404).json({ error: 'Work not found' });

    // Bände laden
    const volumeFiles = fileStore.list(`${req.params.id}/volumes`);
    const volumes = volumeFiles
        .map(filename => fileStore.read(`${req.params.id}/volumes/${filename}`))
        .filter(Boolean);

    work.volumesData = volumes;
    res.json(work);
});

// Neues Werk anlegen
router.post('/', (req, res) => {
    const { title, description = '', image = null, summary = '', roles = [] } = req.body;
    if (!title) return res.status(400).json({ error: 'Title is required' });

    const id = 'w_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
    const now = Date.now();

    const work = {
        id,
        title,
        description,
        image,
        summary,
        roles,
        crDate: now,
        chDate: now,
        volumes: []
    };

    fileStore.write(`${id}/work.json`, work);
    res.status(201).json(work);
});

// Werk aktualisieren
router.put('/:id', (req, res) => {
    const existing = fileStore.read(`${req.params.id}/work.json`);
    if (!existing) return res.status(404).json({ error: 'Work not found' });

    const updated = { ...existing, ...req.body, id: req.params.id, chDate: Date.now() };
    fileStore.write(`${req.params.id}/work.json`, updated);
    res.json(updated);
});

// Werk löschen (inkl. aller Bände und Entitäten)
router.delete('/:id', (req, res) => {
    const existing = fileStore.read(`${req.params.id}/work.json`);
    if (!existing) return res.status(404).json({ error: 'Work not found' });

    fileStore.deleteDir(req.params.id);
    res.json({ deleted: true, id: req.params.id });
});

export default router;
