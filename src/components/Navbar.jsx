import { useRef, useState } from "react";
import {
  FaChartLine,
  FaBell,
  FaBolt,
  FaCompass,
  FaFire,
  FaHome,
  FaMicrophone,
  FaPlus,
  FaSearch,
  FaVideo,
} from "react-icons/fa";
import { MdSubscriptions } from "react-icons/md";
import { MdMenu } from "react-icons/md";
import { SiYoutubeshorts } from "react-icons/si";

const menuItems = [
  { label: "Home", icon: <FaHome /> },
  { label: "Shorts", icon: <SiYoutubeshorts /> },
  { label: "Subscriptions", icon: <MdSubscriptions /> },
  { label: "Explore", icon: <FaCompass /> },
  { label: "Trending", icon: <FaFire /> },
  { label: "Analytics", icon: <FaChartLine /> },
];

const initialNotifications = [
  {
    id: 1,
    title: "New video from Dhruv Rathee",
    text: "Dark Side of Social Media is trending now.",
    time: "2 min ago",
  },
  {
    id: 2,
    title: "Your short is getting views",
    text: "Audience retention is up by 18%.",
    time: "18 min ago",
  },
  {
    id: 3,
    title: "Live stream started",
    text: "Tech Burner is live with a new gadget review.",
    time: "1 hr ago",
  },
];

