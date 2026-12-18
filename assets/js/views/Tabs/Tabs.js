'use strict';

import dom from '../../dom.js';
import elements from '../../elements.js';
import data from '../../data.js';

import CompTab from '../../components/tab/tab.js';
import Volume from "../../classes/Volume.js";
import ViewEditVolume from "../EditVolume/EditVolume.js";
import ViewVolume from "../Volume/Volume.js";
import ViewWrite from "../Write/Write.js";
import ViewNodes from "../Nodes/Nodes.js";

// Aktiver Ansichts-Tab (write | nodes | volume)
let activeView = 'volume';

const tabs = () => {
    elements.tabs.innerHTML = '';

    data.volumes.forEach((volume, index) => {
        CompTab({
            volume,
            legend: `${index}: ${volume.title}`,
            editable: true,
            index,
            callback({ elLegend, index }) {
                activeView = 'volume';
                ViewVolume({ volume, elLegend, index });
            },
        });
    });

    if (data.work?.id) {
        CompTab({
            legend: '+ Add Volume',
            callback() {
                const myVolume = new Volume({ workID: data.work.id });
                data.work.volumes.push(myVolume.id);
                data.volumes.push(myVolume);
                myVolume.save();
                data.work.save();
                tabs();
                ViewEditVolume(myVolume);
            }
        });

        // === Schreibansicht ===
        CompTab({
            legend: '✎ Schreiben',
            active: activeView === 'write',
            callback() {
                activeView = 'write';
                tabs();
                ViewWrite({ volume: data.volumes[0] });
            }
        });

        // === Nodeansicht ===
        CompTab({
            legend: '⬡ Nodes',
            active: activeView === 'nodes',
            callback() {
                activeView = 'nodes';
                tabs();
                ViewNodes({ volume: data.volumes[0] });
            }
        });
    }

    dom.create({
        tagName: 'link',
        parent: elements.tabs,
        attr: {
            rel: 'stylesheet',
            href: 'assets/js/views/Tabs/Tabs.css'
        }
    });
};

export default tabs;
