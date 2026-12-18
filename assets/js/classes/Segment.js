"use strict"

import helpers from "../helpers.js";
import api from "../api.js";
import data from "../data.js";

class Segment {

    constructor({
                    id = null,
                    title = null,
                    description = null,
                    text = null,
                    image = null,
                    summary = null,
                    roles = [],
                    crDate = null,
                    chDate = null,
                    subsegments = [],
                    chapterID = null,
                    parentSegmentID = null,
                    paragraphs = [],
                    workID = null,
                    volumeID = null
                }) {
        Object.assign(this, {
            id,
            title,
            description,
            text,
            image,
            summary,
            roles,
            chDate,
            crDate,
            subsegments,
            chapterID,
            parentSegmentID,
            paragraphs
        });

        if (!crDate) this.crDate = Date.now();
        if (!chDate) this.chDate = Date.now();

        if (!id) this.id = helpers.createID();

        this.workID = workID || window.__currentWorkId;
        this.volumeID = volumeID || window.__currentVolumeId;
    }

    update() {

    }

    render() {

    }

    connect() {

    }

    save() {
        this.chDate = Date.now();
        return api.updateSegment({
            workId: this.workID,
            volumeId: this.volumeID,
            chapterId: this.chapterID,
            id: this.id,
            title: this.title,
            description: this.description,
            text: this.text,
            image: this.image,
            paragraphs: this.paragraphs
        });
    }

    delete() {
        return api.deleteSegment({
            workId: this.workID,
            volumeId: this.volumeID,
            chapterId: this.chapterID,
            id: this.id
        }).then(() => {
            data.segments = data.segments.filter(s => s.id !== this.id);
            const chapter = data.chapters.find(c => c.id === this.chapterID);
            if (chapter) {
                chapter.segments = chapter.segments.filter(s => s !== this.id);
            }
        });
    }

}

export default Segment;
