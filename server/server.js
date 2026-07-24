import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import pool from "./db.js";

dotenv.config();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 5000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";

app.use(
  helmet({
    contentSecurityPolicy: false, // allows YouTube embeds + Google Fonts
    crossOriginEmbedderPolicy: false,
  })
);
app.use(cors(process.env.ALLOWED_ORIGIN ? { origin: process.env.ALLOWED_ORIGIN } : {}));
app.use(express.json());

// Rate limits: block brute-force and contact-form spam
const strictLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many attempts — try again in 15 minutes." },
});
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ---------- uploads (images + videos) ----------
const storage = multer.diskStorage({
  destination: path.join(__dirname, "uploads"),
  filename: (req, file, cb) =>
    cb(null, Date.now() + "-" + file.originalname.replace(/[^a-zA-Z0-9.\-_]/g, "")),
});
const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100 MB (videos)
  fileFilter: (req, file, cb) =>
    cb(null, /^(image|video)\//.test(file.mimetype)),
});
const projectUpload = upload.fields([
  { name: "image", maxCount: 1 },   // cover image
  { name: "gallery", maxCount: 10 },
  { name: "video", maxCount: 1 },
]);

// ---------- auth ----------
function requireAdmin(req, res, next) {
  if (req.headers["x-admin-password"] === ADMIN_PASSWORD) return next();
  res.status(401).json({ error: "Unauthorized" });
}

app.post("/api/login", strictLimiter, (req, res) => {
  if (req.body.password === ADMIN_PASSWORD) return res.json({ ok: true });
  res.status(401).json({ error: "Wrong password" });
});

