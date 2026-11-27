import fs from "fs";
import path from "path";
import mysql from "mysql2/promise";

function loadEnv() {
  for (const file of [".env.local", ".env"]) {
    const full = path.join(process.cwd(), file);
    if (fs.existsSync(full)) {
      const lines = fs.readFileSync(full, "utf8").split(/\r?\n/);
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) continue;
        const eq = trimmed.indexOf("=");
        if (eq > 0) {
          const key = trimmed.slice(0, eq).trim();
          const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
          if (!(key in process.env)) process.env[key] = val;
        }
      }
    }
  }
}

async function main() {
  loadEnv();
  const host = process.env.DB_HOST || "127.0.0.1";
  const port = Number(process.env.DB_PORT || 3306);
  const user = process.env.DB_USER || "root";
  const password = process.env.DB_PASSWORD || "";

  console.log(`Connecting to MySQL at ${host}:${port} as ${user}...`);
  const connection = await mysql.createConnection({
    host,
    port,
    user,
    password,
    multipleStatements: true,
  });

  try {
    const schemaPath = path.join(process.cwd(), "database", "migrations", "001_initial_schema.sql");
    const seedPath = path.join(process.cwd(), "database", "seeds", "001_initial_seed.sql");

    console.log("Applying schema: database/migrations/001_initial_schema.sql");
    await connection.query(fs.readFileSync(schemaPath, "utf8"));

    console.log("Applying initial seed: database/seeds/001_initial_seed.sql");
    await connection.query(fs.readFileSync(seedPath, "utf8"));

    console.log("Database `orion` initialized and seeded successfully.");
  } finally {
    await connection.end();
  }
}

main().catch((err) => {
  console.error("Database setup failed:", err.message);
  process.exit(1);
});
