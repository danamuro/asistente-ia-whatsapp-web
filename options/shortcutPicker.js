'use strict';

(function (global) {
    const DEFAULT_SHORTCUT = {
        altKey: true,
        ctrlKey: false,
        shiftKey: false,
        metaKey: false,
        key: 'n',
        code: 'KeyN'
    };

    const MODIFIER_KEYS = new Set(['Control', 'Alt', 'Shift', 'Meta', 'AltGraph']);

    function formatShortcutLabel(shortcut) {
        const s = shortcut && shortcut.key ? shortcut : DEFAULT_SHORTCUT;
        const parts = [];
        if (s.ctrlKey) parts.push('Ctrl');
        if (s.altKey) parts.push('Alt');
        if (s.shiftKey) parts.push('Shift');
        if (s.metaKey) parts.push('Cmd');

        let mainKey = '';
        if (s.code && s.code.startsWith('Key')) {
            mainKey = s.code.slice(3).toUpperCase();
        } else if (s.code && s.code.startsWith('Digit')) {
            mainKey = s.code.slice(5);
        } else if (s.key === ' ') {
            mainKey = 'Espacio';
        } else {
            mainKey = (s.key || 'N').toUpperCase();
        }

        parts.push(mainKey);
        return parts.join(' + ');
    }

    function initShortcutRecorder({ buttonEl, resetEl, hintEl, initialShortcut, onChange }) {
        if (!buttonEl) return null;

        let currentShortcut = initialShortcut && initialShortcut.key
            ? { ...DEFAULT_SHORTCUT, ...initialShortcut }
            : { ...DEFAULT_SHORTCUT };
        let recording = false;

        function render() {
            if (recording) {
                buttonEl.textContent = 'Pulsa el atajo…';
                buttonEl.classList.add('recording');
            } else {
                buttonEl.textContent = formatShortcutLabel(currentShortcut);
                buttonEl.classList.remove('recording');
            }
        }

        function setHint(message, isError = false) {
            if (!hintEl) return;
            hintEl.textContent = message;
            hintEl.classList.toggle('error', isError);
        }

        function stopRecording() {
            recording = false;
            render();
        }

        buttonEl.addEventListener('click', () => {
            recording = !recording;
            render();
            if (recording) {
                buttonEl.focus();
                setHint('Presiona una combinación con Alt, Ctrl o Cmd (Esc para cancelar).', false);
            } else {
                setHint('', false);
            }
        });

        buttonEl.addEventListener('blur', () => {
            if (recording) {
                stopRecording();
                setHint('', false);
            }
        });

        buttonEl.addEventListener('keydown', (e) => {
            if (!recording) return;
            e.preventDefault();
            e.stopPropagation();

            if (e.key === 'Escape') {
                stopRecording();
                setHint('', false);
                return;
            }

            if (MODIFIER_KEYS.has(e.key)) {
                return;
            }

            if (!e.altKey && !e.ctrlKey && !e.metaKey) {
                setHint('Incluye Alt, Ctrl o Cmd para no interferir al escribir.', true);
                return;
            }

            currentShortcut = {
                altKey: Boolean(e.altKey),
                ctrlKey: Boolean(e.ctrlKey),
                shiftKey: Boolean(e.shiftKey),
                metaKey: Boolean(e.metaKey),
                key: e.key,
                code: e.code || ''
            };

            stopRecording();
            setHint('', false);
            if (typeof onChange === 'function') {
                onChange({ ...currentShortcut });
            }
        });

        if (resetEl) {
            resetEl.addEventListener('click', () => {
                currentShortcut = { ...DEFAULT_SHORTCUT };
                stopRecording();
                setHint('', false);
                if (typeof onChange === 'function') {
                    onChange({ ...currentShortcut });
                }
            });
        }

        render();

        return {
            getShortcut: () => ({ ...currentShortcut }),
            setShortcut: (next) => {
                currentShortcut = next && next.key
                    ? { ...DEFAULT_SHORTCUT, ...next }
                    : { ...DEFAULT_SHORTCUT };
                stopRecording();
            }
        };
    }

    global.ShortcutPicker = {
        DEFAULT_SHORTCUT,
        formatShortcutLabel,
        initShortcutRecorder
    };
})(window);
