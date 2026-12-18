'use strict';

/*
EditableText – contenteditable Component mit Toolbar.
Unterstützte Buttons (als Attribute kombinierbar):
  - clear: Eingabe leeren
  - copy: In Zwischenablage kopieren
  - paste: Aus Zwischenablage einfügen
*/

import dom from '../../dom.js';

const ICONS = {
    clear: '<svg viewBox="0 0 16 16" width="14" height="14"><path fill="currentColor" d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    copy: '<svg viewBox="0 0 16 16" width="14" height="14"><path fill="currentColor" d="M5 2h8v10H5z M3 5h2v9H3z"/></svg>',
    paste: '<svg viewBox="0 0 16 16" width="14" height="14"><path fill="currentColor" d="M6 2h7v12H6z M3 4h2v10H3z M8 6h4v2H8z"/></svg>',
    undo: '<svg viewBox="0 0 16 16" width="14" height="14"><path fill="currentColor" d="M7 3L3 7l4 4V8h4V6H7z"/></svg>'
};

class EditableText {
    constructor({
        parent = null,
        value = '',
        placeholder = 'Text eingeben...',
        buttons = [],           // z.B. ['clear', 'copy', 'paste']
        multiline = true,
        onChange = null,        // callback(text)
        cssClass = 'editable-text'
    } = {}) {
        this.value = value;
        this.onChange = onChange;

        // Container
        this.el = dom.create({
            parent,
            tagName: 'div',
            cssClassName: `editable-text-wrapper ${cssClass}`
        });

        // Toolbar (nur wenn Buttons konfiguriert)
        if (buttons.length > 0) {
            this.toolbar = dom.create({
                parent: this.el,
                tagName: 'div',
                cssClassName: 'editable-text-toolbar'
            });

            buttons.forEach(btn => {
                if (!ICONS[btn]) return;
                const btnEl = dom.create({
                    parent: this.toolbar,
                    tagName: 'button',
                    attr: {
                        type: 'button',
                        title: btn.charAt(0).toUpperCase() + btn.slice(1),
                        'data-action': btn
                    },
                    content: ICONS[btn]
                });
                btnEl.addEventListener('click', () => this.handleAction(btn));
            });
        }

        // Editierbarer Bereich
        this.editable = dom.create({
            parent: this.el,
            tagName: 'p',
            cssClassName: 'editable-text-content',
            content: value || '',
            attr: {
                contenteditable: 'true',
                'data-placeholder': placeholder
            },
            listeners: {
                input: (evt) => {
                    this.value = evt.target.innerHTML;
                    if (this.onChange) this.onChange(this.value);
                },
                blur: (evt) => {
                    this.value = evt.target.innerHTML;
                    if (this.onChange) this.onChange(this.value);
                }
            }
        });

        if (!value) this.editable.classList.add('is-empty');
    }

    handleAction(action) {
        switch (action) {
            case 'clear':
                this.editable.innerHTML = '';
                this.value = '';
                if (this.onChange) this.onChange('');
                break;
            case 'copy':
                navigator.clipboard.writeText(this.editable.innerText);
                break;
            case 'paste':
                navigator.clipboard.readText().then(text => {
                    this.editable.innerText = text;
                    this.value = text;
                    if (this.onChange) this.onChange(this.value);
                });
                break;
            case 'undo':
                document.execCommand('undo');
                break;
        }
    }

    update({ value }) {
        if (value !== undefined && value !== this.value) {
            this.value = value;
            this.editable.innerHTML = value || '';
        }
    }

    getElement() {
        return this.el;
    }
}

export default EditableText;
