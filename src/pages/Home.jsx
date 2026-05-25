import { useEffect, useMemo, useState } from "react";

import Navbar from "../components/Navbar";
import MobileBottomNav from "../components/MobileBottomNav";
import Sidebar from "../components/Sidebar";
import UploadModal from "../components/UploadModal";
import VideoCard from "../components/VideoCard";
import { getMe, getVideos, updateMe, uploadVideo } from "../lib/api";

const categories = [
  "For You",
  "Live",
  "Motivation",
  "Podcasts",
  "News",
  "Tech",
  "Gaming",
  "Music",
  "Learning",
  "Finance",
];

const storyCreators = ["Dhruv", "Ranveer", "Sandeep", "Ankur", "Josh", "Niyu"];

const sectionCopy = {
  Home: {
    kicker: "Home Feed",
    title: "Watch what everyone is talking about.",
    label: "Fresh videos",
  },
  Shorts: {
    kicker: "Shorts",
    title: "Fast videos, quick stories, fresh creators.",
    label: "Short picks",
  },
  Subscriptions: {
    kicker: "Subscriptions",
    title: "Latest uploads from creators you follow.",
    label: "Creators",
  },
  Explore: {
    kicker: "Explore",
    title: "Discover new topics, channels, and creators.",
    label: "Topics",
  },
  Trending: {
    kicker: "Trending",
    title: "Videos rising fast across the platform.",
    label: "Hot now",
  },
  Analytics: {
    kicker: "Analytics",
    title: "Track your channel growth and audience activity.",
    label: "Growth",
  },
  "My Videos": {
    kicker: "My Uploads",
    title: "Manage and track your uploaded videos.",
    label: "My videos",
  },
};

const Home = ({ user, onLogout }) => {
  const [activeSection, setActiveSection] = useState("Home");
  const [activeCategory, setActiveCategory] = useState("For You");
  const [searchQuery, setSearchQuery] = useState("");
  const [videos, setVideos] = useState([]);
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [uploadOpen, setUploadOpen] = useState(false);

  const hero = sectionCopy[activeSection] || sectionCopy.Home;

  const analyticsCards = useMemo(() => {
    const totalViews = videos.reduce((sum, video) => sum + Number(video.views || 0), 0);
    const totalLikes = videos.reduce((sum, video) => sum + Number(video.likes || 0), 0);
    const comments = videos.reduce(
      (sum, video) => sum + Number(video.comments?.length || 0),
      0
    );

    return [
      { label: "Total views", value: totalViews.toLocaleString(), note: "From all videos" },
      { label: "Total likes", value: totalLikes.toLocaleString(), note: "Audience love" },
      { label: "Subscribers", value: me?.subscribers?.toLocaleString() || "0", note: "Channel base" },
      { label: "Comments", value: comments.toLocaleString(), note: "Community activity" },
    ];
  }, [me, videos]);

  const loadVideos = async () => {
    setLoading(true);
    setError("");

    try {
      const [profile, nextVideos] = await Promise.all([
        getMe(),
        getVideos({
          category: activeCategory,
          section: activeSection,
          q: searchQuery,
        }),
      ]);

      setMe(profile);

      // Filter videos if viewing "My Videos"
      let filteredVideos = nextVideos;
      if (activeSection === "My Videos") {
        filteredVideos = nextVideos.filter(
          (video) =>
            video.uploaderEmail === user?.email ||
            video.channel === user?.channelName
        );
      }

      setVideos(filteredVideos);
    } catch (loadError) {
      setError(`${loadError.message}. Start backend with npm run server.`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadVideos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSection, activeCategory, searchQuery]);

  const handleUpload = async (formData) => {
    await uploadVideo(formData);
    await loadVideos();
  };

  const handleProfileUpdate = async (profile) => {
    const updatedProfile = await updateMe(profile);
    setMe(updatedProfile);
  };

  const handleNavigate = (section) => {
    setActiveSection(section);
    setActiveCategory("For You");
  };

  return (
    <div className="app">
      <Navbar
        activeSection={activeSection}
        onCreate={() => setUploadOpen(true)}
        onProfileUpdate={handleProfileUpdate}
        onNavigate={handleNavigate}
        onSearch={setSearchQuery}
        user={user}
        onLogout={onLogout}
      />

      <main className="home-page">
        <Sidebar />

        <section className="main-content">
          <div className="feed-hero">
            <div>
              <span className="hero-kicker">{hero.kicker}</span>
              <h1>{hero.title}</h1>
            </div>
            <div className="hero-stats">
              <strong>{activeSection === "Analytics" ? "Live" : videos.length}</strong>
              <span>{hero.label}</span>
            </div>
          </div>

          <div className="stories-row" aria-label="Creators">
            {storyCreators.map((creator, index) => (
              <div className="story-avatar" key={creator}>
                <img src={`https://i.pravatar.cc/90?img=${index + 10}`} alt="" />
                <span>{creator}</span>
              </div>
            ))}
          </div>

          <div className="categories">
            {categories.map((category) => (
              <button
                className={`category-btn ${
                  activeCategory === category ? "active" : ""
                }`}
                key={category}
                onClick={() => setActiveCategory(category)}
                type="button"
              >
                {category}
              </button>
            ))}
          </div>

          {error && <div className="empty-search">{error}</div>}
          {loading && <div className="empty-search">Loading videos...</div>}

          {!loading && !error && activeSection === "Analytics" ? (
            <div className="analytics-grid">
              {analyticsCards.map((card) => (
                <div className="analytics-card" key={card.label}>
                  <span>{card.label}</span>
                  <strong>{card.value}</strong>
                  <p>{card.note}</p>
                </div>
              ))}
            </div>
          ) : null}

          {!loading && !error && activeSection !== "Analytics" ? (
            <div
              className={`video-container ${
                activeSection === "Shorts" ? "shorts-container" : ""
              }`}
            >
              {videos.map((video) => (
                <VideoCard key={video.id} video={video} />
              ))}
            </div>
          ) : null}

          {!loading && !error && activeSection !== "Analytics" && videos.length === 0 && (
            <div className="empty-search">
              <h2>No videos found</h2>
              <p>Try another search, upload a video, or open a different section.</p>
            </div>
          )}
        </section>
      </main>

      {uploadOpen && (
        <UploadModal
          onClose={() => setUploadOpen(false)}
          onUploaded={handleUpload}
          user={user}
        />
      )}

      <MobileBottomNav
        activeSection={activeSection}
        analyticsCards={analyticsCards}
        me={me}
        onCategory={setActiveCategory}
        onCreate={() => setUploadOpen(true)}
        onNavigate={handleNavigate}
        videos={videos}
      />
    </div>
  );
};

export default Home;
