"use strict"

import helpers from "../helpers.js";
import api from "../api.js";

class Person {

    constructor({
                    id = null,
                    prename = null,
                    surname = null,
                    altNames = [],
                    image = null,
                    placeBirth = null,
                    dateBirth = null,
                    roles = [],
                    placeDeath = null,
                    dateDeath = null,
                    description = null,
                    characterArc = null,
                    motivation = null,
                    communicationStyle = null,
                    appearance = null,
                    relationships = [],
                    crDate = null,
                    chDate = null,
                }) {
        Object.assign(this, {
            id, prename, surname, altNames, image,
            placeBirth, dateBirth, roles, placeDeath, dateDeath,
            description, characterArc, motivation, communicationStyle, appearance,
            relationships, chDate, crDate
        });

        if (!crDate) this.crDate = Date.now();
        if (!chDate) this.chDate = Date.now();

        if (!id) {
            this.id = helpers.createID();
            this.save();
        }
    }

    update() {}
    render() {}
    connect() {}

    save() {
        this.chDate = Date.now();
        return api.updateEntity({
            workId: window.__currentWorkId,
            type: 'persons',
            id: this.id,
            ...this
        });
    }

    delete() {
        return api.deleteEntity({
            workId: window.__currentWorkId,
            type: 'persons',
            id: this.id
        });
    }
}

export default Person;
