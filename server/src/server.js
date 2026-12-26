
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mysql from "mysql2/promise";
import { fileURLToPath } from "url";

import subjects from "../../src/data/subjects.js";
import subjectSyllabus from "../../src/data/subjectSyllabus.js";

// Load server/.env
const envPath = fileURLToPath(new URL("../.env", import.meta.url));
const envResult = dotenv.config({
  path: envPath,
  override: true
});

if (envResult.error) {
  throw new Error(
    `Could not load server/.env: ${envResult.error.message}`
  );
}

if (!process.env.DB_PASSWORD) {
  throw new Error("DB_PASSWORD is missing from server/.env");
}

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is missing from server/.env");
}

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

app.use(express.json({ limit: "1mb" }));

// MySQL connection
const pool = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3307),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || "classsharing",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Create JWT token
function createToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d"
    }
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
      process.env.JWT_SECRET
    );

    const [rows] = await pool.execute(
      "SELECT id, name, email FROM users WHERE id = ?",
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

// Create database tables and sync syllabus topics
async function initialiseDatabase() {

  // Users table
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(120) NOT NULL,
      email VARCHAR(190) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Topics table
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

  // Sync subjects and topics from existing frontend data
  for (const subject of subjects) {
    const modules =
      subjectSyllabus[subject.id]?.modules || [];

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
          (
            subject_id,
            module_index,
            topic_index,
            module_title,
            topic_title
          )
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
    console.error("Health check error:", error);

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

    const [result] = await pool.execute(
      `INSERT INTO users (name, email, password_hash)
       VALUES (?, ?, ?)`,
      [
        name.trim(),
        normalizedEmail,
        passwordHash
      ]
    );

    const user = {
      id: result.insertId,
      name: name.trim(),
      email: normalizedEmail
    };

    res.status(201).json({
      user,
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
      `SELECT id, name, email, password_hash
       FROM users
       WHERE email = ?`,
      [String(email || "").trim().toLowerCase()]
    );

    if (
      !rows.length ||
      !(await bcrypt.compare(
        password || "",
        rows[0].password_hash
      ))
    ) {
      return res.status(401).json({
        message: "Invalid email or password."
      });
    }

    const user = {
      id: rows[0].id,
      name: rows[0].name,
      email: rows[0].email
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
  res.json({
    user: req.user
  });
});

// Load personal topic notes
app.get(
  "/api/notes/:subjectId/:moduleIndex/:topicIndex",
  requireAuth,
  async (req, res) => {
    try {
      const {
        subjectId,
        moduleIndex,
        topicIndex
      } = req.params;

      const [rows] = await pool.execute(
        `SELECT n.content
         FROM topics t
         LEFT JOIN topic_notes n
           ON n.topic_id = t.id
           AND n.user_id = ?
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
      const {
        subjectId,
        moduleIndex,
        topicIndex
      } = req.params;

      const content = String(req.body.content ?? "");

      const [topics] = await pool.execute(
        `SELECT id
         FROM topics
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
        `INSERT INTO topic_notes
          (user_id, topic_id, content)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE
          content = VALUES(content)`,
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

// Start server after database initialization
const PORT = Number(process.env.PORT || 5000);

initialiseDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(
        `ClassSharing API running at http://localhost:${PORT}`
      );

      console.log(
        "MySQL connected and syllabus topics are ready."
      );
    });
  })
  .catch(async (error) => {
    console.error("Database startup failed:", error);
    await pool.end();
    process.exit(1);
  });
