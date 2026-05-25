/* global Buffer, process */
import { createServer } from "node:http";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { createReadStream } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, "database.json");
const uploadsDir = path.join(__dirname, "uploads");
const port = Number(process.env.PORT || 4000);

const seedVideos = [
  {
    title: "Dark Side of Social Media",
    channel: "Dhruv Rathee",
    description: "A documentary style explainer about social media habits.",
    category: "Trending",
    type: "video",
    thumbnail: "https://img.youtube.com/vi/x6r6Y3YJxjQ/maxresdefault.jpg",
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
    views: 2400000,
    likes: 124000,
  },
  {
    title: "Reality of Indian Education",
    channel: "Dhruv Rathee",
    description: "Deep dive into education and learning systems.",
    category: "Learning",
    type: "video",
    thumbnail: "https://img.youtube.com/vi/0e3GPea1Tyg/maxresdefault.jpg",
    videoUrl: "https://www.w3schools.com/html/movie.mp4",
    views: 3100000,
    likes: 188000,
  },
  {
    title: "Success Habits of Billionaires",
    channel: "Ankur Warikoo",
    description: "Short and sharp habits for better focus.",
    category: "Shorts",
    type: "short",
    thumbnail: "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
    videoUrl: "https://www.w3schools.com/html/movie.mp4",
    views: 1500000,
    likes: 87000,
  },
  {
    title: "Morning Routine of Successful People",
    channel: "BeerBiceps",
    description: "Podcast highlights and motivation.",
    category: "Podcasts",
    type: "video",
    thumbnail: "https://img.youtube.com/vi/jNQXAC9IVRw/maxresdefault.jpg",
    videoUrl: "https://www.w3schools.com/html/movie.mp4",
    views: 2200000,
    likes: 94000,
  },
  {
    title: "Live Creator Hangout",
    channel: "Tech Burner",
    description: "Live Q&A, creator tips, and audience chat.",
    category: "Live",
    type: "video",
    thumbnail: "https://img.youtube.com/vi/tgbNymZ7vqY/maxresdefault.jpg",
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
    views: 830000,
    likes: 52000,
  },
  {
    title: "Life Changing Motivation",
    channel: "Sandeep Maheshwari",
    description: "Motivation and focus for students and creators.",
    category: "Motivation",
    type: "video",
    thumbnail: "https://img.youtube.com/vi/e-ORhEE9VVg/maxresdefault.jpg",
    videoUrl: "https://www.w3schools.com/html/movie.mp4",
    views: 8100000,
    likes: 410000,
  },
  {
    title: "Daily News Explained",
    channel: "Abhi and Niyu",
    description: "News updates explained in simple language.",
    category: "News",
    type: "video",
    thumbnail: "https://img.youtube.com/vi/aqz-KE-bpKQ/maxresdefault.jpg",
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
    views: 900000,
    likes: 44000,
  },
  {
    title: "Best AI Tools for Creators",
    channel: "Tech Burner",
    description: "Tech tools, editing apps, and creator workflow.",
    category: "Tech",
    type: "video",
    thumbnail: "https://img.youtube.com/vi/3fumBcKC6RE/maxresdefault.jpg",
    videoUrl: "https://www.w3schools.com/html/movie.mp4",
    views: 1200000,
    likes: 65000,
  },
  {
    title: "Gaming Highlights Live",
    channel: "PlayTube Gaming",
    description: "Gaming clips, live matches, and esports highlights.",
    category: "Gaming",
    type: "video",
    thumbnail: "https://img.youtube.com/vi/ScMzIvxBSi4/maxresdefault.jpg",
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
    views: 740000,
    likes: 39000,
  },
  {
    title: "Top Music Mix 2026",
    channel: "PlayTube Music",
    description: "Music playlist and trending artist mixes.",
    category: "Music",
    type: "video",
    thumbnail: "https://img.youtube.com/vi/kJQP7kiw5Fk/maxresdefault.jpg",
    videoUrl: "https://www.w3schools.com/html/movie.mp4",
    views: 5100000,
    likes: 280000,
  },
  {
    title: "Finance Basics for Beginners",
    channel: "Finance With Sharan",
    description: "Finance, saving, money psychology, and investing basics.",
    category: "Finance",
    type: "video",
    thumbnail: "https://img.youtube.com/vi/M7lc1UVf-VE/maxresdefault.jpg",
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
    views: 1800000,
    likes: 99000,
  },
];

const defaultDb = {
  user: {
    id: "u1",
    channelName: "PlayTube Creator",
    email: "creator@playtube.com",
    subscribers: 128000,
    avatar: "https://i.pravatar.cc/100?img=12",
  },
  videos: seedVideos.map((video, index) => ({
    ...video,
    id: String(index + 1),
    createdAt: new Date(Date.now() - index * 86400000).toISOString(),
    comments: [
      {
        id: `c${index + 1}`,
        author: "Aarav",
        text: "Great video, keep uploading more.",
        createdAt: new Date().toISOString(),
      },
    ],
  })),
  subscriptions: ["Dhruv Rathee", "BeerBiceps"],
  notifications: [
    {
      id: "n1",
      title: "Welcome to PlayTube Studio",
      text: "Your local YouTube-like backend is running.",
      read: false,
    },
  ],
};