// ---------- settings (profile photo etc.) ----------
app.get("/api/settings", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT k, v FROM settings");
    res.json(Object.fromEntries(rows.map((r) => [r.k, r.v])));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post(
  "/api/settings/profile-photo",
  requireAdmin,
  upload.single("photo"),
  async (req, res) => {
    try {
      if (!req.file) return res.status(400).json({ error: "No file" });
      const url = `/uploads/${req.file.filename}`;
      await pool.query(
        "INSERT INTO settings (k, v) VALUES ('profile_image', ?) ON DUPLICATE KEY UPDATE v = VALUES(v)",
        [url]
      );
      res.json({ profile_image: url });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// ---------- helpers ----------
async function saveGallery(projectId, files) {
  if (!files?.length) return;
  const values = files.map((f) => [projectId, `/uploads/${f.filename}`]);
  await pool.query("INSERT INTO project_images (project_id, image_url) VALUES ?", [values]);
}

function fieldsFromBody(req) {
  const {
    title, description, long_description, tech,
    github_url, live_url, video_url, code_snippet, code_language, featured,
  } = req.body;
  const files = req.files || {};
  const cover = files.image?.[0] ? `/uploads/${files.image[0].filename}` : req.body.image_url || null;
  const video = files.video?.[0] ? `/uploads/${files.video[0].filename}` : video_url || null;
  return {
    title,
    description: description || null,
    long_description: long_description || null,
    tech: tech || null,
    github_url: github_url || null,
    live_url: live_url || null,
    image_url: cover,
    video_url: video,
    code_snippet: code_snippet || null,
    code_language: code_language || null,
    featured: featured === "true" || featured === true,
  };
}

// ---------- projects API ----------
app.get("/api/projects", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM projects ORDER BY featured DESC, created_at DESC"
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/projects/:id", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM projects WHERE id = ?", [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: "Not found" });
    const [images] = await pool.query(
      "SELECT id, image_url, caption FROM project_images WHERE project_id = ? ORDER BY id",
      [req.params.id]
    );
    res.json({ ...rows[0], images });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/projects", requireAdmin, projectUpload, async (req, res) => {
  try {
    const f = fieldsFromBody(req);
    const [result] = await pool.query(
      `INSERT INTO projects
       (title, description, long_description, tech, github_url, live_url, image_url, video_url, code_snippet, code_language, featured)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [f.title, f.description, f.long_description, f.tech, f.github_url, f.live_url,
       f.image_url, f.video_url, f.code_snippet, f.code_language, f.featured]
    );
    await saveGallery(result.insertId, req.files?.gallery);
    res.status(201).json({ id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/projects/:id", requireAdmin, projectUpload, async (req, res) => {
  try {
    const f = fieldsFromBody(req);
    await pool.query(
      `UPDATE projects SET
       title=?, description=?, long_description=?, tech=?, github_url=?, live_url=?,
       image_url=?, video_url=?, code_snippet=?, code_language=?, featured=?
       WHERE id=?`,
      [f.title, f.description, f.long_description, f.tech, f.github_url, f.live_url,
       f.image_url, f.video_url, f.code_snippet, f.code_language, f.featured, req.params.id]
    );
    await saveGallery(req.params.id, req.files?.gallery);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/projects/:id", requireAdmin, async (req, res) => {
  try {
    await pool.query("DELETE FROM projects WHERE id = ?", [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/projects/:id/images/:imageId", requireAdmin, async (req, res) => {
  try {
    await pool.query("DELETE FROM project_images WHERE id = ? AND project_id = ?", [
      req.params.imageId, req.params.id,
    ]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------- contact messages ----------
app.post("/api/messages", strictLimiter, async (req, res) => {
  try {
    const { name, email, message } = req.body;
    if (!name?.trim() || !email?.trim() || !message?.trim())
      return res.status(400).json({ error: "All fields are required." });
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
      return res.status(400).json({ error: "Please enter a valid email." });
    if (message.length > 5000)
      return res.status(400).json({ error: "Message is too long." });
    await pool.query(
      "INSERT INTO messages (name, email, message) VALUES (?, ?, ?)",
      [name.trim().slice(0, 120), email.trim().slice(0, 255), message.trim()]
    );
    res.status(201).json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/messages", requireAdmin, async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM messages ORDER BY created_at DESC");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/messages/:id", requireAdmin, async (req, res) => {
  try {
    await pool.query("DELETE FROM messages WHERE id = ?", [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------- credentials API (certifications & awards) ----------
app.get("/api/credentials", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM credentials ORDER BY type, created_at DESC"
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/credentials", requireAdmin, upload.single("badge"), async (req, res) => {
  try {
    const { type, title, issuer, description, credential_url, issue_date } = req.body;
    const image_url = req.file ? `/uploads/${req.file.filename}` : req.body.image_url || null;
    const [result] = await pool.query(
      `INSERT INTO credentials (type, title, issuer, description, credential_url, image_url, issue_date)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [type === "award" ? "award" : "certification", title, issuer || null,
       description || null, credential_url || null, image_url, issue_date || null]
    );
    res.status(201).json({ id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/credentials/:id", requireAdmin, upload.single("badge"), async (req, res) => {
  try {
    const { type, title, issuer, description, credential_url, issue_date } = req.body;
    const image_url = req.file ? `/uploads/${req.file.filename}` : req.body.image_url || null;
    await pool.query(
      `UPDATE credentials SET type=?, title=?, issuer=?, description=?, credential_url=?, image_url=?, issue_date=?
       WHERE id=?`,
      [type === "award" ? "award" : "certification", title, issuer || null,
       description || null, credential_url || null, image_url, issue_date || null, req.params.id]
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/credentials/:id", requireAdmin, async (req, res) => {
  try {
    await pool.query("DELETE FROM credentials WHERE id = ?", [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------- serve React build in production ----------
const dist = path.join(__dirname, "../client/dist");
app.use(express.static(dist));
app.get(/^(?!\/api|\/uploads).*/, (req, res) => {
  res.sendFile(path.join(dist, "index.html"), (err) => {
    if (err) res.status(404).send("Build the client first: cd client && npm run build");
  });
});

app.listen(PORT, () =>
  console.log(`API + site running at http://localhost:${PORT}`)
);
