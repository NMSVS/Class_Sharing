import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mysql from "mysql2/promise";
import multer from "multer";
import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { fileURLToPath } from "url";

import subjects from "../../src/data/subjects.js";
import subjectSyllabus from "../../src/data/subjectSyllabus.js";

// Load server/.env
const envPath = fileURLToPath(new URL("../.env", import.meta.url));
const envResult = dotenv.config({ path: envPath, override: true });

if (envResult.error) {
  throw new Error(`Could not load .env file: ${envResult.error.message}`);
}

if (!process.env.DB_PASSWORD) {
  throw new Error("DB_PASSWORD is missing from server/.env");
}

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

app.use(express.json({ limit: "1mb" }));

// Shared notes PDF storage
const uploadsDir = fileURLToPath(
  new URL("../uploads/shared-notes/", import.meta.url)
);

fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    callback(null, uploadsDir);
  },
  filename: (_req, _file, callback) => {
    callback(null, `${randomUUID()}.pdf`);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024
  },
  fileFilter: (_req, file, callback) => {
    if (
      file.mimetype !== "application/pdf" ||
      path.extname(file.originalname).toLowerCase() !== ".pdf"
    ) {
      return callback(new Error("Only PDF files are allowed."));
    }

    callback(null, true);
  }
});

// MySQL connection
const pool = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3307),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || "classsharing",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  allowPublicKeyRetrieval: true
});

// JWT token
function createToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email },
    process.env.JWT_SECRET || "change_this_secret",
    { expiresIn: "7d" }
  );
}

// Authentication middleware
async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ")
      ? header.slice(7)
      : null;

    if (!token) {
      return res.status(401).json({
        message: "Please log in to continue."
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "change_this_secret"
    );

    const [rows] = await pool.execute(
      "SELECT id, name, email, role FROM users WHERE id = ?",
      [decoded.id]
    );

    if (!rows.length) {
      return res.status(401).json({
        message: "Account not found."
      });
    }

    req.user = rows[0];
    next();

  } catch (error) {
    return res.status(401).json({
      message: "Session expired. Please log in again."
    });
  }
}

// Admin authorization
function requireAdmin(req, res, next) {
  if (req.user?.role !== "admin") {
    return res.status(403).json({
      message: "Admin access required."
    });
  }

  next();
}

// Create database tables and syllabus topics
async function initialiseDatabase() {

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(120) NOT NULL,
      email VARCHAR(190) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      role VARCHAR(20) NOT NULL DEFAULT 'student',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Add role column to an existing users table if needed
  const [roleColumns] = await pool.execute(
    "SHOW COLUMNS FROM users LIKE 'role'"
  );

  if (!roleColumns.length) {
    await pool.execute(`
      ALTER TABLE users
      ADD COLUMN role VARCHAR(20) NOT NULL DEFAULT 'student'
    `);
  }

  // Promote the configured admin account
  if (process.env.ADMIN_EMAIL) {
    await pool.execute(
      "UPDATE users SET role = 'admin' WHERE email = ?",
      [process.env.ADMIN_EMAIL.trim().toLowerCase()]
    );
  }

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS topics (
      id INT AUTO_INCREMENT PRIMARY KEY,
      subject_id VARCHAR(100) NOT NULL,
      module_index INT NOT NULL,
      topic_index INT NOT NULL,
      module_title VARCHAR(255) NOT NULL,
      topic_title TEXT NOT NULL,
      UNIQUE KEY unique_topic (
        subject_id,
        module_index,
        topic_index
      )
    )
  `);

  // Personal notes table
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS topic_notes (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      topic_id INT NOT NULL,
      content LONGTEXT NOT NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY unique_user_topic (user_id, topic_id),
      CONSTRAINT fk_notes_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,
      CONSTRAINT fk_notes_topic
        FOREIGN KEY (topic_id)
        REFERENCES topics(id)
        ON DELETE CASCADE
    )
  `);

  // Shared notes table
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS shared_notes (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      topic_id INT NOT NULL,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      original_name VARCHAR(255) NOT NULL,
      file_name VARCHAR(255) NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'pending',
      rejection_reason TEXT,
      reviewed_by INT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      reviewed_at TIMESTAMP NULL DEFAULT NULL,

      CONSTRAINT fk_shared_notes_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

      CONSTRAINT fk_shared_notes_topic
        FOREIGN KEY (topic_id)
        REFERENCES topics(id)
        ON DELETE CASCADE,

      CONSTRAINT fk_shared_notes_reviewer
        FOREIGN KEY (reviewed_by)
        REFERENCES users(id)
        ON DELETE SET NULL
    )
  `);

  // Notifications table
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS notifications (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      title VARCHAR(255) NOT NULL,
      message TEXT NOT NULL,
      type VARCHAR(30) NOT NULL,
      related_note_id INT NULL,
      is_read BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

      CONSTRAINT fk_notifications_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

      CONSTRAINT fk_notifications_note
        FOREIGN KEY (related_note_id)
        REFERENCES shared_notes(id)
        ON DELETE SET NULL
    )
  `);

  // Insert syllabus topics
  for (const subject of subjects) {
    const modules = subjectSyllabus[subject.id]?.modules || [];

    for (
      let moduleIndex = 0;
      moduleIndex < modules.length;
      moduleIndex++
    ) {
      const module = modules[moduleIndex];

      for (
        let topicIndex = 0;
        topicIndex < (module.topics || []).length;
        topicIndex++
      ) {
        await pool.execute(
          `INSERT INTO topics
          (subject_id, module_index, topic_index,
           module_title, topic_title)
          VALUES (?, ?, ?, ?, ?)
          ON DUPLICATE KEY UPDATE
          module_title = VALUES(module_title),
          topic_title = VALUES(topic_title)`,
          [
            subject.id,
            moduleIndex,
            topicIndex,
            module.title,
            module.topics[topicIndex]
          ]
        );
      }
    }
  }

  console.log("Database tables created successfully.");
}

