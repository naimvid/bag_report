class BagListener {
    static SETTINGS = {
        observerConfig: { childList: true, subtree: true },
        reportModes: {
            webhook: ['webhook_and_sound', 'webhook'],
            sound: ['webhook_and_sound', 'sound']
        },
        reportCooldown: 5000,
        logStyle: 'color: orange;',
        keywordList: [ 'bag', 'rainbow', 'present', 'gift' ],
        notificationSoundSrc: 'https://canary.discord.com/assets/3ed22d14f3c30bc4.mp3'
    }

    #log(message) {
        console.log(`%c[${this.constructor.name}]%c ${message}`, this.constructor.SETTINGS.logStyle, '');
    }

    #error(message) {
        console.error(`%c[${this.constructor.name}]%c ${message}`, this.constructor.SETTINGS.logStyle, '');
    }

    constructor() {
        this.WEBHOOK_URL = prompt('Enter Discord Webhook URL');
        this.messageObserver = new MutationObserver(this.#mutationCallback.bind(this));
        this.messageObserver.observe(document.documentElement, this.constructor.SETTINGS.observerConfig);

        this.lastReport = 0;
        this.notificationSound = new Audio(this.constructor.SETTINGS.notificationSoundSrc);

        chrome.storage.sync.get(['reportMode']).then(this.#loadReportMode.bind(this));
    }

    #loadReportMode(result) {
        this.reportMode = result.reportMode;
    }

    #messageCallback(element) {
        if (!(element instanceof Element)) return;
        for (const span of element.querySelectorAll('span')) {
            if (!span.parentElement.id.includes('message-content')) continue;
            if (span.parentElement.className.includes('repliedTextContent')) continue;
            const content = span.textContent;
            const keywordDetected = this.constructor.SETTINGS.keywordList.find(keyword => content.toLowerCase().includes(keyword));
            if (!keywordDetected) continue;
            
            const currentTime = Date.now();
            if (currentTime - this.lastReport < this.constructor.SETTINGS.reportCooldown) continue;
            this.lastReport = currentTime;

            if (this.constructor.SETTINGS.reportModes.sound.includes(this.reportMode)) {
                try {
                    this.notificationSound.play();
                } catch {}
            }

            if (this.constructor.SETTINGS.reportModes.webhook.includes(this.reportMode)) {
                const messageId = span.closest('[id^="chat-messages-"]')?.id.split('-').pop();

                chrome.runtime.sendMessage({
                    type: "BAG_REPORT",
                    webhookUrl: this.WEBHOOK_URL,
                    title: keywordDetected.charAt(0).toUpperCase() + keywordDetected.slice(1),
                    content: content,
                    url: `${window.location.origin}${window.location.pathname}/${messageId}`
                });
            }
        }
    }

    #mutationCallback(mutationList) {
        mutationList.flatMap(mutation => Array.from(mutation.addedNodes)).forEach(this.#messageCallback.bind(this));
    }

    disconnect() {
        this.messageObserver.disconnect();
    }
}

if (window.BagListener) window.BagListener.disconnect();
window.BagListener = new BagListener();