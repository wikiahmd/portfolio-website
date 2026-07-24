import mysql from "mysql2/promise";
import dotenv from "dotenv";
dotenv.config();

const {
  DB_HOST = "localhost",
  DB_PORT = "3306",
  DB_USER = "root",
  DB_PASSWORD = "",
  DB_NAME = "portfolio",
  DB_SSL = "",
} = process.env;

// Hosted MySQL (Aiven, PlanetScale, etc.) requires TLS — set DB_SSL=true
const ssl = DB_SSL === "true" ? { rejectUnauthorized: false } : undefined;

async function ensureColumn(pool, table, column, ddl) {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS n FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [DB_NAME, table, column]
  );
  if (!rows[0].n) {
    await pool.query(`ALTER TABLE \`${table}\` ADD COLUMN ${ddl}`);
    console.log(`Migration: added ${table}.${column}`);
  }
}

async function init() {
  const conn = await mysql.createConnection({
    host: DB_HOST,
    port: Number(DB_PORT),
    user: DB_USER,
    password: DB_PASSWORD,
    ssl,
  });
  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\``);
  await conn.end();

  const pool = mysql.createPool({
    host: DB_HOST,
    port: Number(DB_PORT),
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
    ssl,
    waitForConnections: true,
    connectionLimit: 10,
  });

  await pool.query(`
    CREATE TABLE IF NOT EXISTS projects (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      tech VARCHAR(255),
      github_url VARCHAR(500),
      live_url VARCHAR(500),
      image_url VARCHAR(500),
      featured BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Migrations for existing installs — safe to run on every start
  await ensureColumn(pool, "projects", "long_description", "long_description TEXT");
  await ensureColumn(pool, "projects", "video_url", "video_url VARCHAR(500)");
  await ensureColumn(pool, "projects", "code_snippet", "code_snippet TEXT");
  await ensureColumn(pool, "projects", "code_language", "code_language VARCHAR(50)");

  await pool.query(`
    CREATE TABLE IF NOT EXISTS project_images (
      id INT AUTO_INCREMENT PRIMARY KEY,
      project_id INT NOT NULL,
      image_url VARCHAR(500) NOT NULL,
      caption VARCHAR(255),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS messages (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(120) NOT NULL,
      email VARCHAR(255) NOT NULL,
      message TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS settings (
      k VARCHAR(64) PRIMARY KEY,
      v TEXT
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS credentials (
      id INT AUTO_INCREMENT PRIMARY KEY,
      type ENUM('certification','award') NOT NULL DEFAULT 'certification',
      title VARCHAR(255) NOT NULL,
      issuer VARCHAR(255),
      description TEXT,
      credential_url VARCHAR(500),
      image_url VARCHAR(500),
      issue_date VARCHAR(50),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  const [credRows] = await pool.query("SELECT COUNT(*) AS n FROM credentials");
  if (credRows[0].n === 0) {
    await pool.query(
      `INSERT INTO credentials (type, title, issuer, description, issue_date) VALUES
      ('certification', 'Cybersecurity Fundamentals', 'Google — Coursera', 'Professional certificate covering core cybersecurity concepts and practices.', 'In progress'),
      ('certification', 'Cloud Computing Fundamentals', 'Microsoft — Coursera', 'Professional certificate covering cloud infrastructure and services fundamentals.', 'In progress'),
      ('certification', 'IT Support Fundamentals', 'IBM — Coursera', 'Professional certificate covering IT support essentials.', 'In progress'),
      ('award', 'Design Your Future Workshop', NULL, 'Recognised for participation and achievement in the Design Your Future workshop.', NULL)`
    );
    console.log("Seeded credentials table from CV.");
  }

  const [rows] = await pool.query("SELECT COUNT(*) AS n FROM projects");
  if (rows[0].n === 0) {
    await pool.query(
      `INSERT INTO projects (title, description, tech, github_url, featured, long_description, code_language) VALUES
      ('Music Visualizer',
       'An interactive 2D/3D audio visualizer built in JavaScript with p5.js, mapping live sound data to dynamic animations.',
       'JavaScript, p5.js, Web Audio',
       'https://github.com/wikiahmd', TRUE,
       'Built as a university project, this visualizer analyses live audio with the Web Audio API and maps frequency and amplitude data onto animated 2D and 3D scenes rendered with p5.js. AI tools were used to accelerate development and debugging, resulting in a polished final build.',
       'javascript'),
      ('3D Modelling & Rendering',
       'A fully modelled, textured and lit 3D scene created in Blender, covering the complete pipeline.',
       'Blender, 3D Design',
       'https://github.com/wikiahmd', TRUE,
       'A personal project covering the complete Blender pipeline: modelling, UV unwrapping, texturing, shading, lighting and final rendering. It was a deep dive into how professional 3D scenes are put together from scratch.',
       NULL)`
    );
    console.log("Seeded projects table with CV projects.");
  }

  return pool;
}

export default await init();
