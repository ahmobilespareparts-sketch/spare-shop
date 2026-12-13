// Local test server: runs the real worker with a SQLite stand-in for Cloudflare D1.
import { DatabaseSync } from "node:sqlite";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import worker from "../src/worker.js";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const dbFile = process.env.DBFILE || "/tmp/ss-dev.db";
const fresh = !fs.existsSync(dbFile);
const sq = new DatabaseSync(dbFile);
sq.exec("PRAGMA foreign_keys=ON");
if (fresh) sq.exec(fs.readFileSync(path.join(root, "schema.sql"), "utf8"));

const clean = (a) => a.map((x) => (x === undefined ? null : typeof x === "boolean" ? +x : x));
function stmt(sql, args = []) {
  return {
    bind: (...a) => stmt(sql, clean(a)),
    first: async () => sq.prepare(sql).get(...args) ?? null,
    all: async () => ({ results: sq.prepare(sql).all(...args) }),
    run: async () => { const r = sq.prepare(sql).run(...args); return { meta: { last_row_id: Number(r.lastInsertRowid), changes: r.changes } }; },
    _exec: () => sq.prepare(sql).run(...args),
  };
}
const DB = {
  prepare: (sql) => stmt(sql),
  batch: async (list) => {
    sq.exec("BEGIN");
    try { for (const s of list) s._exec(); sq.exec("COMMIT"); } catch (e) { sq.exec("ROLLBACK"); throw e; }
    return [];
  },
};
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".json": "application/json", ".webmanifest": "application/manifest+json" };
const ASSETS = {
  fetch: async (req) => {
    let p = new URL(req.url).pathname;
    if (p.endsWith("/")) p += "index.html";
    const f = path.join(root, "public", p);
    if (!f.startsWith(path.join(root, "public")) || !fs.existsSync(f)) return new Response("Not found", { status: 404 });
    return new Response(fs.readFileSync(f), { headers: { "content-type": types[path.extname(f)] || "application/octet-stream" } });
  },
};
const env = { DB, ASSETS };

http.createServer(async (nreq, nres) => {
  const chunks = [];
  for await (const c of nreq) chunks.push(c);
  const body = chunks.length ? Buffer.concat(chunks) : undefined;
  const req = new Request("https://localhost" + nreq.url, { method: nreq.method, headers: nreq.headers, body: nreq.method === "GET" || nreq.method === "HEAD" ? undefined : body });
  const res = await worker.fetch(req, env);
  const h = {};
  res.headers.forEach((v, k) => { h[k] = k === "set-cookie" ? v.replace("; Secure", "") : v; });
  nres.writeHead(res.status, h);
  nres.end(Buffer.from(await res.arrayBuffer()));
}).listen(process.env.PORT || 8787, () => console.log("dev server on http://localhost:" + (process.env.PORT || 8787)));