// Health check
app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");

    res.json({
      status: "ok",
      database: "connected"
    });

  } catch (error) {
    res.status(503).json({
      status: "error",
      database: "disconnected"
    });
  }
});

// Signup
app.post("/api/auth/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        message: "Name, email and password are required."
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must contain at least 6 characters."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(password, 12);

    const role =
      process.env.ADMIN_EMAIL?.trim().toLowerCase() === normalizedEmail
        ? "admin"
        : "student";

    const [result] = await pool.execute(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES (?, ?, ?, ?)`,
      [
        name.trim(),
        normalizedEmail,
        passwordHash,
        role
      ]
    );

    const user = {
      id: result.insertId,
      name: name.trim(),
      email: normalizedEmail
    };

    res.status(201).json({
      user: { ...user, role },
      token: createToken(user)
    });

  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "An account with this email already exists."
      });
    }

    console.error("Signup error:", error);

    res.status(500).json({
      message: "Could not create your account."
    });
  }
});

// Login
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const [rows] = await pool.execute(
      `SELECT id, name, email, password_hash, role
       FROM users WHERE email = ?`,
      [String(email || "").trim().toLowerCase()]
    );

    if (
      !rows.length ||
      !(await bcrypt.compare(password || "", rows[0].password_hash))
    ) {
      return res.status(401).json({
        message: "Invalid email or password."
      });
    }

    const user = {
      id: rows[0].id,
      name: rows[0].name,
      email: rows[0].email,
      role: rows[0].role
    };

    res.json({
      user,
      token: createToken(user)
    });

  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      message: "Could not log in. Please try again."
    });
  }
});

// Get logged-in user
app.get("/api/auth/me", requireAuth, (req, res) => {
  res.json({ user: req.user });
});

// Load personal topic notes
app.get(
  "/api/notes/:subjectId/:moduleIndex/:topicIndex",
  requireAuth,
  async (req, res) => {
    try {
      const { subjectId, moduleIndex, topicIndex } = req.params;

      const [rows] = await pool.execute(
        `SELECT n.content
         FROM topics t
         LEFT JOIN topic_notes n
         ON n.topic_id = t.id AND n.user_id = ?
         WHERE t.subject_id = ?
         AND t.module_index = ?
         AND t.topic_index = ?`,
        [
          req.user.id,
          subjectId,
          Number(moduleIndex),
          Number(topicIndex)
        ]
      );

      if (!rows.length) {
        return res.status(404).json({
          message: "Topic was not found in the syllabus."
        });
      }

      res.json({
        content: rows[0].content || ""
      });

    } catch (error) {
      console.error("Load notes error:", error);

      res.status(500).json({
        message: "Could not load notes."
      });
    }
  }
);

// Save personal topic notes
app.put(
  "/api/notes/:subjectId/:moduleIndex/:topicIndex",
  requireAuth,
  async (req, res) => {
    try {
      const { subjectId, moduleIndex, topicIndex } = req.params;
      const content = String(req.body.content ?? "");

      const [topics] = await pool.execute(
        `SELECT id FROM topics
         WHERE subject_id = ?
         AND module_index = ?
         AND topic_index = ?`,
        [
          subjectId,
          Number(moduleIndex),
          Number(topicIndex)
        ]
      );

      if (!topics.length) {
        return res.status(404).json({
          message: "Topic was not found in the syllabus."
        });
      }

      await pool.execute(
        `INSERT INTO topic_notes (user_id, topic_id, content)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE content = VALUES(content)`,
        [
          req.user.id,
          topics[0].id,
          content
        ]
      );

      res.json({
        message: "Notes saved successfully.",
        content
      });

    } catch (error) {
      console.error("Save notes error:", error);

      res.status(500).json({
        message: "Could not save notes."
      });
    }
  }
);

// Upload shared PDF notes
app.post(
  "/api/shared-notes",
  requireAuth,
  upload.single("file"),
  async (req, res) => {
    try {
      const {
        title,
        description,
        subjectId,
        moduleIndex,
        topicIndex
      } = req.body;

      if (
        !title?.trim() ||
        !subjectId ||
        moduleIndex === undefined ||
        topicIndex === undefined ||
        !req.file
      ) {
        if (req.file) {
          fs.unlinkSync(req.file.path);
        }

        return res.status(400).json({
          message: "Title, subject, module, topic and PDF file are required."
        });
      }

      const moduleNumber = Number(moduleIndex);
      const topicNumber = Number(topicIndex);

      if (
        !Number.isInteger(moduleNumber) ||
        !Number.isInteger(topicNumber) ||
        moduleNumber < 0 ||
        topicNumber < 0
      ) {
        fs.unlinkSync(req.file.path);

        return res.status(400).json({
          message: "Invalid module or topic."
        });
      }

      const [topics] = await pool.execute(
        `SELECT id FROM topics
         WHERE subject_id = ?
         AND module_index = ?
         AND topic_index = ?`,
        [subjectId, moduleNumber, topicNumber]
      );

      if (!topics.length) {
        fs.unlinkSync(req.file.path);

        return res.status(404).json({
          message: "The selected syllabus topic was not found."
        });
      }

      const [result] = await pool.execute(
        `INSERT INTO shared_notes
        (user_id, topic_id, title, description,
         original_name, file_name, status)
        VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
        [
          req.user.id,
          topics[0].id,
          title.trim(),
          String(description || "").trim(),
          path.basename(req.file.originalname),
          req.file.filename
        ]
      );

      res.status(201).json({
        message: "Notes uploaded successfully. Waiting for admin approval.",
        note: {
          id: result.insertId,
          title: title.trim(),
          status: "pending"
        }
      });

    } catch (error) {
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }

      console.error("Shared notes upload error:", error);

      res.status(500).json({
        message: "Could not upload notes."
      });
    }
  }
);

