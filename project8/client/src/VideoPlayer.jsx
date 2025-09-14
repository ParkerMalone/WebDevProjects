function VideoPlayer({ video }) {
  const videoId = new URL(video.YoutubeURL).searchParams.get('v');

  return (
    <div className="video-player mt-3">
      <h3>{video.Title}</h3>
      <iframe
        width="560"
        height="315"
        src={`https://www.youtube.com/embed/${videoId}`}
        frameBorder="0"
        allowFullScreen
        title={video.Title}
      />
    </div>
  );
}

export default VideoPlayer;
