const selectElement = document.getElementById('mode-select');
const inputElement = document.getElementById('webhook-url');

const { reportMode } = await chrome.storage.sync.get(['reportMode']);
selectElement.value = reportMode ?? "webhook_and_sound";

const { webhookUrl } = await chrome.storage.sync.get(['webhookUrl']);
if (webhookUrl) inputElement.value = webhookUrl;

selectElement.addEventListener('change', modeSelect);
async function modeSelect(event) {
    const selection = event.target.value;
    await chrome.storage.sync.set({ reportMode: selection });
}

inputElement.addEventListener('change', webhookChange)
async function webhookChange(event) {
    const url = event.target.value;
    await chrome.storage.sync.set({ webhookUrl: url });
}