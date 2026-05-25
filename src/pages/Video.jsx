import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FaArrowLeft, FaBell, FaHeart, FaPaperPlane, FaShare, FaThumbsUp } from "react-icons/fa";

import {
  addComment,
  assetUrl,
  getVideo,
  getVideos,
  likeVideo,
  toggleSubscription,
} from "../lib/api";

const Video = ({ user, onLogout }) => {
  const { id } = useParams();
  const [video, setVideo] = useState(null);
  const [related, setRelated] = useState([]);
  const [comment, setComment] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [status, setStatus] = useState("Loading video...");

  const loadVideo = async () => {
    setStatus("Loading video...");

    try {
      const [currentVideo, allVideos] = await Promise.all([
        getVideo(id),
        getVideos({ section: "Home" }),
      ]);

      setVideo(currentVideo);
      setRelated(allVideos.filter((item) => item.id !== currentVideo.id).slice(0, 5));
      setStatus("");
    } catch (error) {
      setStatus(`${error.message}. Start backend with npm run server.`);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadVideo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleLike = async () => {
    const nextVideo = await likeVideo(video.id);
    setVideo(nextVideo);
  };

  const handleComment = async (event) => {
    event.preventDefault();

    if (!comment.trim()) return;

    const nextVideo = await addComment(video.id, comment.trim());
    setVideo(nextVideo);
    setComment("");
  };

  const handleSubscribe = async () => {
    const result = await toggleSubscription(video.channel);
    setSubscribed(result.subscribed);
  };

  if (status) {
    return (
      <div className="no-video">
        <h2>{status}</h2>
        <Link to="/">Back to Home</Link>
      </div>
    );
  }

  if (!video) {
    return null;
  }

  return (
    <main className="video-page">
      <Link to="/" className="back-link">
        <FaArrowLeft />
        <span>Back</span>
      </Link>

      <section className="video-watch-layout">
        <div className="watch-main">
          <video controls autoPlay className="video-player" src={assetUrl(video.videoUrl)}>
            Your browser does not support video.
          </video>

          <div className="video-meta-panel">
            <div>
              <h1 className="video-page-title">{video.title}</h1>
              <p className="video-page-channel">{video.channel}</p>
              <p className="video-info">
                {video.viewsLabel || video.views} views - {video.category}
              </p>
            </div>

            <div className="watch-actions">
              <button type="button" onClick={handleLike}>
                <FaThumbsUp />
                {video.likesLabel || video.likes}
              </button>
              <button type="button">
                <FaHeart />
                Save
              </button>
              <button type="button">
                <FaShare />
                Share
              </button>
            </div>
          </div>

          <div className="description-panel">
            <strong>Description</strong>
            <p>{video.description || "No description added."}</p>
          </div>

          <form className="comment-box" onSubmit={handleComment}>
            <input
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              placeholder="Add a public comment"
            />
            <button type="submit">
              <FaPaperPlane />
            </button>
          </form>

          <div className="comments-list">
            {(video.comments || []).map((item) => (
              <div className="comment-item" key={item.id}>
                <img src={`https://i.pravatar.cc/60?u=${item.author}`} alt="" />
                <div>
                  <strong>{item.author}</strong>
                  <p>{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <aside className="watch-sidebar">
          <div className="creator-card">
            <img src="https://i.pravatar.cc/100?img=16" alt="" />
            <div>
              <strong>{video.channel}</strong>
              <span>Tap bell for updates</span>
            </div>
            <button type="button" onClick={handleSubscribe}>
              <FaBell />
            </button>
          </div>

          {subscribed && <div className="subscribed-pill">Subscribed to {video.channel}</div>}

          {related.map((item) => (
            <Link className="mini-video" to={`/video/${item.id}`} key={item.id}>
              <img src={item.thumbnail} alt="" />
              <div>
                <strong>{item.title}</strong>
                <span>{item.channel}</span>
              </div>
            </Link>
          ))}
        </aside>
      </section>
    </main>
  );
};

export default Video;
