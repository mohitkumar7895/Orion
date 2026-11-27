import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import mysql from "mysql2/promise";
import readline from "readline";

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

function ask(rl: readline.Interface, prompt: string): Promise<string> {
  return new Promise((resolve) => rl.question(prompt, (ans) => resolve(ans.trim())));
}

async function main() {
  loadEnv();

  let fullName = process.env.ADMIN_INIT_NAME || "";
  let email = process.env.ADMIN_INIT_EMAIL || "";
  let password = process.env.ADMIN_INIT_PASSWORD || "";

  if (!fullName || !email || !password || process.argv.includes("--interactive")) {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    fullName = (await ask(rl, `Admin Full Name [${fullName || "Orion Admin"}]: `)) || fullName || "Orion Admin";
    email = (await ask(rl, `Admin Email [${email || "admin@orionone32.com"}]: `)) || email || "admin@orionone32.com";
    password = (await ask(rl, "Admin Password (min 12 chars, strong): ")) || password;
    rl.close();
  }

  if (password.length < 10) {
    console.error("Error: Admin password must be at least 10 characters long.");
    process.exit(1);
  }

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "orion",
  });

  try {
    const passwordHash = await bcrypt.hash(password, 12);

    const [existing] = await connection.execute<any[]>(
      "SELECT id FROM admin_users WHERE email = ? LIMIT 1",
      [email.toLowerCase()]
    );

    let userId: number;
    if (existing.length > 0) {
      userId = existing[0].id;
      await connection.execute(
        "UPDATE admin_users SET full_name = ?, password_hash = ?, status = 'active', failed_login_attempts = 0, locked_until = NULL WHERE id = ?",
        [fullName, passwordHash, userId]
      );
      console.log(`Updated existing admin user: ${email} (ID ${userId})`);
    } else {
      const [result] = await connection.execute<any>(
        "INSERT INTO admin_users (full_name, email, password_hash, status) VALUES (?, ?, ?, 'active')",
        [fullName, email.toLowerCase(), passwordHash]
      );
      userId = result.insertId;
      console.log(`Created Super Admin user: ${email} (ID ${userId})`);
    }

    const [roles] = await connection.execute<any[]>(
      "SELECT id FROM roles WHERE slug = 'admin' LIMIT 1"
    );
    if (roles.length > 0) {
      await connection.execute(
        "INSERT IGNORE INTO user_roles (user_id, role_id) VALUES (?, ?)",
        [userId, roles[0].id]
      );
    }

    console.log("Admin role assigned with full access. You can now sign in at /admin/login.");
  } finally {
    await connection.end();
  }
}

main().catch((err) => {
  console.error("Failed to create admin user:", err.message);
  process.exit(1);
});
