chrome.runtime.onMessage.addListener(messageListener);

const webhookUrlPromise = chrome.storage.sync.get(['webhookUrl']);
webhookUrlPromise.then(loadWebhookUrl);

let webhookUrl;

function loadWebhookUrl(url) {
    webhookUrl = url.webhookUrl;
}

function messageListener(message) {
    if (message.type != "BAG_REPORT" || !webhookUrl) return;
    const content = {
        "content": "",
        "embeds": [
            {
            "title": `${message.title}`,
            "description": `${message.content}`,
            "url": `${message.url}`,
            "color": 5793266
            }
        ],
    }

    fetch(webhookUrl, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(content)
    });
}