function VideoList({ videos, onVideoSelect }) {
  return (
    <ul className="list-group">
      {videos.map((video) => (
        <li
          key={video.Id}
          className="list-group-item"
          onClick={() => onVideoSelect(video)}
          style={{ cursor: 'pointer' }}
        >
          {video.Title}
        </li>
      ))}
    </ul>
  );
}

export default VideoList;
