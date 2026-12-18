"use strict";

import api from "./api.js";
import dom from "./dom.js";
import prefill from "./prefill.js";
import Work from "./classes/Work.js";
import ViewEditWork from "./views/EditWork/EditWork.js";
import Tabs from "./views/Tabs/Tabs.js";
import Worktitle from "./components/WorkTitle/WorkTitle.js";

const init = () => {
    dom.mapping();
    prefill.basic();

    // Prüfe, ob eine Work-ID gespeichert ist und lade sie
    let loaded = localStorage.getItem('loadedWorkID');
    if (loaded) {
        api.loadWork({ id: loaded }).then(
            work => {
                window.__currentWorkId = work.id;
                return new Work(work);
            }
        ).then(
            ViewEditWork
        ).then(
            Tabs
        ).then(
            Worktitle
        ).catch(
            console.error
        );
    }
}

init();
