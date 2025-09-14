import { useState } from 'react';

function AddVideoForm({ onAddVideo }) {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (title && url) {
      onAddVideo({ title, url });
      setTitle('');
      setUrl('');
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mb-3">
      <div className="mb-2">
        <input
          type="text"
          placeholder="Video Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="form-control"
          required
        />
      </div>
      <div className="mb-2">
        <input
          type="url"
          placeholder="YouTube URL"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="form-control"
          required
        />
      </div>
      <button type="submit" className="btn btn-primary">
        Add Video
      </button>
    </form>
  );
}

export default AddVideoForm;