async function ensureStorage() {
  await mkdir(uploadsDir, { recursive: true });

  try {
    await stat(dbPath);
  } catch {
    await writeJson(defaultDb);
  }
}

async function readJson() {
  await ensureStorage();
  const db = JSON.parse(await readFile(dbPath, "utf8"));
  return syncSeedVideos(db);
}

async function writeJson(data) {
  await mkdir(uploadsDir, { recursive: true });
  await writeFile(dbPath, JSON.stringify(data, null, 2));
}

function sendJson(res, data, status = 200) {
  res.writeHead(status, {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json",
  });
  res.end(JSON.stringify(data));
}

function sendError(res, message, status = 400) {
  sendJson(res, { error: message }, status);
}

function collectBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

function parseJsonBody(req) {
  return collectBody(req).then((body) => {
    if (!body.length) return {};
    return JSON.parse(body.toString("utf8"));
  });
}

function parseMultipart(buffer, contentType) {
  const boundaryMatch = contentType.match(/boundary=(.+)$/);
  if (!boundaryMatch) return { fields: {}, files: {} };

  const boundary = `--${boundaryMatch[1]}`;
  const parts = buffer.toString("binary").split(boundary).slice(1, -1);
  const fields = {};
  const files = {};

  for (const part of parts) {
    const cleanPart = part.replace(/^\r\n/, "").replace(/\r\n$/, "");
    const headerEnd = cleanPart.indexOf("\r\n\r\n");
    if (headerEnd === -1) continue;

    const rawHeaders = cleanPart.slice(0, headerEnd);
    const bodyBinary = cleanPart.slice(headerEnd + 4);
    const nameMatch = rawHeaders.match(/name="([^"]+)"/);
    const filenameMatch = rawHeaders.match(/filename="([^"]*)"/);
    const typeMatch = rawHeaders.match(/Content-Type: ([^\r\n]+)/i);
    if (!nameMatch) continue;

    const name = nameMatch[1];

    if (filenameMatch && filenameMatch[1]) {
      files[name] = {
        filename: filenameMatch[1],
        contentType: typeMatch?.[1] || "application/octet-stream",
        buffer: Buffer.from(bodyBinary, "binary"),
      };
    } else {
      fields[name] = Buffer.from(bodyBinary, "binary").toString("utf8");
    }
  }

  return { fields, files };
}

function safeFileName(name) {
  return name.replace(/[^a-z0-9_.-]/gi, "-").toLowerCase();
}

function formatVideo(video) {
  return {
    ...video,
    viewsLabel: Intl.NumberFormat("en", { notation: "compact" }).format(video.views),
    likesLabel: Intl.NumberFormat("en", { notation: "compact" }).format(video.likes),
  };
}

function syncSeedVideos(db) {
  let changed = false;
  const existingTitles = new Set(db.videos.map((video) => video.title));

  seedVideos.forEach((video, index) => {
    if (!existingTitles.has(video.title)) {
      db.videos.push({
        ...video,
        id: `seed-${index + 1}`,
        createdAt: new Date(Date.now() - index * 86400000).toISOString(),
        comments: [],
      });
      changed = true;
    }
  });

  if (changed) {
    writeJson(db).catch(() => {});
  }

  return db;
}

async function handleUpload(req, res) {
  const body = await collectBody(req);
  const { fields, files } = parseMultipart(body, req.headers["content-type"] || "");
  const file = files.video;

  if (!file) {
    sendError(res, "Video file is required.");
    return;
  }

  const id = String(Date.now());
  const extension = path.extname(file.filename) || ".webm";
  const storedName = `${id}-${safeFileName(path.basename(file.filename, extension))}${extension}`;
  const storedPath = path.join(uploadsDir, storedName);

  await writeFile(storedPath, file.buffer);

  const db = await readJson();
  const video = {
    id,
    title: fields.title || "Untitled video",
    channel: fields.channel || db.user.channelName,
    description: fields.description || "",
    category: fields.category || "Uploaded",
    type: fields.type || "video",
    thumbnail: fields.thumbnail || "https://img.youtube.com/vi/M7lc1UVf-VE/maxresdefault.jpg",
    videoUrl: `/uploads/${storedName}`,
    views: 0,
    likes: 0,
    createdAt: new Date().toISOString(),
    comments: [],
  };

  db.videos.unshift(video);
  db.notifications.unshift({
    id: `n${id}`,
    title: "Upload complete",
    text: `${video.title} is now live.`,
    read: false,
  });
  await writeJson(db);

  sendJson(res, formatVideo(video), 201);
}

