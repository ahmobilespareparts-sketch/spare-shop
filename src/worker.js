// Spare Shop v2 — Cloudflare Worker (API) + static pages from /public
// Money is stored in paise (integer). ₹1 = 100.

const J = (d, s = 200, h = {}) =>
  new Response(JSON.stringify(d), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store", ...h } });
const P = (x) => Math.round((+x || 0) * 100);
const today = () => new Date(Date.now() + 198e5).toISOString().slice(0, 10); // IST date
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
const sha = async (s) => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
const pbk = async (pw, salt) => {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(salt), iterations: 100000 }, k, 256));
};
const t = (x) => String(x ?? "").trim();
const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
const MAX_PHOTO = 300000; // chars of base64 data URL (~220 KB image)

// Split "Oppo A53, A54 / A55s" into a clean list
const splitModels = (s) => [...new Set(String(s || "").split(/[,\n;|]+|\/(?!\s*\d+\s*g\b)/i).map((x) => x.trim()).filter(Boolean))];

const searchText = (p, cat, loc) => {
  const parts = [p.name, p.brand, cat, ...splitModels(p.models)];
  const toks = new Set();
  for (const x of parts) {
    if (!x) continue;
    toks.add(norm(x));
    for (const w of String(x).split(/\s+/)) if (w) toks.add(norm(w));
  }
  if (loc) {
    if (loc.box) toks.add("box" + norm(loc.box)), toks.add(norm(loc.box));
    if (loc.rack) toks.add("rack" + norm(loc.rack));
    if (loc.shelf) toks.add("shelf" + norm(loc.shelf));
  }
  toks.delete("");
  return " " + [...toks].join(" ") + " ";
};

const PRODUCT_COLS =
  "p.id,p.name,p.brand,p.models,p.qty,p.min_qty,p.cost,p.price,p.mrp,p.public,p.photo_v,p.category_id,c.name category,l.rack,l.shelf,l.box,p.location_id";
const PRODUCT_FROM = "FROM products p LEFT JOIN categories c ON c.id=p.category_id LEFT JOIN locations l ON l.id=p.location_id";

// Shop words that all mean a phone display. Searching any one of them finds the others too.
const DISPLAY_WORDS = ["display", "folder", "combo", "lcd"];
const sameWords = (w) => (DISPLAY_WORDS.includes(w.replace(/s$/, "")) ? DISPLAY_WORDS : [w]);

function whereSearch(q) {
  const words = String(q || "").split(/\s+/).map(norm).filter(Boolean).slice(0, 6).map(sameWords);
  return {
    s: words.map((g) => "(" + g.map(() => "p.search LIKE ?").join(" OR ") + ")").join(" AND ") || "1",
    a: words.flat().map((w) => "%" + w + "%"),
  };
}

async function login(db, un, pw) {
  const u = await db.prepare("SELECT * FROM users WHERE username=? AND active=1").bind(t(un).toLowerCase()).first();
  if (!u || (await pbk(pw || "", u.pass_salt)) !== u.pass_hash) throw Error("Wrong username or password");
  const tok = crypto.randomUUID() + crypto.randomUUID();
  const exp = new Date(Date.now() + 2592e6).toISOString().replace("T", " ").slice(0, 19);
  await db.prepare("INSERT INTO sessions VALUES(?,?,?)").bind(await sha(tok), u.id, exp).run();
  return J({ ok: 1 }, 200, { "set-cookie": `sid=${tok}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=2592000` });
}

async function makeUser(db, b, role) {
  const un = t(b.username).toLowerCase();
  if (!/^[a-z0-9._-]{3,30}$/.test(un)) throw Error("Username: 3–30 letters or numbers");
  if (String(b.password || "").length < 6) throw Error("Password must be 6+ characters");
  const s = crypto.randomUUID();
  await db.prepare("INSERT INTO users(username,full_name,pass_hash,pass_salt,role) VALUES(?,?,?,?,?)")
    .bind(un, t(b.name) || un, await pbk(b.password, s), s, role).run();
}