// Get the logged-in student's own uploads and their statuses
app.get(
  "/api/shared-notes/mine",
  requireAuth,
  async (req, res) => {
    try {
      const [rows] = await pool.execute(
        `SELECT
          sn.id,
          sn.title,
          sn.description,
          sn.original_name,
          sn.status,
          sn.rejection_reason,
          sn.created_at,
          t.subject_id,
          t.module_title,
          t.topic_title
         FROM shared_notes sn
         JOIN topics t ON t.id = sn.topic_id
         WHERE sn.user_id = ?
         ORDER BY sn.created_at DESC`,
        [req.user.id]
      );

      res.json({ notes: rows });

    } catch (error) {
      console.error("My shared notes error:", error);

      res.status(500).json({
        message: "Could not load your uploaded notes."
      });
    }
  }
);

// List approved shared notes for logged-in students
app.get(
  "/api/shared-notes",
  requireAuth,
  async (req, res) => {
    try {
      const { subjectId, topicId } = req.query;

      let query = `
        SELECT
          sn.id,
          sn.title,
          sn.description,
          sn.original_name,
          sn.created_at,
          u.name AS uploaded_by,
          t.subject_id,
          t.module_title,
          t.topic_title
        FROM shared_notes sn
        JOIN users u ON u.id = sn.user_id
        JOIN topics t ON t.id = sn.topic_id
        WHERE sn.status = 'approved'
      `;

      const values = [];

      if (subjectId) {
        query += " AND t.subject_id = ?";
        values.push(subjectId);
      }

      if (topicId) {
        query += " AND sn.topic_id = ?";
        values.push(Number(topicId));
      }

      query += " ORDER BY sn.created_at DESC";

      const [rows] = await pool.execute(query, values);

      res.json({ notes: rows });

    } catch (error) {
      console.error("Approved shared notes error:", error);

      res.status(500).json({
        message: "Could not load shared notes."
      });
    }
  }
);

