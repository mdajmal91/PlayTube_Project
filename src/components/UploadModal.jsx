import { useState } from "react";
import { FaTimes, FaUpload, FaVideo } from "react-icons/fa";

const UploadModal = ({ onClose, onUploaded, user }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!title.trim()) {
      setStatus("Please enter a title.");
      return;
    }

    if (!file) {
      setStatus("Please choose a video file.");
      return;
    }

    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);
    formData.append("video", file);
    formData.append("uploaderEmail", user?.email || "");
    formData.append("uploaderName", user?.channelName || "");

    setIsUploading(true);
    setStatus("Uploading...");

    try {
      await onUploaded(formData);
      setStatus("Video uploaded successfully! 🎉");
      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (error) {
      setStatus(`Upload failed: ${error.message}`);
      setIsUploading(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <form className="upload-modal" onSubmit={handleSubmit}>
        <div className="modal-head">
          <div>
            <FaVideo />
            <strong>Upload Video</strong>
          </div>
          <button type="button" onClick={onClose} aria-label="Close upload">
            <FaTimes />
          </button>
        </div>

        <label>
          Title <span style={{ color: "red" }}>*</span>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Enter video title"
            required
            disabled={isUploading}
          />
        </label>

        <label>
          Description
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Tell viewers about this video"
            disabled={isUploading}
          />
        </label>

        <label className="file-picker">
          <FaUpload />
          <span>{file ? file.name : "Choose video file"}</span>
          <input
            type="file"
            accept="video/*"
            onChange={(event) => setFile(event.target.files?.[0] || null)}
            disabled={isUploading}
          />
        </label>

        {status && <p className="upload-status">{status}</p>}

        <button className="submit-upload" type="submit" disabled={isUploading}>
          {isUploading ? "Uploading..." : "Publish"}
        </button>
      </form>
    </div>
  );
};

export default UploadModal;
