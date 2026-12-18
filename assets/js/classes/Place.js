"use strict"

import helpers from "../helpers.js";
import api from "../api.js";

class Place {

    constructor({
                    id = null,
                    name = null,
                    altNames = [],
                    description = null,
                    partOf = [],
                    image = null,
                    relationships = [],
                    crDate = null,
                    chDate = null,
                }) {
        Object.assign(this, {id, name, altNames, description, partOf, image, relationships, chDate, crDate});

        if (!crDate) this.crDate = Date.now();
        if (!chDate) this.chDate = Date.now();

        if (!id) this.id = helpers.createID();
    }

    update() {}
    render() {}
    connect() {}

    save() {
        this.chDate = Date.now();
        return api.updateEntity({
            workId: window.__currentWorkId,
            type: 'places',
            id: this.id,
            ...this
        });
    }

    delete() {
        return api.deleteEntity({
            workId: window.__currentWorkId,
            type: 'places',
            id: this.id
        });
    }
}

export default Place;
