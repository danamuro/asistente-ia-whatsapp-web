'use strict';

const audio = document.getElementById('popup-audio');
const text = document.getElementById('popup-text');
const auto = document.getElementById('popup-auto');
const warning = document.getElementById('popup-key-warning');
const cardAuto = document.getElementById('card-auto');
const btnSettings = document.getElementById('popup-settings');
const linkOpenWA = document.getElementById('popup-open-wa');

function updateAutoState(isTextEnabled) {
    auto.disabled = !isTextEnabled;
    if (cardAuto) {
        cardAuto.classList.toggle('disabled', !isTextEnabled);
    }
}

chrome.storage.local.get({
    enableAudioTranscription: true,
    enableTextAI: true,
    sendHistory: 'manual',
    apiKey: '',
    groqKey: '',
    geminiKey: ''
}, (items) => {
    audio.checked = items.enableAudioTranscription !== false;
    text.checked = items.enableTextAI !== false;
    auto.checked = items.sendHistory === 'auto';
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