async function serveUpload(req, res, pathname) {
  const fileName = safeFileName(decodeURIComponent(pathname.replace("/uploads/", "")));
  const filePath = path.join(uploadsDir, fileName);

  try {
    await stat(filePath);
    res.writeHead(200, {
      "Access-Control-Allow-Origin": "*",
      "Content-Type": "video/webm",
    });
    createReadStream(filePath).pipe(res);
  } catch {
    sendError(res, "File not found.", 404);
  }
}

async function router(req, res) {
  if (req.method === "OPTIONS") {
    sendJson(res, {});
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname;

  try {
    if (pathname.startsWith("/uploads/")) {
      await serveUpload(req, res, pathname);
      return;
    }

    if (req.method === "GET" && pathname === "/api/me") {
      const db = await readJson();
      sendJson(res, db.user);
      return;
    }

    if (req.method === "PUT" && pathname === "/api/me") {
      const body = await parseJsonBody(req);
      const db = await readJson();

      db.user = {
        ...db.user,
        channelName: body.channelName?.trim() || db.user.channelName,
        email: body.email?.trim() || db.user.email,
        avatar: body.avatar?.trim() || db.user.avatar,
      };

      db.notifications.unshift({
        id: `n${Date.now()}`,
        title: "Channel updated",
        text: `${db.user.channelName} is ready to publish videos.`,
        read: false,
      });

      await writeJson(db);
      sendJson(res, db.user);
      return;
    }

    if (req.method === "GET" && pathname === "/api/videos") {
      const db = await readJson();
      const q = (url.searchParams.get("q") || "").toLowerCase();
      const category = url.searchParams.get("category") || "For You";
      const section = url.searchParams.get("section") || "Home";
      let videos = db.videos;

      if (section === "Shorts") videos = videos.filter((video) => video.type === "short");
      if (section === "Subscriptions") {
        videos = videos.filter((video) => db.subscriptions.includes(video.channel));
      }
      if (section === "Trending") {
        videos = [...videos].sort((first, second) => second.views - first.views);
      }
      if (category !== "For You") {
        const categoryQuery = category.toLowerCase();
        videos = videos.filter(
          (video) =>
            video.category?.toLowerCase() === categoryQuery ||
            video.title.toLowerCase().includes(categoryQuery) ||
            video.description?.toLowerCase().includes(categoryQuery)
        );
      }
      if (q) {
        videos = videos.filter(
          (video) =>
            video.title.toLowerCase().includes(q) ||
            video.channel.toLowerCase().includes(q)
        );
      }

      sendJson(res, videos.map(formatVideo));
      return;
    }

    if (req.method === "GET" && pathname.startsWith("/api/videos/")) {
      const id = pathname.split("/").pop();
      const db = await readJson();
      const video = db.videos.find((item) => item.id === id);

      if (!video) {
        sendError(res, "Video not found.", 404);
        return;
      }

      video.views += 1;
      await writeJson(db);
      sendJson(res, formatVideo(video));
      return;
    }

    if (req.method === "POST" && pathname === "/api/videos") {
      await handleUpload(req, res);
      return;
    }

    if (req.method === "POST" && pathname.match(/^\/api\/videos\/[^/]+\/like$/)) {
      const id = pathname.split("/")[3];
      const db = await readJson();
      const video = db.videos.find((item) => item.id === id);
      if (!video) return sendError(res, "Video not found.", 404);
      video.likes += 1;
      await writeJson(db);
      sendJson(res, formatVideo(video));
      return;
    }

    if (req.method === "POST" && pathname.match(/^\/api\/videos\/[^/]+\/comments$/)) {
      const id = pathname.split("/")[3];
      const body = await parseJsonBody(req);
      const db = await readJson();
      const video = db.videos.find((item) => item.id === id);
      if (!video) return sendError(res, "Video not found.", 404);
      video.comments.unshift({
        id: String(Date.now()),
        author: body.author || db.user.channelName,
        text: body.text || "",
        createdAt: new Date().toISOString(),
      });
      await writeJson(db);
      sendJson(res, formatVideo(video));
      return;
    }

    if (req.method === "POST" && pathname === "/api/subscriptions") {
      const body = await parseJsonBody(req);
      const db = await readJson();
      const exists = db.subscriptions.includes(body.channel);
      db.subscriptions = exists
        ? db.subscriptions.filter((channel) => channel !== body.channel)
        : [...db.subscriptions, body.channel];
      await writeJson(db);
      sendJson(res, { subscribed: !exists, subscriptions: db.subscriptions });
      return;
    }

    if (req.method === "GET" && pathname === "/api/notifications") {
      const db = await readJson();
      sendJson(res, db.notifications);
      return;
    }

    sendError(res, "Route not found.", 404);
  } catch (error) {
    sendError(res, error.message || "Server error.", 500);
  }
}

await ensureStorage();

createServer(router).listen(port, () => {
  console.log(`PlayTube API running at http://127.0.0.1:${port}`);
});
