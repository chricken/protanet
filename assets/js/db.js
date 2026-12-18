"use strict";

/*
API-Client (Alias für api.js) – wird von den Klassen importiert.
*/

import api from "./api.js";

// db.js wird jetzt durch api.js ersetzt.
// Die Methodennamen bleiben kompatibel, wo möglich.
const db = {
    // Generische Methoden (werden von Klassen mit spezifischen API-Calls ersetzt)
    init() {
        return Promise.resolve();
    },

    storeData({ dbName, payload }) {
        // Mapping von dbName auf API-Aufrufe
        const id = payload.id || payload.workID;
        switch (dbName) {
            case 'works':
                return payload.id ? api.updateWork(payload) : api.createWork(payload);
            case 'volumes':
                return api.updateVolume({ workId: payload.workID, id: payload.id, ...payload });
            case 'chapters':
                return api.updateChapter({ workId: payload.workID || window.__currentWorkId, volumeId: payload.volumeID, id: payload.id, ...payload });
            case 'segments':
                return api.updateSegment({ workId: window.__currentWorkId, volumeId: window.__currentVolumeId, chapterId: payload.chapterID, id: payload.id, ...payload });
            case 'persons':
                return payload.id ? api.updateEntity({ workId: window.__currentWorkId, type: 'persons', id: payload.id, ...payload }) : api.createEntity({ workId: window.__currentWorkId, type: 'persons', ...payload });
            case 'places':
                return payload.id ? api.updateEntity({ workId: window.__currentWorkId, type: 'places', id: payload.id, ...payload }) : api.createEntity({ workId: window.__currentWorkId, type: 'places', ...payload });
            case 'things':
                return payload.id ? api.updateEntity({ workId: window.__currentWorkId, type: 'things', id: payload.id, ...payload }) : api.createEntity({ workId: window.__currentWorkId, type: 'things', ...payload });
            case 'events':
                return payload.id ? api.updateEntity({ workId: window.__currentWorkId, type: 'events', id: payload.id, ...payload }) : api.createEntity({ workId: window.__currentWorkId, type: 'events', ...payload });
            default:
                return Promise.reject(new Error(`Unknown dbName: ${dbName}`));
        }
    },

    loadData({ dbName, id }) {
        switch (dbName) {
            case 'works':
                return api.loadWork({ id });
            case 'volumes':
                return api.loadVolume({ workId: window.__currentWorkId, id });
            case 'chapters':
                return api.loadChapter({ workId: window.__currentWorkId, volumeId: window.__currentVolumeId, id });
            case 'segments':
                return api.loadSegment({ workId: window.__currentWorkId, volumeId: window.__currentVolumeId, chapterId: window.__currentChapterId, id });
            default:
                return api.loadEntity({ workId: window.__currentWorkId, type: dbName, id });
        }
    },

    deleteData({ dbName, id }) {
        switch (dbName) {
            case 'works':
                return api.deleteWork({ id });
            case 'volumes':
                return api.deleteVolume({ workId: window.__currentWorkId, id });
            case 'chapters':
                return api.deleteChapter({ workId: window.__currentWorkId, volumeId: window.__currentVolumeId, id });
            case 'segments':
                return api.deleteSegment({ workId: window.__currentWorkId, volumeId: window.__currentVolumeId, chapterId: window.__currentChapterId, id });
            default:
                return api.deleteEntity({ workId: window.__currentWorkId, type: dbName, id });
        }
    },

    listAllData({ dbName, fields = null }) {
        const project = (record) => {
            if (!Array.isArray(fields) || fields.length === 0) return record;
            const out = { id: record.id };
            fields.forEach(key => {
                if (Object.prototype.hasOwnProperty.call(record, key)) out[key] = record[key];
            });
            return out;
        };

        let promise;
        switch (dbName) {
            case 'works':
                promise = api.listWorks();
                break;
            case 'volumes':
                promise = api.listVolumes({ workId: window.__currentWorkId });
                break;
            case 'chapters':
                promise = api.listChapters({ workId: window.__currentWorkId, volumeId: window.__currentVolumeId });
                break;
            case 'segments':
                promise = api.listSegments({ workId: window.__currentWorkId, volumeId: window.__currentVolumeId, chapterId: window.__currentChapterId });
                break;
            default:
                promise = api.listEntities({ workId: window.__currentWorkId, type: dbName });
        }
        return promise.then(list => list.map(project));
    }
};

export default db;
