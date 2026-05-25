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

const Navbar = ({ activeSection = "Home", onCreate, onNavigate, onSearch }) => {
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [isListening, setIsListening] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState("");
  const [audioUrl, setAudioUrl] = useState("");
  const [permissionBlocked, setPermissionBlocked] = useState(false);
  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);

  const stopVoiceRecording = () => {
    recorderRef.current?.stop();
  };

  const startVoiceRecording = async () => {
    if (isListening) {
      stopVoiceRecording();
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setVoiceMessage("Voice recording is not supported in this browser.");
      return;
    }

    if (!window.isSecureContext) {
      setPermissionBlocked(true);
      setVoiceMessage("Open this app on localhost or HTTPS to use microphone.");
      return;
    }

    try {
      setPermissionBlocked(false);

      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
        setAudioUrl("");
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);

      chunksRef.current = [];
      streamRef.current = stream;
      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        const nextAudioUrl = URL.createObjectURL(audioBlob);

        setAudioUrl(nextAudioUrl);
        setVoiceMessage("Recording saved. You can play it now.");
        setIsListening(false);
        streamRef.current?.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        recorderRef.current = null;
      };

      recorder.start();
      setIsListening(true);
      setVoiceMessage("Recording... click mic again to stop.");
    } catch (error) {
      const blocked =
        error?.name === "NotAllowedError" ||
        error?.name === "SecurityError" ||
        error?.name === "PermissionDeniedError";

      setPermissionBlocked(blocked);
      setVoiceMessage(
        blocked
          ? "Microphone permission is blocked. Allow mic access in browser settings, then try again."
          : "Microphone could not start. Check your mic and try again."
      );
      setIsListening(false);
    }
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
            onClick={startVoiceRecording}
            aria-label={isListening ? "Stop recording" : "Start voice recording"}
            type="button"
          >
            <FaMicrophone />
          </button>
          {(voiceMessage || audioUrl) && (
            <div className="voice-message">
              {voiceMessage && <span>{voiceMessage}</span>}
              {permissionBlocked && (
                <button type="button" onClick={startVoiceRecording}>
                  Try again
                </button>
              )}
              {audioUrl && <audio controls src={audioUrl} />}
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
        <img src="https://i.pravatar.cc/80?img=12" alt="profile" className="profile-img" />
      </div>
    </header>
  );
};

export default Navbar;
