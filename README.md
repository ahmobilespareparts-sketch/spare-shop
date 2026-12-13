# Spare Shop v2

Mobile spare-parts shop manager + customer page. Runs free on Cloudflare Workers + D1.

- `/`      → staff app (login): Find, Sell, Add, Racks, Bulk add, Purchase, Customers, Enquiries, Accounts, Settings
- `/shop`  → public customer page: search parts by phone model, price, stock, WhatsApp

## Files
| File | What it is |
|---|---|
| `schema.sql` | Database tables. Run once in a NEW empty D1 database. |
| `src/worker.js` | Server / API |
| `public/index.html`, `public/app.js`, `public/app.css` | Staff app |
| `public/shop.html` | Customer page |
| `wrangler.toml` | Cloudflare settings — put your new database ID here |

## Bulk add CSV columns
`name, category, brand, models, rack, shelf, box, qty, purchase_price, selling_price, mrp, photo`
Photos named `box_166.jpg` are matched to box 166 automatically.

## Local test (optional)
`node dev/server.mjs` → http://localhost:8787
