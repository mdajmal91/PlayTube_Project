import { useNavigate } from "react-router-dom";
import { FaEye, FaThumbsUp, FaComment, FaCalendar } from "react-icons/fa";

const MyVideoCard = ({ video }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/video/${video.id}`);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="my-video-card" onClick={handleClick}>
      <div className="my-video-thumb">
        <img src={video.thumbnail} alt={video.title} />
        <div className="my-video-overlay">
          <span className="play-count">▶ Watch</span>
        </div>
      </div>

      <div className="my-video-info">
        <h3>{video.title}</h3>

        <div className="my-video-stats">
          <div className="stat-item">
            <FaEye />
            <span>{video.viewsLabel || video.views} views</span>
          </div>
          <div className="stat-item">
            <FaThumbsUp />
            <span>{video.likesLabel || video.likes} likes</span>
          </div>
          <div className="stat-item">
            <FaComment />
            <span>{video.comments?.length || 0} comments</span>
          </div>
        </div>

        <div className="my-video-footer">
          <div className="upload-date">
            <FaCalendar />
            <small>{formatDate(video.createdAt)}</small>
          </div>
          <div className="video-category">
            <small>{video.category}</small>
          </div>
        </div>

        <p className="my-video-description">{video.description}</p>
      </div>
    </div>
  );
};

export default MyVideoCard;