// Secure PDF access
app.get(
  "/api/shared-notes/:id/file",
  requireAuth,
  async (req, res) => {
    try {
      const [rows] = await pool.execute(
        `SELECT id, user_id, file_name, original_name, status
         FROM shared_notes
         WHERE id = ?`,
        [Number(req.params.id)]
      );

      if (!rows.length) {
        return res.status(404).json({
          message: "Shared note not found."
        });
      }

      const note = rows[0];

      if (
        note.status !== "approved" &&
        note.user_id !== req.user.id &&
        req.user.role !== "admin"
      ) {
        return res.status(403).json({
          message: "This note is not available for viewing."
        });
      }

      const filePath = path.join(uploadsDir, note.file_name);

      if (!fs.existsSync(filePath)) {
        return res.status(404).json({
          message: "PDF file not found."
        });
      }

      res.type("application/pdf");
      res.setHeader(
        "Content-Disposition",
        `inline; filename="${encodeURIComponent(note.original_name)}"`
      );

      res.sendFile(filePath);

    } catch (error) {
      console.error("Shared note file error:", error);

      res.status(500).json({
        message: "Could not open the PDF."
      });
    }
  }
);

// Admin: view pending uploads
app.get(
  "/api/admin/shared-notes/pending",
  requireAuth,
  requireAdmin,
  async (_req, res) => {
    try {
      const [rows] = await pool.execute(
        `SELECT
          sn.id,
          sn.title,
          sn.description,
          sn.original_name,
          sn.created_at,
          u.name AS uploaded_by,
          u.email AS uploader_email,
          t.subject_id,
          t.module_title,
          t.topic_title
         FROM shared_notes sn
         JOIN users u ON u.id = sn.user_id
         JOIN topics t ON t.id = sn.topic_id
         WHERE sn.status = 'pending'
         ORDER BY sn.created_at ASC`
      );

      res.json({ notes: rows });

    } catch (error) {
      console.error("Pending notes error:", error);

      res.status(500).json({
        message: "Could not load pending notes."
      });
    }
  }
);

// Admin: approve an upload and notify its uploader
app.put(
  "/api/admin/shared-notes/:id/approve",
  requireAuth,
  requireAdmin,
  async (req, res) => {
    try {
      const noteId = Number(req.params.id);

      const [notes] = await pool.execute(
        `SELECT user_id, title
         FROM shared_notes
         WHERE id = ? AND status = 'pending'`,
        [noteId]
      );

      if (!notes.length) {
        return res.status(404).json({
          message: "Pending note not found."
        });
      }

      const [result] = await pool.execute(
        `UPDATE shared_notes
         SET status = 'approved',
             reviewed_by = ?,
             reviewed_at = CURRENT_TIMESTAMP,
             rejection_reason = NULL
         WHERE id = ? AND status = 'pending'`,
        [req.user.id, noteId]
      );

      if (!result.affectedRows) {
        return res.status(404).json({
          message: "Pending note not found."
        });
      }

      await pool.execute(
        `INSERT INTO notifications
         (user_id, title, message, type, related_note_id)
         VALUES (?, ?, ?, ?, ?)`,
        [
          notes[0].user_id,
          "Notes approved",
          `Your uploaded notes "${notes[0].title}" have been approved and are now visible to all students.`,
          "approved",
          noteId
        ]
      );

      res.json({
        message: "Note approved successfully."
      });

    } catch (error) {
      console.error("Approve note error:", error);

      res.status(500).json({
        message: "Could not approve note."
      });
    }
  }
);

