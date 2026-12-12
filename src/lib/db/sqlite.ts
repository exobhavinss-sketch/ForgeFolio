import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { hashPassword } from "@/lib/security/crypto";

let dbInstance: DatabaseSync | null = null;

function resolveDbPath(): string {
  if (process.env.FOLIOFORGE_DB_PATH) {
    return path.resolve(process.env.FOLIOFORGE_DB_PATH);
  }
  if (process.env.VERCEL) {
    return path.join(os.tmpdir(), "folioforge.db");
  }
  return path.resolve(process.cwd(), "data", "folioforge.db");
}

function runMigrations(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const migrationsDir = path.resolve(process.cwd(), "db", "migrations");
  if (!fs.existsSync(migrationsDir)) {
    throw new Error(`Migrations directory not found: ${migrationsDir}`);
  }

  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  const checkStmt = db.prepare("SELECT 1 FROM schema_migrations WHERE version = ?");
  const insertStmt = db.prepare("INSERT INTO schema_migrations (version) VALUES (?)");

  for (const file of files) {
    const alreadyApplied = checkStmt.get(file);
    if (alreadyApplied) continue;

    const sql = fs.readFileSync(path.join(migrationsDir, file), "utf8");
    db.exec("BEGIN IMMEDIATE;");
    try {
      db.exec(sql);
      insertStmt.run(file);
      db.exec("COMMIT;");
    } catch (error) {
      db.exec("ROLLBACK;");
      throw error;
    }
  }
}

function ensureDefaultAdmin(db: DatabaseSync): void {
  const existingCount = db
    .prepare("SELECT COUNT(*) as count FROM admin_users")
    .get() as { count: number };
  if (existingCount.count > 0) return;

  const email = (process.env.ADMIN_EMAIL || "admin@folioforge.in").trim().toLowerCase();
  const password =
    process.env.ADMIN_PASSWORD ||
    (process.env.NODE_ENV === "production" ? "" : "FolioForge#Admin2026!");

  if (!password) {
    console.warn(
      "[FolioForge] ADMIN_PASSWORD is not set in production; no default admin user was seeded.",
    );
    return;
  }

  const passwordHash = hashPassword(password);
  db.prepare(
    "INSERT INTO admin_users (email, name, password_hash, role) VALUES (?, ?, ?, ?)",
  ).run(email, "FolioForge Admin", passwordHash, "super_admin");
}

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;

  const dbPath = resolveDbPath();
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });

  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA busy_timeout = 5000;");

  runMigrations(db);
  ensureDefaultAdmin(db);

  dbInstance = db;
  return dbInstance;
}

export function withTransaction<T>(fn: (db: DatabaseSync) => T): T {
  const db = getDb();
  db.exec("BEGIN IMMEDIATE;");
  try {
    const result = fn(db);
    db.exec("COMMIT;");
    return result;
  } catch (error) {
    db.exec("ROLLBACK;");
    throw error;
  }
}

export function resetDbInstanceForTests(): void {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}
