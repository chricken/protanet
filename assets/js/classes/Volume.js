"use strict"

import helpers from "../helpers.js";
import api from "../api.js";
import data from "../data.js";
import Chapter from "./Chapter.js";

class Volume {

    constructor({
                    id = null,
                    title = null,
                    description = null,
                    image = null,
                    summary = null,
                    roles = [],
                    crDate = null,
                    chDate = null,
                    workID = null,
                    chapters = [],
                    chaptersData = []
                }) {
        Object.assign(this, {id, title, description, image, summary, roles, chDate, crDate, workID, chapters});

        if (!crDate) this.crDate = Date.now();
        if (!chDate) this.chDate = Date.now();

        if (!id) this.id = helpers.createID();

        window.__currentVolumeId = this.id;

        if (this.chapters.length === 0 && chaptersData.length === 0) {
            // Neuer Band: erstes Kapitel anlegen
            api.createChapter({
                workId: workID,
                volumeId: this.id,
                title: 'Kapitel 1'
            }).then(myChapter => {
                this.chapters.push(myChapter.id);
                data.chapters.push(new Chapter({...myChapter, volumeID: this.id, workID}));
            });
        } else if (chaptersData.length > 0) {
            chaptersData.forEach(ch => {
                data.chapters.push(new Chapter({...ch, volumeID: this.id, workID}));
            });
        }
    }

    update() {

    }

    render() {

    }

    connect() {

    }

    save() {
        this.chDate = Date.now();
        this.chapters.forEach(chapterId => {
            const ch = data.chapters.find(c => c.id === chapterId);
            if (ch) ch.save();
        });
        return api.updateVolume({
            workId: this.workID,
            id: this.id,
            title: this.title,
            description: this.description,
            image: this.image,
            summary: this.summary,
            roles: this.roles,
            chapters: this.chapters
        });
    }

    delete() {
        return api.deleteVolume({ workId: this.workID, id: this.id }).then(() => {
            data.volumes = data.volumes.filter(v => v.id !== this.id);
            if (data.work) {
                data.work.volumes = data.work.volumes.filter(v => v !== this.id);
            }
        });
    }

}

export default Volume;
