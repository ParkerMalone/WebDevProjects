class YTVideoPlayer extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.videoUrl = '';
    }

    static get observedAttributes() {
        return ['video-url'];
    }

    attributeChangedCallback(name, oldVal, newVal) {
        if (name === 'video-url') {
            this.videoUrl = newVal;
            this.render();
        }
    }

    connectedCallback() {
        this.render();
    }

    render() {
        const embedUrl = this.videoUrl ? this.videoUrl.replace("watch?v=", "embed/") : '';

        this.shadowRoot.innerHTML = `
            <style>
                iframe {
                    width: 100%;
                    height: 400px;
                    border: none;
                }
            </style>
            ${embedUrl ? `<iframe src="${embedUrl}" allowfullscreen></iframe>` : '<p>Select a video to play.</p>'}
        `;
    }
}

customElements.define('yt-video-player', YTVideoPlayer);
