import { useState } from "react";
import { FaVideo } from "react-icons/fa";

const LoginModal = ({ onLogin }) => {
  const [email, setEmail] = useState("");
  const [channelName, setChannelName] = useState("");
  const [status, setStatus] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      setStatus("Please enter your email.");
      return;
    }

    if (!channelName.trim()) {
      setStatus("Please enter your channel name.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setStatus("Please enter a valid email address.");
      return;
    }

    setIsLoading(true);
    setStatus("Logging in...");

    try {
      const userData = {
        email: email.trim(),
        channelName: channelName.trim(),
        id: "u" + Date.now(),
        subscribers: 0,
        avatar: `https://i.pravatar.cc/100?u=${email}`,
      };

      localStorage.setItem("playtube_user", JSON.stringify(userData));
      localStorage.setItem("playtube_email", email);

      setStatus("Login successful! 🎉");
      setTimeout(() => {
        onLogin(userData);
      }, 500);
    } catch (error) {
      setStatus(`Login failed: ${error.message}`);
      setIsLoading(false);
    }
  };

  return (
    <div className="login-overlay">
      <div className="login-container">
        <div className="login-header">
          <div className="login-logo">
            <FaVideo />
            <span>PlayTube</span>
          </div>
          <h2>Welcome to PlayTube</h2>
          <p>Sign in with your email to get started</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="channelName">Channel Name</label>
            <input
              id="channelName"
              type="text"
              placeholder="My Awesome Channel"
              value={channelName}
              onChange={(e) => setChannelName(e.target.value)}
              disabled={isLoading}
              required
            />
          </div>

          {status && (
            <div className={`form-status ${isLoading || status.includes("success") ? "success" : "error"}`}>
              {status}
            </div>
          )}

          <button
            type="submit"
            className="login-btn"
            disabled={isLoading}
          >
            {isLoading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="login-footer">
          <p>Demo account: Use any email • Choose your channel name</p>
        </div>
      </div>
    </div>
  );
};

export default LoginModal;
