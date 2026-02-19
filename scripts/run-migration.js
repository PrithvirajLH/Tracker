/**
 * Run the tracker_logs migration against your Supabase database from the project.
 * Requires SUPABASE_DB_URL in .env.local (from Supabase → Settings → Database → Connection string URI).
 * If your password has special characters (#, @, /, etc.), use SUPABASE_DB_PASSWORD and the template below instead.
 */
const { config } = require("dotenv");
const path = require("path");
const fs = require("fs");
const { Client } = require("pg");

// Load .env.local from project root
config({ path: path.join(__dirname, "..", ".env.local") });

function getConnectionString() {
  let url = (process.env.SUPABASE_DB_URL || "").trim().replace(/^["']|["']$/g, "");
  if (!url) {
    console.error(
      "Missing SUPABASE_DB_URL. Add it to .env.local from Supabase Dashboard → Settings → Database → Connection string (URI)."
    );
    process.exit(1);
  }

  // If password is in a separate var (for special chars like #, @), replace placeholder in URL
  const password = process.env.SUPABASE_DB_PASSWORD;
  if (password != null && password !== "") {
    const encoded = encodeURIComponent(password);
    if (url.includes("[YOUR-PASSWORD]")) {
      url = url.replace("[YOUR-PASSWORD]", encoded);
    } else if (url.includes("[password]")) {
      url = url.replace("[password]", encoded);
    } else {
      console.error(
        "SUPABASE_DB_PASSWORD is set but SUPABASE_DB_URL has no [YOUR-PASSWORD] placeholder. " +
          "Put [YOUR-PASSWORD] in the URL where the password goes."
      );
      process.exit(1);
    }
  }

  return url;
}

async function run() {
  const migrationsDir = path.join(__dirname, "..", "supabase", "migrations");
  const files = fs.readdirSync(migrationsDir).filter((f) => f.endsWith(".sql")).sort();
  if (files.length === 0) {
    console.error("No migration files found.");
    process.exit(1);
  }

  let connectionString;
  try {
    connectionString = getConnectionString();
  } catch (e) {
    process.exit(1);
  }

  const client = new Client({ connectionString });
  try {
    await client.connect();
    for (const file of files) {
      const sql = fs.readFileSync(path.join(migrationsDir, file), "utf8");
      await client.query(sql);
      console.log("Applied:", file);
    }
    console.log("Migrations applied successfully.");
  } catch (err) {
    if (err.code === "ERR_INVALID_URL" || err.message?.includes("Invalid URL")) {
      console.error(
        "Invalid SUPABASE_DB_URL. If your password contains #, @, / or other special characters,\n" +
          "use SUPABASE_DB_PASSWORD=yourpassword in .env.local and set SUPABASE_DB_URL to the URI\n" +
          "with the password replaced by [YOUR-PASSWORD], or encode the password (# → %23, @ → %40)."
      );
    } else {
      console.error("Migration failed:", err.message);
    }
    process.exit(1);
  } finally {
    await client.end();
  }
}

run();
