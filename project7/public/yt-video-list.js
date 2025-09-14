class YTVideoList extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.videos = [];
    }

    connectedCallback() {
        this.fetchVideos();
    }

    async fetchVideos() {
        const res = await fetch('/videos');
        this.videos = await res.json();
        this.render();
    }

    render() {
        this.shadowRoot.innerHTML = `
            <style>
                ul {
                    list-style: none;
                    padding: 0;
                }
                li {
                    cursor: pointer;
                    padding: 5px;
                    border-bottom: 1px solid #ccc;
                }
                li:hover {
                    background-color: #f0f0f0;
                }
            </style>
            <ul>
                ${this.videos.map(video => `
                    <li data-url="${video.YoutubeURL}">
                        ${video.Title}
                    </li>
                `).join('')}
            </ul>
        `;

        this.shadowRoot.querySelectorAll('li').forEach(li => {
            li.addEventListener('click', () => {
                const url = li.getAttribute('data-url');
                this.dispatchEvent(new CustomEvent('video-selected', {
                    detail: { url },
                    bubbles: true,
                    composed: true
                }));
            });
        });
    }
}

customElements.define('yt-video-list', YTVideoList);
