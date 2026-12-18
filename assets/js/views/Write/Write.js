'use strict';

/*
ViewWrite – Schreibansicht
- Linke Sidebar (elements.ui): Kapitelübersicht des aktuellen Bands
- Hauptbereich (elements.workbench): Abschnitte des ausgewählten Kapitels
  mit contenteditable Titel, Beschreibung und Text
*/

import dom from '../../dom.js';
import elements from '../../elements.js';
import data from '../../data.js';
import api from '../../api.js';
import EditableText from '../../components/EditableText/EditableText.js';
import CompButton from '../../components/button/button.js';

let selectedChapterId = null;

const ViewWrite = ({ volume = null } = {}) => {
    elements.ui.innerHTML = '';
    elements.workbench.innerHTML = '';

    const vol = volume || data.volumes[0];
    if (!vol) {
        dom.create({
            parent: elements.workbench,
            tagName: 'p',
            content: 'Kein Band geladen. Bitte zuerst ein Werk laden.'
        });
        return;
    }

    // === Sidebar: Kapitelübersicht ===
    dom.create({
        parent: elements.ui,
        tagName: 'h3',
        content: vol.title || 'Band'
    });

    const chapterList = dom.create({
        parent: elements.ui,
        tagName: 'div',
        cssClassName: 'chapter-overview'
    });

    // Kapitel laden und auflisten
    api.listChapters({
        workId: window.__currentWorkId,
        volumeId: vol.id
    }).then(chapters => {
        chapters.forEach((ch, idx) => {
            const item = dom.create({
                parent: chapterList,
                tagName: 'div',
                cssClassName: 'chapter-item' + (ch.id === selectedChapterId ? ' active' : ''),
                content: `${idx + 1}. ${ch.title || 'Ohne Titel'}`,
                listeners: {
                    click: () => {
                        selectedChapterId = ch.id;
                        renderChapter(ch);
                        // Aktive Markierung aktualisieren
                        chapterList.querySelectorAll('.chapter-item').forEach(el => el.classList.remove('active'));
                        item.classList.add('active');
                    }
                }
            });
        });

        // Ersten Kapitel automatisch laden
        if (chapters.length > 0) {
            selectedChapterId = chapters[0].id;
            chapterList.querySelector('.chapter-item')?.classList.add('active');
            renderChapter(chapters[0]);
        }
    });

    // === Hauptbereich: Kapitel-Detail ===
    const renderChapter = (chapter) => {
        elements.workbench.innerHTML = '';

        dom.create({
            parent: elements.workbench,
            tagName: 'h2',
            content: chapter.title || 'Kapitel'
        });

        // Abschnitte laden
        api.listSegments({
            workId: window.__currentWorkId,
            volumeId: vol.id,
            chapterId: chapter.id
        }).then(segments => {
            if (segments.length === 0) {
                dom.create({
                    parent: elements.workbench,
                    tagName: 'p',
                    content: 'Noch keine Abschnitte. Lege unten einen neuen an.'
                });
            }

            segments.forEach((seg, idx) => {
                renderSegment(seg, idx, vol, chapter);
            });

            // Button: Neuer Abschnitt
            CompButton({
                parent: elements.workbench,
                legend: '+ Neuer Abschnitt',
                callback: () => {
                    api.createSegment({
                        workId: window.__currentWorkId,
                        volumeId: vol.id,
                        chapterId: chapter.id,
                        title: `Abschnitt ${segments.length + 1}`
                    }).then(newSeg => {
                        renderChapter(chapter);
                    });
                }
            });
        });
    };

    const renderSegment = (seg, idx, vol, chapter) => {
        const card = dom.create({
            parent: elements.workbench,
            tagName: 'div',
            cssClassName: 'segment-card'
        });

        dom.create({
            parent: card,
            tagName: 'h4',
            content: `${idx + 1}. ${seg.title || 'Abschnitt'}`
        });

        // Titel (editierbar)
        new EditableText({
            parent: card,
            value: seg.title || '',
            placeholder: 'Titel des Abschnitts',
            buttons: ['clear', 'copy'],
            multiline: false,
            cssClass: 'segment-title',
            onChange: (val) => {
                api.updateSegment({
                    workId: window.__currentWorkId,
                    volumeId: vol.id,
                    chapterId: chapter.id,
                    id: seg.id,
                    title: val
                });
            }
        });

        // Beschreibung (editierbar)
        new EditableText({
            parent: card,
            value: seg.description || '',
            placeholder: 'Kurze Beschreibung...',
            buttons: ['clear', 'copy'],
            cssClass: 'segment-description',
            onChange: (val) => {
                api.updateSegment({
                    workId: window.__currentWorkId,
                    volumeId: vol.id,
                    chapterId: chapter.id,
                    id: seg.id,
                    description: val
                });
            }
        });

        // Text (editierbar, mehrzeilig)
        new EditableText({
            parent: card,
            value: seg.text || '',
            placeholder: 'Hier schreiben...',
            buttons: ['clear', 'copy', 'paste', 'undo'],
            multiline: true,
            cssClass: 'segment-text',
            onChange: (val) => {
                api.updateSegment({
                    workId: window.__currentWorkId,
                    volumeId: vol.id,
                    chapterId: chapter.id,
                    id: seg.id,
                    text: val
                });
            }
        });

        // Löschen-Button
        CompButton({
            parent: card,
            legend: 'Abschnitt löschen',
            callback: () => {
                if (confirm('Abschnitt wirklich löschen?')) {
                    api.deleteSegment({
                        workId: window.__currentWorkId,
                        volumeId: vol.id,
                        chapterId: chapter.id,
                        id: seg.id
                    }).then(() => renderChapter(chapter));
                }
            }
        });
    };

    // CSS laden
    dom.create({
        tagName: 'link',
        parent: elements.tabs,
        attr: { rel: 'stylesheet', href: 'assets/js/views/Write/Write.css' }
    });
};

export default ViewWrite;
