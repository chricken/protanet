'use strict';

/*
ViewNodes – Nodeansicht für die Storyentwicklung
- Alle Abschnitte des aktuellen Bands als verschiebbare Knoten (SVG + HTML)
- Knoten können per Drag & Drop bewegt werden
- Per Klick auf "+" können Verzweigungen (neue Folgeknoten) angelegt werden
- Verbindungen werden als SVG-Linien gezeichnet
*/

import dom from '../../dom.js';
import elements from '../../elements.js';
import data from '../../data.js';
import api from '../../api.js';
import CompButton from '../../components/button/button.js';

// Knoten-Positionen merken (pro Segment-ID)
const nodePositions = {};
let nextX = 60;
let nextY = 60;

const ViewNodes = ({ volume = null } = {}) => {
    elements.ui.innerHTML = '';
    elements.workbench.innerHTML = '';

    const vol = volume || data.volumes[0];
    if (!vol) {
        dom.create({
            parent: elements.workbench,
            tagName: 'p',
            content: 'Kein Band geladen.'
        });
        return;
    }

    dom.create({
        parent: elements.ui,
        tagName: 'h3',
        content: 'Story-Nodes'
    });
    dom.create({
        parent: elements.ui,
        tagName: 'p',
        content: 'Knoten verschieben per Drag & Drop. "+" legt eine Verzweigung an.'
    });

    // Arbeitsfläche
    const canvas = dom.create({
        parent: elements.workbench,
        tagName: 'div',
        cssClassName: 'node-canvas',
        attr: { id: 'node-canvas' }
    });

    // SVG für Verbindungslinien (unter den Knoten)
    const svg = dom.create({
        parent: canvas,
        tagName: 'svg',
        cssClassName: 'node-lines',
        attr: {
            width: '100%',
            height: '100%'
        }
    });

    // Alle Kapitel des Bands laden, dann alle Segmente
    api.listChapters({
        workId: window.__currentWorkId,
        volumeId: vol.id
    }).then(chapters => {
        const allSegments = [];
        let chain = Promise.resolve();

        chapters.forEach(ch => {
            chain = chain.then(() =>
                api.listSegments({
                    workId: window.__currentWorkId,
                    volumeId: vol.id,
                    chapterId: ch.id
                }).then(segments => {
                    segments.forEach(s => allSegments.push({ ...s, chapterTitle: ch.title }));
                })
            );
        });

        return chain.then(() => allSegments);
    }).then(segments => {
        if (segments.length === 0) {
            dom.create({
                parent: canvas,
                tagName: 'p',
                content: 'Noch keine Abschnitte vorhanden. Lege in der Schreibansicht welche an.'
            });
            return;
        }

        // Knoten in einer Kette anordnen
        segments.forEach((seg, idx) => {
            if (!nodePositions[seg.id]) {
                nodePositions[seg.id] = { x: 60 + (idx % 4) * 220, y: 60 + Math.floor(idx / 4) * 140 };
            }
            createNode(canvas, svg, seg, vol, idx, segments);
        });

        // Verbindungen zeichnen (lineare Kette)
        drawConnections(svg, segments);
    });

    dom.create({
        tagName: 'link',
        parent: elements.tabs,
        attr: { rel: 'stylesheet', href: 'assets/js/views/Nodes/Nodes.css' }
    });
};

function createNode(canvas, svg, seg, vol, idx, allSegments) {
    const pos = nodePositions[seg.id];

    const node = dom.create({
        parent: canvas,
        tagName: 'div',
        cssClassName: 'story-node',
        content: '',
        styles: {
            left: pos.x + 'px',
            top: pos.y + 'px'
        },
        attr: {
            'data-segment-id': seg.id
        }
    });

    // Titel
    dom.create({
        parent: node,
        tagName: 'div',
        cssClassName: 'node-title',
        content: seg.title || `Abschnitt ${idx + 1}`
    });

    // Beschreibung (gekürzt)
    dom.create({
        parent: node,
        tagName: 'div',
        cssClassName: 'node-desc',
        content: (seg.description || seg.text || '').substring(0, 80)
    });

    // Kapitel-Label
    if (seg.chapterTitle) {
        dom.create({
            parent: node,
            tagName: 'div',
            cssClassName: 'node-chapter',
            content: seg.chapterTitle
        });
    }

    // "+" Button für Verzweigung
    CompButton({
        parent: node,
        legend: '+',
        callback: () => {
            api.createSegment({
                workId: window.__currentWorkId,
                volumeId: vol.id,
                chapterId: seg.chapterID,
                title: 'Neuer Knoten',
                description: '...'
            }).then(newSeg => {
                nodePositions[newSeg.id] = { x: pos.x + 220, y: pos.y + 60 };
                ViewNodes({ volume: vol });
            });
        }
    });

    // Drag & Drop
    let isDragging = false;
    let offsetX = 0;
    let offsetY = 0;

    node.addEventListener('mousedown', (e) => {
        if (e.target.tagName === 'BUTTON') return;
        isDragging = true;
        offsetX = e.clientX - pos.x;
        offsetY = e.clientY - pos.y;
        node.classList.add('dragging');
        e.preventDefault();
    });

    document.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const canvasRect = canvas.getBoundingClientRect();
        pos.x = e.clientX - canvasRect.left - offsetX;
        pos.y = e.clientY - canvasRect.top - offsetY;
        node.style.left = pos.x + 'px';
        node.style.top = pos.y + 'px';
    });

    document.addEventListener('mouseup', () => {
        if (isDragging) {
            isDragging = false;
            node.classList.remove('dragging');
        }
    });
}

function drawConnections(svg, segments) {
    svg.innerHTML = '';
    for (let i = 0; i < segments.length - 1; i++) {
        const from = nodePositions[segments[i].id];
        const to = nodePositions[segments[i + 1].id];
        if (!from || !to) continue;

        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', from.x + 90);  // Mitte des Knotens (ca. 180px breit)
        line.setAttribute('y1', from.y + 30);
        line.setAttribute('x2', to.x);
        line.setAttribute('y2', to.y + 30);
        line.setAttribute('stroke', 'var(--accent-color, #4a90d9)');
        line.setAttribute('stroke-width', '2');
        line.setAttribute('marker-end', 'url(#arrowhead)');
        svg.appendChild(line);
    }
}

export default ViewNodes;
