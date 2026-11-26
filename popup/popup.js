'use strict';

const audio = document.getElementById('popup-audio');
const text = document.getElementById('popup-text');
const auto = document.getElementById('popup-auto');
const firstName = document.getElementById('popup-first-name');
const firstNameDesc = document.getElementById('popup-first-name-desc');
const warning = document.getElementById('popup-key-warning');
const cardAuto = document.getElementById('card-auto');
const btnSettings = document.getElementById('popup-settings');
const linkOpenWA = document.getElementById('popup-open-wa');

const DEFAULT_SHORTCUT = {
    altKey: true,
    ctrlKey: false,
    shiftKey: false,
    metaKey: false,
    key: 'n',
    code: 'KeyN'
};

function formatShortcutLabel(shortcut) {
    const s = shortcut && shortcut.key ? shortcut : DEFAULT_SHORTCUT;
    const parts = [];
    if (s.ctrlKey) parts.push('Ctrl');
    if (s.altKey) parts.push('Alt');
    if (s.shiftKey) parts.push('Shift');
    if (s.metaKey) parts.push('Cmd');
    const mainKey = s.code && s.code.startsWith('Key')
        ? s.code.slice(3).toUpperCase()
        : (s.key || 'N').toUpperCase();
    parts.push(mainKey);
    return parts.join(' + ');
}

function updateAutoState(isTextEnabled) {
    auto.disabled = !isTextEnabled;
    if (cardAuto) {
        cardAuto.classList.toggle('disabled', !isTextEnabled);
    }
}

chrome.storage.local.get({
    enableAudioTranscription: true,
    enableTextAI: true,
    enableInsertFirstName: true,
    insertFirstNameShortcut: DEFAULT_SHORTCUT,
    sendHistory: 'manual',
    apiKey: '',
    groqKey: '',
    geminiKey: ''
}, (items) => {
    audio.checked = items.enableAudioTranscription !== false;
    text.checked = items.enableTextAI !== false;
    auto.checked = items.sendHistory === 'auto';
    if (firstName) {
        firstName.checked = items.enableInsertFirstName !== false;
    }
    if (firstNameDesc) {
        firstNameDesc.textContent = `Inserta el nombre del chat (${formatShortcutLabel(items.insertFirstNameShortcut)})`;
    }
    updateAutoState(text.checked);
    warning.style.display = (items.apiKey || items.groqKey || items.geminiKey) ? 'none' : 'flex';
});

audio.addEventListener('change', () => {
    chrome.storage.local.set({ enableAudioTranscription: audio.checked });
});

text.addEventListener('change', () => {
    updateAutoState(text.checked);
    chrome.storage.local.set({ enableTextAI: text.checked });
});

auto.addEventListener('change', () => {
    if (!text.checked) return;
    chrome.storage.local.set({ sendHistory: auto.checked ? 'auto' : 'manual' });
});

if (firstName) {
    firstName.addEventListener('change', () => {
        chrome.storage.local.set({ enableInsertFirstName: firstName.checked });
    });
}

function openOptionsPage() {
    chrome.runtime.openOptionsPage();
    window.close();
}

if (btnSettings) {
    btnSettings.addEventListener('click', openOptionsPage);
}

if (warning) {
    warning.addEventListener('click', openOptionsPage);
}

if (linkOpenWA) {
    linkOpenWA.addEventListener('click', (e) => {
        e.preventDefault();
        const waUrl = 'https://web.whatsapp.com';
        if (typeof chrome !== 'undefined' && chrome.tabs && chrome.tabs.create) {
            chrome.tabs.create({ url: waUrl });
        } else {
            window.open(waUrl, '_blank');
        }
        window.close();
    });
}
