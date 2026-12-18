"use strict"

import helpers from "../helpers.js";
import db from "../db.js";
import api from "../api.js";
import data from "../data.js";
import Volume from "./Volume.js";

class Work {

    constructor({
                    id = null,
                    title = null,
                    description = null,
                    image = null,
                    summary = null,
                    roles = [],
                    crDate = null,
                    chDate = null,
                    volumes = [],
                    volumesData = []
                } = {}) {
        Object.assign(this, {id, title, description, image, summary, roles, chDate, crDate, volumes});

        if (!crDate) this.crDate = Date.now();
        if (!chDate) this.chDate = Date.now();

        if (!id) this.id = helpers.createID();

        // Globalen Kontext setzen
        window.__currentWorkId = this.id;

        // Beim Anlegen eines neuen Werkes wird dieses in das data-Objekt geschrieben
        data.work = this;
        data.volumes = [];
        data.chapters = [];
        data.segments = [];

        return new Promise((resolve, reject) => {
            if (volumes.length === 0 && volumesData.length === 0) {
                // Neues Werk: ersten Band anlegen
                api.createVolume({
                    workId: this.id,
                    title: 'Band 1'
                }).then(myVolume => {
                    this.volumes.push(myVolume.id);
                    data.volumes.push(new Volume({...myVolume, workID: this.id}));
                    return this.save();
                }).then(
                    () => resolve(this)
                ).catch(reject);
            } else if (volumesData.length > 0) {
                // Werk mit vorhandenen Bänden: lade alle Bände
                Promise.all(volumesData.map(vol => {
                    window.__currentVolumeId = vol.id;
                    return api.loadVolume({ workId: this.id, id: vol.id }).then(volumeData => {
                        data.volumes.push(new Volume({...volumeData, workID: this.id}));
                    });
                })).then(
                    () => resolve(this)
                ).catch(reject);
            } else {
                resolve(this);
            }
        })

    }

    update() {
        return api.updateWork({ id: this.id, title: this.title, description: this.description, image: this.image, summary: this.summary, roles: this.roles });
    }

    render() {

    }

    connect() {

    }

    save() {
        this.chDate = Date.now();

        // Bände speichern
        const volumeSaves = this.volumes.map(volumeId => {
            const vol = data.volumes.find(v => v.id === volumeId);
            if (vol) return vol.save();
            return Promise.resolve();
        });

        return Promise.all(volumeSaves).then(
            () => api.updateWork({
                id: this.id,
                title: this.title,
                description: this.description,
                image: this.image,
                summary: this.summary,
                roles: this.roles,
                volumes: this.volumes
            })
        );
    }

    delete() {
        return api.deleteWork({ id: this.id }).then(
            () => {
                data.work = null;
                data.volumes = [];
                data.chapters = [];
                data.segments = [];
            }
        );
    }

}

export default Work;
