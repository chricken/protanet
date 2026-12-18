'use strict';

import dom from '../../dom.js';
import elements from '../../elements.js';
import api from '../../api.js';

import CompInputText from '../inputText/inputText.js';
import CompInputMultiline from '../inputMultiline/inputMultiline.js';
import CompButton from '../button/button.js';
import Work from "../../classes/Work.js";
import ViewTabs from "../../views/Tabs/Tabs.js";
import CompWorkTitle from "../WorkTitle/WorkTitle.js";
import ViewEditWork from "../../views/EditWork/EditWork.js";
import data from "../../data.js";

const CreateNewWork = () => {

    const myWork = {};

    dom.create({
        tagName: 'h3',
        parent: elements.workbench,
        content: 'Create New Work'
    });

    CompInputText({
        legend: 'Work Title',
        parent: elements.workbench,
        callback(value) {
            myWork.title = value;
        }
    });

    CompInputMultiline({
        legend: 'Description',
        parent: elements.workbench,
        callback(value) {
            myWork.description = value;
        }
    });

    CompInputMultiline({
        legend: 'Summary',
        parent: elements.workbench,
        callback(value) {
            myWork.summary = value;
        }
    });

    CompButton({
        parent: elements.workbench,
        legend: 'Create Work',
        callback() {
            if (!myWork.title) {
                alert('Please enter a title');
                return;
            }
            api.createWork({
                title: myWork.title,
                description: myWork.description || '',
                summary: myWork.summary || ''
            }).then(createdWork => {
                return api.loadWork({ id: createdWork.id }).then(fullWork => {
                    window.__currentWorkId = fullWork.id;
                    return new Work(fullWork);
                });
            }).then(
                () => {
                    ViewTabs();
                    CompWorkTitle();
                    ViewEditWork();
                }
            ).then(
                () => localStorage.setItem('loadedWorkID', data.work.id)
            ).catch(
                console.warn
            );
        }
    });

    dom.create({
        tagName: 'link',
        parent: elements.tabs,
        attr: {
            rel: 'stylesheet',
            href: 'assets/js/components/CreateNewWork/CreateNewWork.css'
        }
    });
}

export default CreateNewWork;
