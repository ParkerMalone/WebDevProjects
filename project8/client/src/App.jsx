import { useState, useEffect } from 'react';
import VideoList from './videolist.jsx';
import VideoPlayer from './videoplayer.jsx';
import AddVideoForm from './addvideoform.jsx';

function App() {
  const [videos, setVideos] = useState([]);
  const [selectedVideo, setSelectedVideo] = useState(null);

  useEffect(() => {
    fetchVideos();
  }, []);

  async function fetchVideos() {
    try {
      const res = await fetch('/videos');
      if (res.ok) {
        const data = await res.json();
        setVideos(data);
        if (data.length > 0) setSelectedVideo(data[0]);
      } else {
        console.error('Failed to fetch videos');
      }
    } catch (err) {
      console.error(err);
    }
  }

  function handleVideoSelect(video) {
    setSelectedVideo(video);
  }

  async function handleAddVideo(newVideo) {
    try {
      const res = await fetch('/videos', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(newVideo),
      });
      if (res.ok) {
        const addedVideo = await res.json();
        setVideos((prev) => [...prev, addedVideo]);
        setSelectedVideo(addedVideo);
      } else {
        console.error('Failed to add video');
      }
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <div className="container">
      <h1>Olympic Video Player</h1>
      <AddVideoForm onAddVideo={handleAddVideo} />
      <VideoList videos={videos} onVideoSelect={handleVideoSelect} />
      {selectedVideo && <VideoPlayer video={selectedVideo} />}
    </div>
  );
}

export default App;
