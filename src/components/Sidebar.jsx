import { Fragment, useState } from "react";
import {
  FaChartLine,
  FaBookmark,
  FaClock,
  FaCompass,
  FaFire,
  FaGamepad,
  FaHeart,
  FaHistory,
  FaHome,
  FaMusic,
  FaNewspaper,
  FaPlayCircle,
  FaUsers,
  FaVideo,
} from "react-icons/fa";
import { MdSubscriptions } from "react-icons/md";
import { SiYoutubeshorts } from "react-icons/si";

const menuGroups = [
  {
    title: "Feed",
    items: [
      { label: "Home", icon: <FaHome />, active: true },
      { label: "Shorts", icon: <SiYoutubeshorts /> },
      { label: "Subscriptions", icon: <MdSubscriptions /> },
      { label: "Explore", icon: <FaCompass /> },
      { label: "My Videos", icon: <FaVideo /> },
      { label: "Analytics", icon: <FaChartLine /> },
    ],
  },
  {
    title: "Library",
    items: [
      { label: "History", icon: <FaHistory /> },
      { label: "Playlists", icon: <FaBookmark /> },
      { label: "Watch Later", icon: <FaClock /> },
      { label: "Liked Videos", icon: <FaHeart /> },
    ],
  },
  {
    title: "Discover",
    items: [
      { label: "Trending", icon: <FaFire /> },
      { label: "Music", icon: <FaMusic /> },
      { label: "Gaming", icon: <FaGamepad /> },
      { label: "News", icon: <FaNewspaper /> },
    ],
  },
];

const iconOptions = {
  Home: ["Recommended", "Latest uploads", "Continue watching"],
  Shorts: ["Trending shorts", "Following", "Saved shorts"],
  Subscriptions: ["All creators", "Live channels", "New videos"],
  Explore: ["Popular today", "Creators near you", "Top categories"],
  "My Videos": ["View all uploads", "Sort by views", "Sort by date"],
  Analytics: ["Views report", "Watch time", "Audience growth"],
  History: ["Today", "This week", "Clear history"],
  Playlists: ["Saved playlists", "Create playlist", "Liked collections"],
  "Watch Later": ["Recent saves", "Long videos", "Remove watched"],
  "Liked Videos": ["Most liked", "Private likes", "Recently liked"],
  Trending: ["India trending", "Global trending", "Breaking now"],
  Music: ["New releases", "Live music", "Top artists"],
  Gaming: ["Live games", "Esports", "Game reviews"],
  News: ["Top news", "Tech news", "World updates"],
};

const creators = [
  "Dhruv Rathee",
  "BeerBiceps",
  "Tech Burner",
  "Josh Talks",
];

const Sidebar = () => {
  const [activeItem, setActiveItem] = useState("Home");

  return (
    <aside className="sidebar">
      <div className="sidebar-spotlight">
        <FaPlayCircle />
        <div>
          <strong>Live Now</strong>
          <span>42 creators streaming</span>
        </div>
      </div>

      {menuGroups.map((group) => (
        <section className="side-section" key={group.title}>
          <h3>{group.title}</h3>
          {group.items.map((item) => (
            <Fragment key={item.label}>
              <button
                type="button"
                className={`side-item ${
                  activeItem === item.label ? "active" : ""
                }`}
                onClick={() => setActiveItem(item.label)}
              >
                <span className="side-icon">{item.icon}</span>
                <span>{item.label}</span>
              </button>
              {activeItem === item.label && (
                <div className="side-options">
                  {(
                    iconOptions[item.label] || ["Open", "View all", "Manage"]
                  ).map((option) => (
                    <button type="button" key={option}>
                      {option}
                    </button>
                  ))}
                </div>
              )}
            </Fragment>
          ))}
        </section>
      ))}

      <section className="side-section">
        <h3>Creators</h3>
        {creators.map((creator, index) => (
          <Fragment key={creator}>
            <button
              type="button"
              className={`side-item creator-item ${
                activeItem === creator ? "active" : ""
              }`}
              onClick={() => setActiveItem(creator)}
            >
              <img src={`https://i.pravatar.cc/60?img=${index + 1}`} alt="" />
              <span>{creator}</span>
            </button>
            {activeItem === creator && (
              <div className="side-options">
                <button type="button">Latest videos</button>
                <button type="button">Channel profile</button>
                <button type="button">Notifications</button>
              </div>
            )}
          </Fragment>
        ))}
      </section>

      <div className="sidebar-footer">
        <FaUsers />
        <span>Social mode on</span>
      </div>
    </aside>
  );
};

export default Sidebar;