function photoResponse(row) {
  const m = row && String(row.data || "").match(/^data:(image\/[a-z+]+);base64,(.*)$/s);
  if (!m) return new Response("No photo", { status: 404 });
  const bin = atob(m[2]), buf = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
  return new Response(buf, { headers: { "content-type": m[1], "cache-control": "public, max-age=31536000, immutable" } });
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (!u.pathname.startsWith("/api/")) {
      if (u.pathname === "/shop" || u.pathname === "/shop/") return env.ASSETS.fetch(new Request(new URL("/shop.html", u), req));
      return env.ASSETS.fetch(req);
    }
    try {
      return await api(req, env, u);
    } catch (e) {
      let m = String(e.message || e).replace(/^D1_ERROR: /, "");
      if (/CHECK constraint/.test(m)) m = "Not enough stock, or a number is wrong";
      else if (/UNIQUE constraint/.test(m)) m = "This already exists";
      else if (/FOREIGN KEY/.test(m)) m = "A selected item is missing";
      return J({ error: m }, 400);
    }
  },
};

async function api(req, env, u) {
  const db = env.DB, p = u.pathname.slice(5), q = u.searchParams;
  const all = (s, ...a) => db.prepare(s).bind(...a).all().then((r) => r.results);
  const one = (s, ...a) => db.prepare(s).bind(...a).first();
  const run = (s, ...a) => db.prepare(s).bind(...a).run();
  const b = req.method === "POST" ? await req.json().catch(() => ({})) : {};
  const T = today();
  const settings = async () => Object.fromEntries((await all("SELECT key,value FROM settings")).map((r) => [r.key, r.value]));

  // ---------- PUBLIC (customer page) ----------
  if (p === "public/info") {
    const s = await settings();
    return J({ shop_name: s.shop_name, tagline: s.tagline, phone: s.phone, whatsapp: s.whatsapp, address: s.address,
      cats: await all("SELECT c.id,c.name FROM categories c WHERE EXISTS(SELECT 1 FROM products p WHERE p.category_id=c.id AND p.active=1 AND p.public=1) ORDER BY c.name") });
  }
  if (p === "public/search") {
    const s = await settings();
    const w = whereSearch(q.get("q"));
    if (!w.a.length && !q.get("cat")) return J([]);
    let sql = `SELECT p.id,p.name,p.brand,p.models,p.price,p.mrp,p.photo_v,c.name category,(p.qty>0) in_stock ${PRODUCT_FROM} WHERE p.active=1 AND p.public=1 AND ${w.s}`;
    const a = [...w.a];
    if (q.get("cat")) { sql += " AND p.category_id=?"; a.push(+q.get("cat")); }
    const rows = await all(sql + " ORDER BY (p.qty>0) DESC, p.name LIMIT 40", ...a);
    if (s.show_price !== "1") rows.forEach((r) => { r.price = null; r.mrp = null; });
    return J(rows);
  }
  if (p === "public/enquiry") {
    const ph = t(b.phone).replace(/[^\d+]/g, "");
    if (ph.length < 10 || ph.length > 15) throw Error("Please enter a valid phone number");
    await run("INSERT INTO enquiries(name,phone,message,product_id) VALUES(?,?,?,?)",
      t(b.name).slice(0, 60), ph, t(b.message).slice(0, 500), +b.product_id || null);
    return J({ ok: 1 });
  }
  let im = p.match(/^public\/img\/(\d+)$/);
  if (im) return photoResponse(await one("SELECT ph.data FROM photos ph JOIN products p ON p.id=ph.product_id WHERE p.id=? AND p.public=1 AND p.active=1", +im[1]));

  // ---------- LOGIN ----------
  const users = async () => (await one("SELECT COUNT(*) c FROM users")).c;
  if (p === "setup") {
    if (await users()) throw Error("Already set up");
    await makeUser(db, b, "admin");
    return login(db, b.username, b.password);
  }
  if (p === "login") return login(db, b.username, b.password);
  const ck = (req.headers.get("cookie") || "").match(/sid=([\w-]+)/);
  const U = ck ? await one("SELECT u.id,u.username,u.full_name,u.role FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>datetime('now') AND u.active=1", await sha(ck[1])) : null;
  if (p === "me") return J({ user: U, setup: U ? false : !(await users()), settings: U ? await settings() : null });
  if (!U) return J({ error: "Please log in again" }, 401);
  const admin = U.role === "admin";
  const A = () => { if (!admin) throw Error("Only the admin can do this"); };

  im = p.match(/^img\/(\d+)$/);
  if (im) return photoResponse(await one("SELECT data FROM photos WHERE product_id=?", +im[1]));

  // helpers needing db
  const catId = async (name) => {
    name = t(name); if (!name) return null;
    await run("INSERT OR IGNORE INTO categories(name) VALUES(?)", name);
    return (await one("SELECT id FROM categories WHERE name=? COLLATE NOCASE", name)).id;
  };
  const locId = async (rack, shelf, box) => {
    rack = t(rack); shelf = t(shelf); box = t(box);
    if (!rack && !shelf && !box) return null;
    await run("INSERT OR IGNORE INTO locations(rack,shelf,box) VALUES(?,?,?)", rack, shelf, box);
    return (await one("SELECT id FROM locations WHERE rack=? AND shelf=? AND box=?", rack, shelf, box)).id;
  };
  const reindex = async (id) => {
    const r = await one(`SELECT p.name,p.brand,p.models,c.name cat,l.rack,l.shelf,l.box ${PRODUCT_FROM} WHERE p.id=?`, id);
    if (r) await run("UPDATE products SET search=?,updated_at=datetime('now') WHERE id=?", searchText(r, r.cat, r), id);
  };
  const setPhoto = async (id, data) => {
    if (data === "keep" || data === undefined) return;
    if (!data) {
      await run("DELETE FROM photos WHERE product_id=?", id);
      await run("UPDATE products SET photo_v=0 WHERE id=?", id);
      return;
    }
    if (!/^data:image\/(jpeg|png|webp);base64,/.test(data)) throw Error("Photo must be JPG/PNG");
    if (data.length > MAX_PHOTO) throw Error("Photo is too big");
    await run("INSERT INTO photos(product_id,data) VALUES(?,?) ON CONFLICT(product_id) DO UPDATE SET data=excluded.data", id, data);
    await run("UPDATE products SET photo_v=? WHERE id=?", Date.now() % 1e9, id);
  };
  const strip = (rows) => { if (!admin) rows.forEach((r) => delete r.cost); return rows; };

  async function saveProduct(x) {
    if (!t(x.name)) throw Error("Product name is required");
    const cid = await catId(x.category || "Other");
    const lid = await locId(x.rack, x.shelf, x.box);
    const models = splitModels(x.models).join(", ");
    let id = +x.id;
    const vals = [t(x.name), cid, t(x.brand) || null, models || null, lid, Math.max(0, +x.min_qty || 0), P(x.price), P(x.mrp), x.public === false || x.public === 0 || x.public === "0" ? 0 : 1];
    if (id) {
      await run("UPDATE products SET name=?,category_id=?,brand=?,models=?,location_id=?,min_qty=?,price=?,mrp=?,public=? WHERE id=?", ...vals, id);
      if (admin && x.cost !== undefined && x.cost !== "") await run("UPDATE products SET cost=? WHERE id=?", P(x.cost), id);
    } else {
      const q0 = Math.max(0, Math.floor(+x.qty || 0));
      id = (await db.prepare("INSERT INTO products(name,category_id,brand,models,location_id,min_qty,price,mrp,public,cost,qty) VALUES(?,?,?,?,?,?,?,?,?,?,?)")
        .bind(...vals, P(x.cost), q0).run()).meta.last_row_id;
      if (q0) await run("INSERT INTO moves(product_id,change,reason,user_id) VALUES(?,?,?,?)", id, q0, "opening", U.id);
    }
    await reindex(id);
    await setPhoto(id, x.photo);
    return id;
  }

  switch (p) {
    case "logout":
      if (ck) await run("DELETE FROM sessions WHERE token_hash=?", await sha(ck[1]));
      return J({ ok: 1 }, 200, { "set-cookie": "sid=; Path=/; Max-Age=0" });

    case "home": {
      const mo = T.slice(0, 7) + "%";
      const a = await one(`SELECT (SELECT COUNT(*) FROM products WHERE active=1) items,(SELECT COALESCE(SUM(qty),0) FROM products WHERE active=1) units,
        (SELECT COUNT(*) FROM products WHERE active=1 AND qty<=min_qty) low,(SELECT COALESCE(SUM(total),0) FROM sales WHERE date=?) today,
        (SELECT COUNT(*) FROM sales WHERE date=?) bills,(SELECT COALESCE(SUM(total-cost_total),0) FROM sales WHERE date=?) profit,
        (SELECT COALESCE(SUM(total),0) FROM sales WHERE date LIKE ?) month,(SELECT COUNT(*) FROM enquiries WHERE done=0) enq,
        (SELECT COALESCE(SUM(qty*cost),0) FROM products WHERE active=1) stock_value`, T, T, T, mo);
      if (!admin) { delete a.profit; delete a.stock_value; }
      return J({ a, recent: await all("SELECT id,invoice,date,total FROM sales ORDER BY id DESC LIMIT 6"),
        low: await all(`SELECT ${PRODUCT_COLS} ${PRODUCT_FROM} WHERE p.active=1 AND p.qty<=p.min_qty ORDER BY p.qty,p.name LIMIT 8`).then(strip) });
    }

    case "find": {
      const w = whereSearch(q.get("q"));
      let s = `SELECT ${PRODUCT_COLS} ${PRODUCT_FROM} WHERE p.active=1 AND ${w.s}`;
      const a = [...w.a];
      if (q.get("cat")) { s += " AND p.category_id=?"; a.push(+q.get("cat")); }
      if (q.get("loc")) { s += " AND p.location_id=?"; a.push(+q.get("loc")); }
      if (q.get("low")) s += " AND p.qty<=p.min_qty";
      const first = norm((q.get("q") || "").split(/\s+/)[0] || "");
      s += " ORDER BY " + (first ? "(instr(p.search,' '||?||' ')>0) DESC," : "") + " (p.qty>0) DESC, p.name LIMIT ?";
      if (first) a.push(first);
      a.push(Math.min(+q.get("limit") || 50, 500));
      return J(strip(await all(s, ...a)));
    }
    case "product": {
      const r = await one(`SELECT ${PRODUCT_COLS} ${PRODUCT_FROM} WHERE p.id=? AND p.active=1`, +q.get("id"));
      if (!r) throw Error("Product not found");
      r.moves = await all("SELECT m.change,m.reason,m.ref,m.at,u.username FROM moves m LEFT JOIN users u ON u.id=m.user_id WHERE m.product_id=? ORDER BY m.id DESC LIMIT 20", r.id);
      return J(strip([r])[0]);
    }
    case "product/save":
      return J({ id: await saveProduct(b) });
    case "product/delete": {
      await run("UPDATE products SET active=0,search='' WHERE id=?", +b.id);
      return J({ ok: 1 });
    }
    case "product/adjust": {
      const ch = Math.trunc(+b.change);
      if (!ch) throw Error("Enter how many to add or remove");
      await db.batch([
        db.prepare("UPDATE products SET qty=qty+? WHERE id=?").bind(ch, +b.id),
        db.prepare("INSERT INTO moves(product_id,change,reason,ref,user_id) VALUES(?,?,?,?,?)").bind(+b.id, ch, "adjust", t(b.note).slice(0, 100) || null, U.id),
      ]);
      return J({ ok: 1 });
    }
    case "photo":
      await setPhoto(+b.id, b.photo || null);
      return J({ ok: 1 });
    case "photo/bybox": {
      const box = t(b.box);
      if (!box) throw Error("Box number missing");
      const ids = (await all("SELECT p.id FROM products p JOIN locations l ON l.id=p.location_id WHERE p.active=1 AND l.box=?", box)).map((r) => r.id);
      for (const id of ids) await setPhoto(id, b.photo);
      return J({ updated: ids.length });
    }
    // Update prices from a CSV: the app matches rows by name + box, then sends only product ids and new prices.
    case "pricelist":
      A();
      return J(await all(`SELECT p.id,p.name,l.rack,l.shelf,l.box,p.cost,p.price,p.mrp ${PRODUCT_FROM} WHERE p.active=1`));
    case "prices": {
      A();
      const rows = Array.isArray(b.rows) ? b.rows.slice(0, 200) : [];
      const ok = (v) => v === null || (Number.isSafeInteger(v) && v > 0);
      const list = rows.map((r) => ({ id: +r.id, cost: r.cost ?? null, price: r.price ?? null, mrp: r.mrp ?? null }));
      if (list.some((r) => !Number.isSafeInteger(r.id) || !ok(r.cost) || !ok(r.price) || !ok(r.mrp))) throw Error("A price is wrong");
      // null = keep the old price. Stock, name and box are never touched here.
      const r = await run(`UPDATE products SET cost=COALESCE(j.value->>'cost',cost),price=COALESCE(j.value->>'price',price),mrp=COALESCE(j.value->>'mrp',mrp),
        updated_at=datetime('now') FROM json_each(?) j WHERE products.id=j.value->>'id' AND products.active=1`, JSON.stringify(list));
      return J({ updated: r.meta.changes });
    }

    case "bulk": {
      const rows = Array.isArray(b.rows) ? b.rows.slice(0, 50) : [];
      const res = [];
      for (const r of rows) {
        try {
          const dup = await one("SELECT p.id FROM products p LEFT JOIN locations l ON l.id=p.location_id WHERE p.active=1 AND p.name=? AND COALESCE(l.box,'')=?", t(r.name), t(r.box));
          if (dup) { res.push({ ok: 1, id: dup.id, skipped: 1 }); continue; }
          res.push({ ok: 1, id: await saveProduct({ ...r, id: 0 }) });
        }
        catch (e) { res.push({ ok: 0, error: String(e.message || e) }); }
      }
      return J(res);
    }

    case "cats":
      return J(await all("SELECT c.id,c.name,(SELECT COUNT(*) FROM products p WHERE p.category_id=c.id AND p.active=1) n FROM categories c ORDER BY c.name"));
    case "racks":
      return J(await all(`SELECT l.id,l.rack,l.shelf,l.box,COUNT(p.id) items,COALESCE(SUM(p.qty),0) units,SUM(p.qty<=p.min_qty) low
        FROM locations l LEFT JOIN products p ON p.location_id=l.id AND p.active=1 GROUP BY l.id HAVING items>0
        ORDER BY l.rack, CAST(l.shelf AS INTEGER), l.shelf, CAST(l.box AS INTEGER), l.box`));

    case "sale": {
      const items = Array.isArray(b.items) ? b.items : [];
      if (!items.length) throw Error("Add at least one item");
      let total = 0, cost = 0;
      const lines = [];
      for (const i of items) {
        const qn = Math.floor(+i.qty);
        if (!(qn > 0)) throw Error("Enter a quantity");
        const pr = await one("SELECT id,name,qty,cost,price FROM products WHERE id=? AND active=1", +i.id);
        if (!pr) throw Error("Item not found");
        if (pr.qty < qn) throw Error(`Only ${pr.qty} of "${pr.name}" in stock`);
        const price = i.price === undefined || i.price === "" ? pr.price : P(i.price);
        total += qn * price; cost += qn * pr.cost;
        lines.push({ ...pr, qn, price });
      }
      total = Math.max(0, total - P(b.discount));
      let cust = +b.customer_id || null;
      if (!cust && t(b.customer_name)) {
        await run("INSERT OR IGNORE INTO parties(type,name,phone) VALUES('customer',?,?)", t(b.customer_name), t(b.customer_phone) || null);
        cust = (await one("SELECT id FROM parties WHERE type='customer' AND name=?", t(b.customer_name))).id;
      }
      const method = ["cash", "upi", "card", "credit"].includes(b.method) ? b.method : "cash";
      const paid = b.paid === "" || b.paid == null ? (method === "credit" ? 0 : total) : Math.min(P(b.paid), total);
      if (paid < total && !cust) throw Error("Choose a customer for credit / part payment");
      const inv = "INV-" + T.replace(/-/g, "").slice(2) + "-" + Date.now().toString(36).slice(-4).toUpperCase();
      const st = [db.prepare("INSERT INTO sales(invoice,date,customer_id,method,total,cost_total,paid,user_id) VALUES(?,?,?,?,?,?,?,?)").bind(inv, T, cust, method, total, cost, paid, U.id)];
      for (const l of lines) st.push(
        db.prepare("INSERT INTO sale_items(sale_id,product_id,name,qty,price,cost) VALUES((SELECT id FROM sales WHERE invoice=?),?,?,?,?,?)").bind(inv, l.id, l.name, l.qn, l.price, l.cost),
        db.prepare("UPDATE products SET qty=qty-? WHERE id=?").bind(l.qn, l.id),
        db.prepare("INSERT INTO moves(product_id,change,reason,ref,user_id) VALUES(?,?,?,?,?)").bind(l.id, -l.qn, "sale", inv, U.id));
      await db.batch(st);
      return J({ id: (await one("SELECT id FROM sales WHERE invoice=?", inv)).id, invoice: inv });
    }
    case "sales":
      return J(await all("SELECT s.id,s.invoice,s.date,s.total,s.paid,s.method,c.name customer FROM sales s LEFT JOIN parties c ON c.id=s.customer_id ORDER BY s.id DESC LIMIT 100"));
    case "invoice": {
      const s = await one("SELECT s.*,c.name customer,c.phone customer_phone FROM sales s LEFT JOIN parties c ON c.id=s.customer_id WHERE s.id=?", +q.get("id"));
      if (!s) throw Error("Bill not found");
      if (!admin) delete s.cost_total;
      return J({ s, items: await all("SELECT name,qty,price FROM sale_items WHERE sale_id=?", s.id), shop: await settings() });
    }

    case "purchase": {
      const items = Array.isArray(b.items) ? b.items : [];
      if (!items.length || !+b.supplier_id) throw Error("Choose a supplier and add at least one item");
      let total = 0;
      const lines = items.map((i) => {
        const qn = Math.floor(+i.qty), c = P(i.cost);
        if (!(qn > 0)) throw Error("Enter quantity for every item");
        total += qn * c;
        return { id: +i.id, qn, c };
      });
      const method = ["cash", "upi", "card", "credit"].includes(b.method) ? b.method : "cash";
      const paid = b.paid === "" || b.paid == null ? (method === "credit" ? 0 : total) : Math.min(P(b.paid), total);
      const ref = "PUR-" + Date.now().toString(36).toUpperCase();
      const st = [db.prepare("INSERT INTO purchases(invoice,date,supplier_id,method,total,paid,user_id) VALUES(?,?,?,?,?,?,?)").bind(t(b.invoice) || ref, b.date || T, +b.supplier_id, method, total, paid, U.id)];
      for (const l of lines) st.push(
        db.prepare("INSERT INTO purchase_items(purchase_id,product_id,qty,cost) VALUES((SELECT MAX(id) FROM purchases),?,?,?)").bind(l.id, l.qn, l.c),
        // weighted average cost
        db.prepare("UPDATE products SET cost=CASE WHEN qty+?>0 THEN (qty*cost+?*?)/(qty+?) ELSE ? END, qty=qty+? WHERE id=?").bind(l.qn, l.qn, l.c, l.qn, l.c, l.qn, l.id),
        db.prepare("INSERT INTO moves(product_id,change,reason,ref,user_id) VALUES(?,?,?,?,?)").bind(l.id, l.qn, "purchase", t(b.invoice) || ref, U.id));
      await db.batch(st);
      return J({ ok: 1 });
    }
    case "purchases":
      A();
      return J(await all("SELECT pu.id,pu.invoice,pu.date,pu.total,pu.paid,s.name supplier FROM purchases pu JOIN parties s ON s.id=pu.supplier_id ORDER BY pu.id DESC LIMIT 100"));

    case "parties": {
      const type = q.get("type") === "supplier" ? "supplier" : "customer";
      const due = type === "customer"
        ? "COALESCE((SELECT SUM(total-paid) FROM sales WHERE customer_id=x.id),0)-COALESCE((SELECT SUM(amount) FROM payments WHERE party_id=x.id),0)"
        : "COALESCE((SELECT SUM(total-paid) FROM purchases WHERE supplier_id=x.id),0)-COALESCE((SELECT SUM(amount) FROM payments WHERE party_id=x.id),0)";
      const spent = type === "customer" ? "COALESCE((SELECT SUM(total) FROM sales WHERE customer_id=x.id),0)" : "COALESCE((SELECT SUM(total) FROM purchases WHERE supplier_id=x.id),0)";
      return J(await all(`SELECT x.id,x.name,x.phone,${due} due,${spent} spent FROM parties x WHERE x.type=? ORDER BY due DESC, x.name`, type));
    }
    case "party": {
      if (!t(b.name)) throw Error("Name is required");
      const type = b.type === "supplier" ? "supplier" : "customer";
      if (+b.id) await run("UPDATE parties SET name=?,phone=? WHERE id=?", t(b.name), t(b.phone) || null, +b.id);
      else await run("INSERT INTO parties(type,name,phone) VALUES(?,?,?)", type, t(b.name), t(b.phone) || null);
      return J({ ok: 1 });
    }
    case "party/history": {
      const id = +q.get("id");
      const x = await one("SELECT * FROM parties WHERE id=?", id);
      if (!x) throw Error("Not found");
      const bills = x.type === "customer"
        ? await all("SELECT 'bill' kind,id,invoice ref,date,total,paid FROM sales WHERE customer_id=? ORDER BY id DESC LIMIT 50", id)
        : await all("SELECT 'bill' kind,id,invoice ref,date,total,paid FROM purchases WHERE supplier_id=? ORDER BY id DESC LIMIT 50", id);
      const pays = await all("SELECT 'payment' kind,id,method ref,date,amount total,amount paid FROM payments WHERE party_id=? ORDER BY id DESC LIMIT 50", id);
      return J({ party: x, rows: [...bills, ...pays].sort((m, n) => (m.date < n.date ? 1 : -1)) });
    }
    case "payment": {
      const a = P(b.amount);
      if (!(a > 0) || !+b.party_id) throw Error("Choose a person and amount");
      await run("INSERT INTO payments(date,party_id,amount,method,note,user_id) VALUES(?,?,?,?,?,?)", T, +b.party_id, a, b.method || "cash", t(b.note) || null, U.id);
      return J({ ok: 1 });
    }

    case "expense": {
      A();
      const a = P(b.amount);
      if (!(a > 0) || !t(b.category)) throw Error("Enter category and amount");
      await run("INSERT INTO expenses(date,category,amount,method,note,user_id) VALUES(?,?,?,?,?,?)", b.date || T, t(b.category), a, b.method || "cash", t(b.note) || null, U.id);
      return J({ ok: 1 });
    }
    case "accounts": {
      A();
      const months = await all(`WITH m(month) AS (SELECT DISTINCT substr(date,1,7) FROM sales UNION SELECT DISTINCT substr(date,1,7) FROM expenses UNION SELECT DISTINCT substr(date,1,7) FROM purchases)
        SELECT month,
          COALESCE((SELECT SUM(total) FROM sales WHERE substr(date,1,7)=m.month),0) sales,
          COALESCE((SELECT SUM(cost_total) FROM sales WHERE substr(date,1,7)=m.month),0) cogs,
          COALESCE((SELECT SUM(amount) FROM expenses WHERE substr(date,1,7)=m.month),0) expenses,
          COALESCE((SELECT SUM(total) FROM purchases WHERE substr(date,1,7)=m.month),0) purchases
        FROM m ORDER BY month DESC LIMIT 12`);
      const methods = await all("SELECT method,SUM(paid) amt FROM sales WHERE substr(date,1,7)=? GROUP BY method", T.slice(0, 7));
      const due = await one(`SELECT
        COALESCE((SELECT SUM(total-paid) FROM sales),0)-COALESCE((SELECT SUM(pa.amount) FROM payments pa JOIN parties x ON x.id=pa.party_id WHERE x.type='customer'),0) receivable,
        COALESCE((SELECT SUM(total-paid) FROM purchases),0)-COALESCE((SELECT SUM(pa.amount) FROM payments pa JOIN parties x ON x.id=pa.party_id WHERE x.type='supplier'),0) payable,
        (SELECT COALESCE(SUM(qty*cost),0) FROM products WHERE active=1) stock_value`);
      return J({ months, methods, due, expenses: await all("SELECT * FROM expenses ORDER BY id DESC LIMIT 30"),
        days: await all("SELECT date d,SUM(total) t,SUM(total-cost_total) pr FROM sales WHERE date>=date(?,'-13 days') GROUP BY date ORDER BY date", T) });
    }

    case "enquiries":
      return J(await all("SELECT e.*,p.name product FROM enquiries e LEFT JOIN products p ON p.id=e.product_id ORDER BY e.done, e.id DESC LIMIT 100"));
    case "enquiry/done":
      await run("UPDATE enquiries SET done=1 WHERE id=?", +b.id);
      return J({ ok: 1 });

    case "settings": {
      A();
      for (const k of ["shop_name", "tagline", "phone", "whatsapp", "address", "show_price"])
        if (b[k] !== undefined) await run("INSERT INTO settings VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", k, t(b[k]).slice(0, 200));
      return J(await settings());
    }
    case "users":
      A();
      return J(await all("SELECT id,username,full_name,role,active FROM users ORDER BY id"));
    case "user": {
      A();
      if (+b.id) {
        if (+b.id === U.id && (b.active === 0 || b.role === "staff")) throw Error("You can't remove your own admin access");
        await run("UPDATE users SET active=?,role=? WHERE id=?", b.active ? 1 : 0, b.role === "admin" ? "admin" : "staff", +b.id);
        if (!b.active) await run("DELETE FROM sessions WHERE user_id=?", +b.id);
      } else await makeUser(db, b, b.role === "admin" ? "admin" : "staff");
      return J({ ok: 1 });
    }
    case "password": {
      const me = await one("SELECT * FROM users WHERE id=?", U.id);
      if ((await pbk(b.old || "", me.pass_salt)) !== me.pass_hash) throw Error("Old password is wrong");
      if (String(b.password || "").length < 6) throw Error("New password must be 6+ characters");
      const s = crypto.randomUUID();
      await run("UPDATE users SET pass_hash=?,pass_salt=? WHERE id=?", await pbk(b.password, s), s, U.id);
      return J({ ok: 1 });
    }
    case "export": {
      A();
      const rows = await all(`SELECT p.name,c.name category,p.brand,p.models,l.rack,l.shelf,l.box,p.qty,p.min_qty,p.cost/100.0 purchase_price,p.price/100.0 selling_price,p.mrp/100.0 mrp ${PRODUCT_FROM} WHERE p.active=1 ORDER BY l.rack,l.box,p.name`);
      const k = ["name", "category", "brand", "models", "rack", "shelf", "box", "qty", "min_qty", "purchase_price", "selling_price", "mrp"];
      const csv = [k.join(","), ...rows.map((r) => k.map((c) => '"' + String(r[c] ?? "").replace(/"/g, '""') + '"').join(","))].join("\n");
      return new Response("﻿" + csv, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="spare-shop-products-${T}.csv"` } });
    }
  }
  return J({ error: "Not found" }, 404);
}
