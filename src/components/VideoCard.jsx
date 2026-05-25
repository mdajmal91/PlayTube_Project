import { Link } from "react-router-dom";
import { FaCommentDots, FaEllipsisH, FaHeart, FaPlay } from "react-icons/fa";

const VideoCard = ({ video }) => {
  return (
    <Link to={`/video/${video.id}`} className="video-card">
      <div className="thumb-wrap">
        <img src={video.thumbnail} alt="" className="video-thumb" />
        <span className="play-badge">
          <FaPlay />
        </span>
        <span className="duration-badge">12:48</span>
      </div>

      <div className="video-content">
        <img
          src={`https://i.pravatar.cc/80?u=${encodeURIComponent(video.channel)}`}
          alt=""
          className="channel-logo"
        />
        <div className="video-details">
          <h3 className="video-title">{video.title}</h3>
          <p className="video-channel">{video.channel}</p>
          <p className="video-info">{video.viewsLabel || video.views} views</p>
        </div>
        <button className="card-menu" aria-label="More options">
          <FaEllipsisH />
        </button>
      </div>

      <div className="card-reactions">
        <span>
          <FaHeart /> {video.likesLabel || video.likes || 0}
        </span>
        <span>
          <FaCommentDots /> {video.comments?.length || 0}
        </span>
      </div>
    </Link>
  );
};

export default VideoCard;
