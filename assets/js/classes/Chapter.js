"use strict"

import helpers from "../helpers.js";
import api from "../api.js";
import data from "../data.js";
import Segment from "./Segment.js";

class Chapter {

    constructor({
                    id = null,
                    title = null,
                    description = null,
                    image = null,
                    summary = null,
                    roles = [],
                    crDate = null,
                    chDate = null,
                    volumeID = null,
                    workID = null,
                    segments = [],
                    segmentsData = []
                }) {
        Object.assign(this, {id, title, description, image, summary, roles, chDate, crDate, volumeID, segments});

        if (!crDate) this.crDate = Date.now();
        if (!chDate) this.chDate = Date.now();

        if (!id) this.id = helpers.createID();

        window.__currentChapterId = this.id;
        this.workID = workID || window.__currentWorkId;

        if (this.segments.length === 0 && segmentsData.length === 0) {
            api.createSegment({
                workId: this.workID,
                volumeId: volumeID,
                chapterId: this.id,
                title: 'Abschnitt 1'
            }).then(mySegment => {
                this.segments.push(mySegment.id);
                data.segments.push(new Segment({...mySegment, chapterID: this.id}));
            });
        } else if (segmentsData.length > 0) {
            segmentsData.forEach(seg => {
                data.segments.push(new Segment({...seg, chapterID: this.id}));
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
        this.segments.forEach(segmentId => {
            const seg = data.segments.find(s => s.id === segmentId);
            if (seg) seg.save();
        });
        return api.updateChapter({
            workId: this.workID,
            volumeId: this.volumeID,
            id: this.id,
            title: this.title,
            description: this.description,
            image: this.image,
            summary: this.summary,
            roles: this.roles,
            segments: this.segments
        });
    }

    delete() {
        return api.deleteChapter({
            workId: this.workID,
            volumeId: this.volumeID,
            id: this.id
        }).then(() => {
            data.chapters = data.chapters.filter(c => c.id !== this.id);
            const volume = data.volumes.find(v => v.id === this.volumeID);
            if (volume) {
                volume.chapters = volume.chapters.filter(c => c !== this.id);
            }
        });
    }

}

export default Chapter;