const Navbar = ({ activeSection = "Home", onCreate, onNavigate, onSearch, user, onLogout }) => {
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [isListening, setIsListening] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState("");
  const recognitionRef = useRef(null);
  const avatarInputRef = useRef(null);

  const startSpeechRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      setVoiceMessage("Speech recognition is not supported in this browser.");
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      setVoiceMessage("");
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;

    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.language = "en-US";

    recognition.onstart = () => {
      setIsListening(true);
      setVoiceMessage("Listening... speak now");
    };

    recognition.onresult = (event) => {
      let interimTranscript = "";
      let finalTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;

        if (event.results[i].isFinal) {
          finalTranscript += transcript + " ";
        } else {
          interimTranscript += transcript;
        }
      }

      if (finalTranscript) {
        const result = finalTranscript.trim();
        setSearch(result);
        onSearch?.(result);
        setVoiceMessage("Search result: " + result);
      } else if (interimTranscript) {
        setVoiceMessage("Listening... " + interimTranscript);
      }
    };

    recognition.onerror = (event) => {
      setIsListening(false);
      const errorMessages = {
        "no-speech": "No speech detected. Please try again.",
        "network": "Network error. Check your connection.",
        "not-allowed": "Microphone permission denied.",
      };
      setVoiceMessage(errorMessages[event.error] || `Error: ${event.error}`);
    };

    recognition.onend = () => {
      setIsListening(false);
      if (voiceMessage === "Listening... speak now") {
        setVoiceMessage("");
      }
    };

    recognition.start();
  };

  const handleAvatarChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const avatarData = e.target?.result;
      
      // Update localStorage with new avatar
      const savedUser = JSON.parse(localStorage.getItem("playtube_user"));
      const updatedUser = { ...savedUser, avatar: avatarData };
      localStorage.setItem("playtube_user", JSON.stringify(updatedUser));
      
      // Update would need to be passed via callback or context
      window.location.reload();
    };
    reader.readAsDataURL(file);
  };

  const handleSearch = () => {
    onSearch?.(search.trim());
  };

  const handleNavigate = (section) => {
    onNavigate?.(section);
    setMenuOpen(false);
  };

  return (
    <header className="navbar">
      <div className="nav-left">
        <button
          className={`icon-btn menu-icon ${menuOpen ? "active" : ""}`}
          aria-expanded={menuOpen}
          aria-label="Open menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <MdMenu />
        </button>

        {menuOpen && (
          <div className="hamburger-menu">
            <div className="hamburger-menu-head">
              <strong>Menu</strong>
              <button type="button" onClick={() => setMenuOpen(false)}>
                Close
              </button>
            </div>

            <div className="hamburger-grid">
              {menuItems.map((item) => (
                <button
                  type="button"
                  className={activeSection === item.label ? "active" : ""}
                  key={item.label}
                  onClick={() => handleNavigate(item.label)}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </div>

            <div className="hamburger-panel">
              <strong>{activeSection}</strong>
              <span>
                Click any menu item to open that section inside PlayTube.
              </span>
            </div>
          </div>
        )}

        <div className="logo" aria-label="PlayTube home">
          <span className="logo-mark">
            <FaVideo />
          </span>
          <span>PlayTube</span>
        </div>
      </div>

      <div className="search-wrapper">
        <div className="search-box">
          <FaSearch className="search-inline-icon" />
          <input
            type="text"
            placeholder="Search reels, creators, videos"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              onSearch?.(e.target.value.trim());
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleSearch();
              }
            }}
          />
          <button className="search-btn" onClick={handleSearch} aria-label="Search">
            <FaSearch />
          </button>
        </div>

        <div className="voice-wrap">
          <button
            className={`mic-btn ${isListening ? "listening" : ""}`}
            onClick={startSpeechRecognition}
            aria-label={isListening ? "Stop listening" : "Start voice search"}
            type="button"
            title={isListening ? "Listening..." : "Click to search by voice"}
          >
            <FaMicrophone />
          </button>
          {voiceMessage && (
            <div className="voice-message">
              <span>{voiceMessage}</span>
            </div>
          )}
        </div>
      </div>

      <div className="nav-right">
        <button className="upload-btn" type="button" onClick={onCreate}>
          <FaPlus />
          <span>Create</span>
        </button>
        <button
          className={`icon-btn nav-icon ${
            activeSection === "Trending" ? "active" : ""
          }`}
          aria-label="Trending"
          onClick={() => handleNavigate("Trending")}
          type="button"
        >
          <FaBolt />
        </button>
        <div className="notification-wrap">
          <button
            className={`icon-btn nav-icon ${
              notifications.length > 0 ? "notification-dot" : ""
            } ${notificationsOpen ? "active" : ""}`}
            aria-expanded={notificationsOpen}
            aria-label="Notifications"
            onClick={() => setNotificationsOpen((open) => !open)}
          >
            <FaBell />
          </button>

          {notificationsOpen && (
            <div className="notification-menu">
              <div className="notification-head">
                <div>
                  <strong>Notifications</strong>
                  <span>{notifications.length} unread updates</span>
                </div>
                <button type="button" onClick={() => setNotifications([])}>
                  Mark all read
                </button>
              </div>

              {notifications.length > 0 ? (
                <div className="notification-list">
                  {notifications.map((notification) => (
                    <button
                      type="button"
                      className="notification-item"
                      key={notification.id}
                      onClick={() =>
                        setNotifications((items) =>
                          items.filter((item) => item.id !== notification.id)
                        )
                      }
                    >
                      <span className="notification-avatar">
                        <FaBell />
                      </span>
                      <span>
                        <strong>{notification.title}</strong>
                        <em>{notification.text}</em>
                        <small>{notification.time}</small>
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="notification-empty">
                  <strong>All caught up</strong>
                  <span>No new notifications right now.</span>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="profile-wrap">
          <button
            className={`profile-btn ${profileOpen ? "active" : ""}`}
            onClick={() => setProfileOpen((open) => !open)}
            type="button"
            aria-expanded={profileOpen}
            title="Profile menu"
          >
            <img
              src={user?.avatar || "https://i.pravatar.cc/80?img=12"}
              alt="profile"
              className="profile-img"
            />
          </button>

          {profileOpen && (
            <div className="profile-menu">
              <div className="profile-info">
                <label className="profile-avatar-label">
                  <img
                    src={user?.avatar || "https://i.pravatar.cc/100?img=12"}
                    alt="profile"
                    className="profile-avatar"
                  />
                  <span className="avatar-edit-badge">📷</span>
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    style={{ display: "none" }}
                  />
                </label>
                <div>
                  <strong>{user?.channelName || "My Channel"}</strong>
                  <small>{user?.email}</small>
                </div>
              </div>

              <div className="profile-divider" />

              <button
                type="button"
                className="profile-menu-item"
                onClick={() => {
                  avatarInputRef.current?.click();
                }}
              >
                📸 Change Profile Picture
              </button>

              <div className="profile-divider" />

              <button
                type="button"
                className="profile-logout"
                onClick={() => {
                  setProfileOpen(false);
                  onLogout?.();
                }}
              >
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
