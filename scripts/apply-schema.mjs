// Applies supabase/schema.sql to the database in DATABASE_URL.
// Usage: npm run db:schema   (loads .env.local via node --env-file)
import { readFile } from "node:fs/promises";
import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set (expected in .env.local).");
  process.exit(1);
}

const sql = await readFile(new URL("../supabase/schema.sql", import.meta.url), "utf8");
const client = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: false } });

try {
  await client.connect();
  await client.query("begin");
  await client.query(sql);
  await client.query("commit");
  const { rows } = await client.query(`
    select c.relname as table, c.relrowsecurity as rls,
           (select count(*) from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname) as policies
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relname in ('promotions','medications','medical_services','announcements')
    order by 1`);
  console.table(rows);
  const bucket = await client.query("select id, public from storage.buckets where id = 'media'");
  console.log("Storage bucket:", bucket.rows);
  console.log("Schema applied.");
} catch (err) {
  await client.query("rollback").catch(() => {});
  console.error("Failed to apply schema:", err.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
