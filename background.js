chrome.runtime.onMessage.addListener(messageListener);

const { WEBHOOK_URL } = await chrome.storage.sync.get(['webhookUrl']);

function messageListener(message) {
    if (message.type != "BAG_REPORT") return;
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

    fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(content)
    });
}