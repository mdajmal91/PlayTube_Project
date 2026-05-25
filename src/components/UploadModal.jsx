import { useState } from "react";
import { FaTimes, FaUpload, FaVideo } from "react-icons/fa";

const UploadModal = ({ onClose, onUploaded }) => {
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "Uploaded",
    type: "video",
    thumbnail: "",
  });
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState("");

  const updateForm = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!file) {
      setStatus("Please choose a video file.");
      return;
    }

    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => formData.append(key, value));
    formData.append("video", file);

    setStatus("Uploading...");

    try {
      await onUploaded(formData);
      setStatus("Upload complete.");
      onClose();
    } catch (error) {
      setStatus(error.message);
    }
  };

  return (
    <div className="modal-backdrop">
      <form className="upload-modal" onSubmit={handleSubmit}>
        <div className="modal-head">
          <div>
            <FaVideo />
            <strong>Upload Video / Short</strong>
          </div>
          <button type="button" onClick={onClose} aria-label="Close upload">
            <FaTimes />
          </button>
        </div>

        <label>
          Title
          <input
            value={form.title}
            onChange={(event) => updateForm("title", event.target.value)}
            placeholder="Enter video title"
            required
          />
        </label>

        <label>
          Description
          <textarea
            value={form.description}
            onChange={(event) => updateForm("description", event.target.value)}
            placeholder="Tell viewers about this video"
          />
        </label>

        <div className="upload-row">
          <label>
            Type
            <select
              value={form.type}
              onChange={(event) => updateForm("type", event.target.value)}
            >
              <option value="video">Video</option>
              <option value="short">Short</option>
            </select>
          </label>

          <label>
            Category
            <select
              value={form.category}
              onChange={(event) => updateForm("category", event.target.value)}
            >
              <option>Uploaded</option>
              <option>Trending</option>
              <option>Learning</option>
              <option>Gaming</option>
              <option>Music</option>
              <option>Podcasts</option>
            </select>
          </label>
        </div>

        <label>
          Thumbnail URL
          <input
            value={form.thumbnail}
            onChange={(event) => updateForm("thumbnail", event.target.value)}
            placeholder="Optional image URL"
          />
        </label>

        <label className="file-picker">
          <FaUpload />
          <span>{file ? file.name : "Choose video file"}</span>
          <input
            type="file"
            accept="video/*"
            onChange={(event) => setFile(event.target.files?.[0] || null)}
          />
        </label>

        {status && <p className="upload-status">{status}</p>}

        <button className="submit-upload" type="submit">
          Publish
        </button>
      </form>
    </div>
  );
};

export default UploadModal;
