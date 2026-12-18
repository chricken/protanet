// server/index.js
// Haupteinstiegspunkt des ProtaNet-Servers

import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

import worksRouter from './routes/works.js';
import volumesRouter from './routes/volumes.js';
import chaptersRouter from './routes/chapters.js';
import segmentsRouter from './routes/segments.js';
import entitiesRouter from './routes/entities.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const settings = JSON.parse(fs.readFileSync(path.join(__dirname, 'settings.json'), 'utf-8'));

const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Statische Dateien (Frontend) – im Entwicklungsmodus ohne Cache
app.use(express.static(path.join(__dirname, '..'), {
    setHeaders: (res) => {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
    }
}));

// API-Routen
app.use('/api/works', worksRouter);
app.use('/api/works/:workId/volumes', volumesRouter);
app.use('/api/works/:workId/volumes/:volumeId/chapters', chaptersRouter);
app.use('/api/works/:workId/volumes/:volumeId/chapters/:chapterId/segments', segmentsRouter);
app.use('/api/works/:workId/entities', entitiesRouter);

// Settings-Endpoint
app.get('/api/settings', (req, res) => {
    res.json(settings);
});

// Fallback: index.html für SPA-Routen
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`ProtaNet server running at http://localhost:${PORT}`);
    console.log(`Login required: ${settings.loginRequired}`);
});
