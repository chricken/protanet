'use strict';

import dom from '../../dom.js';
import elements from '../../elements.js';
import api from '../../api.js';
import data from '../../data.js';

// Components
import CompButton from '../../components/button/button.js';
import selectList from "../../components/selectList/selectList.js";
import CompInfoBox from '../../components/InfoBox_alt/InfoBox.js';
import CompCreateNewWork from '../../components/CreateNewWork/CreateNewWork.js';
import ViewTabs from '../Tabs/Tabs.js';
import CompWorkTitle from '../../components/WorkTitle/WorkTitle.js';
import ViewEditWork from '../EditWork/EditWork.js';

// Classes
import Work from "../../classes/Work.js";

const ManageWorks = () => {

    elements.workbench.innerHTML = '';

    dom.create({
        tagName: 'h1',
        parent: elements.workbench,
        content: 'Manage Works'
    });

    const parentWorksList = dom.create({
        tagName: 'div',
        parent: elements.workbench,
    });

    api.listWorks().then(works => {

        const parentLoadWorks = dom.create({
            parent: parentWorksList,
            cssClassName: 'parentLoadWorks',
        });

        selectList({
            legend: 'Load Work',
            parent: parentLoadWorks,
            cssClassName: 'SelectList',
            capsuled: true,
            options: works.map(work => ({
                value: work.id,
                text: work.title,
            })),
            callback(selected) {
                let selectedWork = works.find(work => work.id === selected.value);

                if (selected) {
                    parentInfoWork.innerHTML = '';

                    dom.create({
                        parent: parentInfoWork,
                        tagName: 'h3',
                        content: selectedWork.title
                    });

                    CompInfoBox({
                        legend: 'Created',
                        text: new Date(selectedWork.crDate).toLocaleDateString(),
                        parent: parentInfoWork
                    });

                    CompInfoBox({
                        parent: parentInfoWork,
                        legend: 'Volumes',
                        text: (selectedWork.volumes || 0).toString()
                    });

                    if (selectedWork.summary) {
                        CompInfoBox({
                            parent: parentInfoWork,
                            legend: 'Summary',
                            text: selectedWork.summary
                        });
                    }

                    CompButton({
                        legend: 'Load',
                        parent: parentInfoWork,
                        callback() {
                            api.loadWork({ id: selectedWork.id }).then(fullWork => {
                                window.__currentWorkId = fullWork.id;
                                return new Work(fullWork);
                            }).then(
                                () => {
                                    ViewTabs();
                                    CompWorkTitle();
                                    ViewEditWork();
                                }
                            ).then(
                                () => localStorage.setItem('loadedWorkID', selectedWork.id)
                            ).catch(
                                console.warn
                            );
                        }
                    });
                }
            }
        });

        const parentInfoWork = dom.create({
            parent: parentLoadWorks,
            cssClassName: 'parentInfoWork',
        });
    });

    CompCreateNewWork();

    dom.create({
        tagName: 'link',
        parent: elements.tabs,
        attr: {
            rel: 'stylesheet',
            href: 'assets/js/views/ManageWorks/ManageWorks.css'
        }
    });
}

export default ManageWorks;
