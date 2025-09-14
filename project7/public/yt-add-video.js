class YTAddVideo extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
    }

    connectedCallback() {
        this.render();
    }

    render() {
        this.shadowRoot.innerHTML = `
            <style>
                form {
                    display: flex;
                    flex-direction: column;
                    gap: 0.5rem;
                    margin-top: 1rem;
                }
                input, button {
                    padding: 0.5rem;
                    font-size: 1rem;
                }
            </style>
            <form>
                <input type="text" name="title" placeholder="Video Title" required />
                <input type="url" name="url" placeholder="YouTube URL" required />
                <button type="submit">Add Video</button>
            </form>
        `;

        this.shadowRoot.querySelector('form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const form = e.target;
            const title = form.title.value.trim();
            const url = form.url.value.trim();

            const res = await fetch('/videos', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, url })
            });

            if (res.ok) {
                form.reset();
                this.dispatchEvent(new CustomEvent('video-added', {
                    bubbles: true,
                    composed: true
                }));
            }
        });
    }
}

customElements.define('yt-add-video', YTAddVideo);
