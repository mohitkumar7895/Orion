import fs from "fs";
import path from "path";
import mysql from "mysql2/promise";

const MIME_MAP: Record<string, { mime: string; type: "image" | "video" | "document" | "other" }> = {
  ".jpg": { mime: "image/jpeg", type: "image" },
  ".jpeg": { mime: "image/jpeg", type: "image" },
  ".png": { mime: "image/png", type: "image" },
  ".webp": { mime: "image/webp", type: "image" },
  ".avif": { mime: "image/avif", type: "image" },
  ".svg": { mime: "image/svg+xml", type: "image" },
  ".mp4": { mime: "video/mp4", type: "video" },
  ".webm": { mime: "video/webm", type: "video" },
  ".pdf": { mime: "application/pdf", type: "document" },
  ".txt": { mime: "text/plain", type: "document" },
};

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

function walkFiles(dir: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, out);
    } else if (entry.name !== ".gitkeep") {
      out.push(full);
    }
  }
  return out;
}

async function main() {
  loadEnv();
  const publicDir = path.join(process.cwd(), "public");
  const roots = [
    path.join(publicDir, "New folder"),
    path.join(publicDir, "photo orion"),
    path.join(publicDir, "images"),
    path.join(publicDir, "videos"),
    path.join(publicDir, "documents"),
  ];

  const files = roots.flatMap((r) => walkFiles(r));
  console.log(`Found ${files.length} assets across public/images, public/videos, public/documents.`);

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "orion",
  });

  let imported = 0;
  try {
    for (const fullPath of files) {
      const ext = path.extname(fullPath).toLowerCase();
      const meta = MIME_MAP[ext];
      if (!meta) continue;

      const relFromPublic = path.relative(publicDir, fullPath).replace(/\\/g, "/");
      const publicUrl = `/${relFromPublic.split("/").map(encodeURIComponent).join("/")}`;
      const segments = relFromPublic.split("/");
      const category = segments[0] === "photo orion" ? "official-orion" : segments.length >= 2 ? segments[1] : segments[0];
      const baseName = path.basename(fullPath, ext);
      const title = baseName.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
      const stat = fs.statSync(fullPath);
      const isPlaceholder = ext === ".svg" && relFromPublic.startsWith("images/") && !relFromPublic.includes("/logo/") ? 1 : 0;

      await connection.execute(
        `INSERT INTO media_library
          (title, file_name, file_path, public_url, storage_driver, media_type, mime_type, file_size, alt_text, category, is_placeholder)
         VALUES (?, ?, ?, ?, 'local', ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           file_size = VALUES(file_size),
           category = VALUES(category),
           is_placeholder = VALUES(is_placeholder)`,
        [
          title,
          path.basename(fullPath),
          `public/${relFromPublic}`,
          publicUrl,
          meta.type,
          meta.mime,
          stat.size,
          `Orion One32 — ${title}`,
          category,
          isPlaceholder,
        ]
      );
      imported++;
    }
    console.log(`Registered/updated ${imported} assets in media_library.`);
  } finally {
    await connection.end();
  }
}

main().catch((err) => {
  console.error("Media import failed:", err.message);
  process.exit(1);
});
