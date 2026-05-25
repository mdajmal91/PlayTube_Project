import { useMemo, useState } from "react";
import { FaChartLine, FaHome, FaPlusCircle, FaUserCircle } from "react-icons/fa";
import { MdSubscriptions } from "react-icons/md";
import { SiYoutubeshorts } from "react-icons/si";

const MobileBottomNav = ({
  activeSection,
  analyticsCards = [],
  me,
  onCategory,
  onCreate,
  onNavigate,
  onProfileUpdate,
  videos = [],
}) => {
  const [activeItem, setActiveItem] = useState("");
  const [channelForm, setChannelForm] = useState({
    channelName: "",
    email: "",
    avatar: "",
  });
  const [profileStatus, setProfileStatus] = useState("");

  const channels = useMemo(() => {
    const uniqueChannels = [...new Set(videos.map((video) => video.channel))];
    return uniqueChannels.slice(0, 8);
  }, [videos]);

  const account = {
    channelName: me?.channelName || "PlayTube Creator",
    email: me?.email || "creator@playtube.com",
    avatar: me?.avatar || "https://i.pravatar.cc/100?img=12",
    subscribers: me?.subscribers || 0,
  };

  const openCreateChannel = () => {
    setChannelForm({
      channelName: account.channelName,
      email: account.email,
      avatar: account.avatar,
    });
    setProfileStatus("");
  };

  const saveChannel = async (event) => {
    event.preventDefault();
    setProfileStatus("Saving channel...");

    try {
      await onProfileUpdate?.(channelForm);
      setProfileStatus("Channel saved.");
    } catch (error) {
      setProfileStatus(error.message || "Channel could not be saved.");
    }
  };

  const openSheet = (label) => {
    setActiveItem(label);

    if (label === "Home") {
      onNavigate?.("Home");
    }

    if (label === "Shorts") {
      onNavigate?.("Shorts");
    }

    if (label === "Subscriptions") {
      onNavigate?.("Subscriptions");
    }

    if (label === "Analytics") {
      onNavigate?.("Analytics");
    }

    if (label === "Create") {
      onCreate?.();
    }
  };

  const navItems = [
    { label: "Home", icon: <FaHome className="bottom-icon" /> },
    { label: "Shorts", icon: <SiYoutubeshorts className="bottom-icon" /> },
    {
      label: "Create",
      icon: <FaPlusCircle className="create-icon" />,
      className: "create-btn",
    },
    { label: "Subscriptions", icon: <MdSubscriptions className="bottom-icon" /> },
    { label: "Analytics", icon: <FaChartLine className="bottom-icon" /> },
    { label: "You", icon: <FaUserCircle className="bottom-icon" /> },
  ];

  const renderSheetContent = () => {
    if (activeItem === "Home") {
      return (
        <div className="mobile-option-list">
          <button type="button" onClick={() => onNavigate?.("Home")}>
            Recommended
          </button>
          <button type="button" onClick={() => onCategory?.("For You")}>
            Latest uploads
          </button>
          <button type="button" onClick={() => onNavigate?.("Home")}>
            Continue watching
          </button>
        </div>
      );
    }

    if (activeItem === "Shorts") {
      return (
        <div className="mobile-option-list">
          <button type="button" onClick={() => onNavigate?.("Shorts")}>
            Trending shorts
          </button>
          <button type="button" onClick={() => onNavigate?.("Shorts")}>
            Following shorts
          </button>
          <button type="button" onClick={() => onNavigate?.("Shorts")}>
            Saved shorts
          </button>
        </div>
      );
    }

    if (activeItem === "Create") {
      return (
        <div className="mobile-option-list">
          <button type="button" onClick={onCreate}>
            Upload video
          </button>
          <button type="button" onClick={() => onCategory?.("Live")}>
            Go live
          </button>
          <button type="button" onClick={onCreate}>
            Create short
          </button>
        </div>
      );
    }

    if (activeItem === "Subscriptions") {
      return (
        <div className="mobile-channel-list">
          {channels.length > 0 ? (
            channels.map((channel, index) => (
              <button type="button" key={channel}>
                <img src={`https://i.pravatar.cc/70?img=${index + 20}`} alt="" />
                <span>
                  <strong>{channel}</strong>
                  <em>{index % 2 === 0 ? "New upload available" : "Subscribed"}</em>
                </span>
              </button>
            ))
          ) : (
            <p>No subscribed channels found.</p>
          )}
        </div>
      );
    }

    if (activeItem === "Analytics") {
      return (
        <div className="mobile-analytics-list">
          {analyticsCards.map((card) => (
            <div key={card.label}>
              <span>{card.label}</span>
              <strong>{card.value}</strong>
              <p>{card.note}</p>
            </div>
          ))}
        </div>
      );
    }

    if (activeItem === "You") {
      return (
        <>
          <div className="mobile-account-card">
            <img src={account.avatar} alt="" />
            <div>
              <strong>{account.channelName}</strong>
              <span>Login email: {account.email}</span>
              <em>{account.subscribers.toLocaleString()} subscribers</em>
            </div>
          </div>
          <form className="mobile-channel-form" onSubmit={saveChannel}>
            <div>
              <strong>Create channel</strong>
              <button type="button" onClick={openCreateChannel}>
                Use current
              </button>
            </div>
            <label>
              Channel name
              <input
                value={channelForm.channelName}
                onChange={(event) =>
                  setChannelForm((form) => ({
                    ...form,
                    channelName: event.target.value,
                  }))
                }
                placeholder="Enter channel name"
                required
              />
            </label>
            <label>
              Login email id
              <input
                type="email"
                value={channelForm.email}
                onChange={(event) =>
                  setChannelForm((form) => ({ ...form, email: event.target.value }))
                }
                placeholder="your@email.com"
                required
              />
            </label>
            <label>
              Avatar URL
              <input
                value={channelForm.avatar}
                onChange={(event) =>
                  setChannelForm((form) => ({ ...form, avatar: event.target.value }))
                }
                placeholder="Optional profile image URL"
              />
            </label>
            {profileStatus && <p>{profileStatus}</p>}
            <button type="submit">Save channel</button>
          </form>
          <div className="mobile-option-list">
            <button type="button" onClick={() => onNavigate?.("Home")}>
              Your channel
            </button>
            <button type="button" onClick={() => onNavigate?.("Home")}>
              History
            </button>
            <button type="button" onClick={() => onNavigate?.("Subscriptions")}>
              Saved videos
            </button>
          </div>
        </>
      );
    }

    return null;
  };

  return (
    <>
      {activeItem && (
        <div className="mobile-option-sheet">
          <div>
            <strong>{activeItem}</strong>
            <button type="button" onClick={() => setActiveItem("")}>
              Close
            </button>
          </div>
          {renderSheetContent()}
        </div>
      )}

      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        {navItems.map((item) => (
          <button
            type="button"
            className={`bottom-item ${item.className || ""} ${
              activeItem === item.label || activeSection === item.label ? "active" : ""
            }`}
            key={item.label}
            onClick={() => openSheet(item.label)}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </>
  );
};

export default MobileBottomNav;