// Admin: reject an upload and notify its uploader
app.put(
  "/api/admin/shared-notes/:id/reject",
  requireAuth,
  requireAdmin,
  async (req, res) => {
    try {
      const noteId = Number(req.params.id);
      const reason = String(req.body.reason || "").trim();
      const rejectionReason =
        reason || "Does not meet the sharing guidelines.";

      const [notes] = await pool.execute(
        `SELECT user_id, title
         FROM shared_notes
         WHERE id = ? AND status = 'pending'`,
        [noteId]
      );

      if (!notes.length) {
        return res.status(404).json({
          message: "Pending note not found."
        });
      }

      const [result] = await pool.execute(
        `UPDATE shared_notes
         SET status = 'rejected',
             rejection_reason = ?,
             reviewed_by = ?,
             reviewed_at = CURRENT_TIMESTAMP
         WHERE id = ? AND status = 'pending'`,
        [rejectionReason, req.user.id, noteId]
      );

      if (!result.affectedRows) {
        return res.status(404).json({
          message: "Pending note not found."
        });
      }

      await pool.execute(
        `INSERT INTO notifications
         (user_id, title, message, type, related_note_id)
         VALUES (?, ?, ?, ?, ?)`,
        [
          notes[0].user_id,
          "Notes rejected",
          `Your uploaded notes "${notes[0].title}" were rejected. Reason: ${rejectionReason}`,
          "rejected",
          noteId
        ]
      );

      res.json({
        message: "Note rejected."
      });

    } catch (error) {
      console.error("Reject note error:", error);

      res.status(500).json({
        message: "Could not reject note."
      });
    }
  }
);

// Get logged-in student's notifications
app.get(
  "/api/notifications",
  requireAuth,
  async (req, res) => {
    try {
      const [rows] = await pool.execute(
        `SELECT
          id,
          title,
          message,
          type,
          related_note_id,
          is_read,
          created_at
         FROM notifications
         WHERE user_id = ?
         ORDER BY created_at DESC`,
        [req.user.id]
      );

      const unreadCount = rows.filter(
        (notification) => !notification.is_read
      ).length;

      res.json({
        notifications: rows,
        unreadCount
      });

    } catch (error) {
      console.error("Notifications error:", error);

      res.status(500).json({
        message: "Could not load notifications."
      });
    }
  }
);

// Mark one notification as read
app.put(
  "/api/notifications/:id/read",
  requireAuth,
  async (req, res) => {
    try {
      const [result] = await pool.execute(
        `UPDATE notifications
         SET is_read = TRUE
         WHERE id = ? AND user_id = ?`,
        [Number(req.params.id), req.user.id]
      );

      if (!result.affectedRows) {
        return res.status(404).json({
          message: "Notification not found."
        });
      }

      res.json({
        message: "Notification marked as read."
      });

    } catch (error) {
      console.error("Mark notification error:", error);

      res.status(500).json({
        message: "Could not update notification."
      });
    }
  }
);

// Mark all notifications as read
app.put(
  "/api/notifications/read-all",
  requireAuth,
  async (req, res) => {
    try {
      await pool.execute(
        `UPDATE notifications
         SET is_read = TRUE
         WHERE user_id = ? AND is_read = FALSE`,
        [req.user.id]
      );

      res.json({
        message: "All notifications marked as read."
      });

    } catch (error) {
      console.error("Read all notifications error:", error);

      res.status(500).json({
        message: "Could not update notifications."
      });
    }
  }
);

// Handle upload and other server errors
app.use((error, _req, res, _next) => {
  console.error("Server error:", error);

  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        message: "PDF size must not exceed 10 MB."
      });
    }

    return res.status(400).json({
      message: error.message
    });
  }

  if (error.message === "Only PDF files are allowed.") {
    return res.status(400).json({
      message: error.message
    });
  }

  res.status(500).json({
    message: "Something went wrong on the server."
  });
});

// Start server only after MySQL initialization
const PORT = Number(process.env.PORT || 5000);

initialiseDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`ClassSharing API running at http://localhost:${PORT}`);
      console.log("MySQL connected and syllabus topics are ready.");

      if (!process.env.ADMIN_EMAIL) {
        console.log("Warning: ADMIN_EMAIL is not configured in server/.env");
      }
    });
  })
  .catch((error) => {
    console.error("Database startup failed:", error);
    process.exit(1);
  });