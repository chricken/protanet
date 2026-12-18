// server/fileStore.js
// Modul zum Lesen und Schreiben von JSON-Dateien im data/-Verzeichnis

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', 'data');

// Sicherstellen, dass das data-Verzeichnis existiert
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

const fileStore = {
    // Liest eine JSON-Datei. Gibt null zurück, wenn sie nicht existiert.
    read(filePath) {
        const fullPath = path.join(DATA_DIR, filePath);
        if (!fs.existsSync(fullPath)) return null;
        const raw = fs.readFileSync(fullPath, 'utf-8');
        try {
            return JSON.parse(raw);
        } catch {
            return null;
        }
    },

    // Schreibt ein Objekt als JSON-Datei. Erstellt Ordner rekursiv.
    write(filePath, data) {
        const fullPath = path.join(DATA_DIR, filePath);
        const dir = path.dirname(fullPath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        fs.writeFileSync(fullPath, JSON.stringify(data, null, 2), 'utf-8');
        return data;
    },

    // Löscht eine Datei. Gibt true zurück, wenn gelöscht, false wenn nicht gefunden.
    delete(filePath) {
        const fullPath = path.join(DATA_DIR, filePath);
        if (!fs.existsSync(fullPath)) return false;
        fs.unlinkSync(fullPath);
        return true;
    },

    // Listet alle JSON-Dateien in einem Verzeichnis auf (nicht rekursiv)
    list(dirPath = '') {
        const fullPath = path.join(DATA_DIR, dirPath);
        if (!fs.existsSync(fullPath)) return [];
        const entries = fs.readdirSync(fullPath, { withFileTypes: true });
        const files = [];
        for (const entry of entries) {
            if (!entry.isDirectory() && entry.name.endsWith('.json')) {
                files.push(entry.name);
            }
        }
        return files;
    },

    // Löscht ein Verzeichnis rekursiv
    deleteDir(dirPath) {
        const fullPath = path.join(DATA_DIR, dirPath);
        if (!fs.existsSync(fullPath)) return false;
        fs.rmSync(fullPath, { recursive: true, force: true });
        return true;
    }
};

export default fileStore;
