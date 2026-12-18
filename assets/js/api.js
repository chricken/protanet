"use strict";

/*
API-Client für die Kommunikation mit dem ProtaNet-Backend.
Ersetzt die bisherige indexedDB-Implementierung.
Alle Methoden geben Promises zurück und verwenden then-Chaining.
*/

const api = {
    baseUrl: '/api',

    // Hilfsmethode für HTTP-Requests
    request({ method = 'GET', url, body = null }) {
        const options = {
            method,
            headers: {
                'Accept': 'application/json'
            }
        };
        if (body !== null) {
            options.headers['Content-Type'] = 'application/json';
            options.body = JSON.stringify(body);
        }
        return fetch(`${this.baseUrl}${url}`, options).then(response => {
            // Erst als Text lesen, dann parsen – so bekommen wir eine klare Fehlermeldung
            return response.text().then(text => {
                let data;
                try {
                    data = text ? JSON.parse(text) : null;
                } catch (e) {
                    // Antwort ist kein JSON (z.B. HTML vom SPA-Fallback)
                    console.error(`API ${method} ${url} lieferte kein JSON:`, text.substring(0, 200));
                    return Promise.reject(new Error(`Server lieferte kein JSON (Status ${response.status}). Läuft der Server?`));
                }
                if (!response.ok) {
                    return Promise.reject(data || new Error(`HTTP ${response.status}`));
                }
                return data;
            });
        });
    },

    // === Werke ===
    listWorks() {
        return this.request({ url: '/works' });
    },
    loadWork({ id }) {
        return this.request({ url: `/works/${id}` });
    },
    createWork({ title, description = '', image = null, summary = '', roles = [] }) {
        return this.request({
            method: 'POST',
            url: '/works',
            body: { title, description, image, summary, roles }
        });
    },
    updateWork({ id, ...data }) {
        return this.request({
            method: 'PUT',
            url: `/works/${id}`,
            body: data
        });
    },
    deleteWork({ id }) {
        return this.request({
            method: 'DELETE',
            url: `/works/${id}`
        });
    },

    // === Bände ===
    listVolumes({ workId }) {
        return this.request({ url: `/works/${workId}/volumes` });
    },
    loadVolume({ workId, id }) {
        return this.request({ url: `/works/${workId}/volumes/${id}` });
    },
    createVolume({ workId, title, description = '', image = null, summary = '', roles = [] }) {
        return this.request({
            method: 'POST',
            url: `/works/${workId}/volumes`,
            body: { title, description, image, summary, roles }
        });
    },
    updateVolume({ workId, id, ...data }) {
        return this.request({
            method: 'PUT',
            url: `/works/${workId}/volumes/${id}`,
            body: data
        });
    },
    deleteVolume({ workId, id }) {
        return this.request({
            method: 'DELETE',
            url: `/works/${workId}/volumes/${id}`
        });
    },

    // === Kapitel ===
    listChapters({ workId, volumeId }) {
        return this.request({ url: `/works/${workId}/volumes/${volumeId}/chapters` });
    },
    loadChapter({ workId, volumeId, id }) {
        return this.request({ url: `/works/${workId}/volumes/${volumeId}/chapters/${id}` });
    },
    createChapter({ workId, volumeId, title, description = '', image = null, summary = '', roles = [] }) {
        return this.request({
            method: 'POST',
            url: `/works/${workId}/volumes/${volumeId}/chapters`,
            body: { title, description, image, summary, roles }
        });
    },
    updateChapter({ workId, volumeId, id, ...data }) {
        return this.request({
            method: 'PUT',
            url: `/works/${workId}/volumes/${volumeId}/chapters/${id}`,
            body: data
        });
    },
    deleteChapter({ workId, volumeId, id }) {
        return this.request({
            method: 'DELETE',
            url: `/works/${workId}/volumes/${volumeId}/chapters/${id}`
        });
    },

    // === Abschnitte ===
    listSegments({ workId, volumeId, chapterId }) {
        return this.request({ url: `/works/${workId}/volumes/${volumeId}/chapters/${chapterId}/segments` });
    },
    loadSegment({ workId, volumeId, chapterId, id }) {
        return this.request({ url: `/works/${workId}/volumes/${volumeId}/chapters/${chapterId}/segments/${id}` });
    },
    createSegment({ workId, volumeId, chapterId, title = '', description = '', text = '', image = null }) {
        return this.request({
            method: 'POST',
            url: `/works/${workId}/volumes/${volumeId}/chapters/${chapterId}/segments`,
            body: { title, description, text, image }
        });
    },
    updateSegment({ workId, volumeId, chapterId, id, ...data }) {
        return this.request({
            method: 'PUT',
            url: `/works/${workId}/volumes/${volumeId}/chapters/${chapterId}/segments/${id}`,
            body: data
        });
    },
    deleteSegment({ workId, volumeId, chapterId, id }) {
        return this.request({
            method: 'DELETE',
            url: `/works/${workId}/volumes/${volumeId}/chapters/${chapterId}/segments/${id}`
        });
    },

    // === Entitäten (Personen, Orte, Gegenstände, Ereignisse, etc.) ===
    listEntities({ workId, type }) {
        return this.request({ url: `/works/${workId}/entities/${type}` });
    },
    loadEntity({ workId, type, id }) {
        return this.request({ url: `/works/${workId}/entities/${type}/${id}` });
    },
    createEntity({ workId, type, ...data }) {
        return this.request({
            method: 'POST',
            url: `/works/${workId}/entities/${type}`,
            body: data
        });
    },
    updateEntity({ workId, type, id, ...data }) {
        return this.request({
            method: 'PUT',
            url: `/works/${workId}/entities/${type}/${id}`,
            body: data
        });
    },
    deleteEntity({ workId, type, id }) {
        return this.request({
            method: 'DELETE',
            url: `/works/${workId}/entities/${type}/${id}`
        });
    },

    // === Settings ===
    getSettings() {
        return this.request({ url: '/settings' });
    }
};

export default api;
