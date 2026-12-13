const J=(d,s=200,h={})=>new Response(JSON.stringify(d),{status:s,headers:{'content-type':'application/json',...h}});
const P=x=>Math.round((+x||0)*100),today=()=>new Date(Date.now()+19800000).toISOString().slice(0,10);
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const sha=async s=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
const pbk=async(pw,salt)=>{const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveBits']);return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(salt),iterations:100000},k,256))};
const AC=m=>({cash:'1000',upi:'1010',card:'1020'}[m]||'1000');
const L=(db,d,t,m,ls)=>{if(ls.reduce((a,l)=>a+l[1]-l[2],0))throw Error('Ledger not balanced');return ls.filter(l=>l[1]||l[2]).map(l=>db.prepare('INSERT INTO ledger_entries(entry_date,ref_type,memo,account_code,debit,credit) VALUES(?,?,?,?,?,?)').bind(d,t,m,l[0],l[1],l[2]))};
const UP='INSERT INTO stock_locations(product_id,location_id,qty) VALUES(?,?,?) ON CONFLICT(product_id,location_id) DO UPDATE SET qty=qty+excluded.qty';
const MV='INSERT INTO stock_movements(product_id,from_location,to_location,qty,kind,user_id) VALUES(?,?,?,?,?,?)';
const TXT="(p.name||' '||COALESCE(p.brand,'')||' '||COALESCE(p.mobile_model,'')||' '||COALESCE(p.compatible_models,'')||' '||COALESCE(p.size,'')||' '||COALESCE(p.quality,'')||' '||COALESCE(p.variant,'')||' '||COALESCE(p.connector_type,''))";
const LOC="EXISTS(SELECT 1 FROM stock_locations x JOIN location_paths l ON l.location_id=x.location_id WHERE x.product_id=p.id AND x.qty>0 AND (' '||l.rack||' '||l.shelf||' '||l.drawer||' '||l.box||' ') LIKE ?)";
const NT="REPLACE(REPLACE(REPLACE(LOWER("+TXT+"),' ',''),'-',''),'.','')";
const nz=x=>x.toLowerCase().replace(/[\s\-_.]/g,'');
const W=q=>{const w=q.split(/\s+/).filter(x=>x&&!/^(rack|shelf|drawer|box)$/i.test(x));return{w,s:w.map(()=>`(${TXT} LIKE ? OR ${LOC} OR ${NT} LIKE ? OR p.barcode=? OR p.product_code=?)`).join(' AND ')||'1',a:w.flatMap(x=>['%'+x+'%','% '+x+' %','%'+nz(x)+'%',x,x])}};
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function score(p,ws){const hay=(p.name+' '+(p.brand||'')+' '+(p.mobile_model||'')).toLowerCase(),comp=(p.compatible_models||'').toLowerCase(),loc=(p.loc||'').toLowerCase();let t=0;
for(const x of ws){const w=x.toLowerCase(),r=new RegExp('(?<![a-z0-9])'+esc(w)+'(?![a-z0-9])'),n=new RegExp('(?<![0-9])'+esc(w)+'(?![0-9])');
t+=r.test(hay)?0:(new RegExp('(?<![a-z0-9])box[^a-z0-9]*'+esc(w)+'(?![a-z0-9])').test(loc)||r.test(loc))?0:n.test(hay)?1:r.test(comp)?2:n.test(comp)?2:3}
return t}
const TYPES=['lcd','oled','led','amoled','incell','tft'];
const PF=['name','category_id','brand','mobile_model','compatible_models','quality','variant','size','connector_type','product_code','barcode','description','image_key'],PN=['purchase_price','mrp','selling_price'];
const PC=[...PF,...PN,'min_qty'],pv=b=>[...PF.map(k=>b[k]===''||b[k]==null?null:b[k]),...PN.map(k=>P(b[k])),+b.min_qty||0];
const EXP={Rent:'6000',Electricity:'6010',Salary:'6020',Transport:'6030','Food & misc':'6040',Other:'6090'};
const SD="SELECT s.id,s.name,COALESCE((SELECT SUM(total-paid) FROM purchases WHERE supplier_id=s.id),0)-COALESCE((SELECT SUM(amount) FROM payments WHERE supplier_id=s.id AND kind='supplier_payment'),0) due FROM suppliers s";
const CD="SELECT c.id,c.name,COALESCE((SELECT SUM(total-paid) FROM sales WHERE customer_id=c.id),0)-COALESCE((SELECT SUM(amount) FROM payments WHERE customer_id=c.id AND kind='customer_receipt'),0) due FROM customers c";
const EX={stock:"SELECT p.id,c.name category,p.name,p.brand,p.mobile_model,p.size,p.quality,p.variant,p.connector_type,p.stock_qty,p.min_qty,p.purchase_price/100.0 cost,p.selling_price/100.0 price FROM products p JOIN categories c ON c.id=p.category_id WHERE p.active=1 ORDER BY c.name,p.name",
rack:"SELECT l.rack,l.shelf,l.drawer,l.box,p.name,x.qty FROM stock_locations x JOIN products p ON p.id=x.product_id JOIN location_paths l ON l.location_id=x.location_id WHERE x.qty>0 ORDER BY l.rack,l.shelf,l.drawer,l.box",
lowstock:"SELECT name,stock_qty,min_qty FROM low_stock",
purchases:"SELECT p.purchase_date date,p.invoice_no,s.name supplier,p.payment_method,p.total/100.0 total,p.paid/100.0 paid FROM purchases p JOIN suppliers s ON s.id=p.supplier_id ORDER BY p.id DESC",
sales:"SELECT s.sale_date date,s.invoice_no,COALESCE(c.name,'') customer,s.payment_method,s.total/100.0 total,s.cogs/100.0 cost,(s.total-s.cogs)/100.0 profit,s.paid/100.0 paid FROM sales s LEFT JOIN customers c ON c.id=s.customer_id ORDER BY s.id DESC",
expenses:"SELECT expense_date date,category,amount/100.0 amount,method,note FROM expenses ORDER BY id DESC",
suppliers:"SELECT name,due/100.0 due_rupees FROM ("+SD+") ORDER BY due DESC",customers:"SELECT name,due/100.0 due_rupees FROM ("+CD+") ORDER BY due DESC"};
const CSV=r=>{if(!r.length)return'No data';const k=Object.keys(r[0]);return[k.join(','),...r.map(x=>k.map(c=>'"'+String(x[c]??'').replace(/"/g,'""')+'"').join(','))].join('\n')};
const mk=async(db,b,role)=>{const un=String(b.username||'').trim().toLowerCase();if(!un||String(b.password||'').length<6)throw Error('Username needed and password must be 6+ characters');const s=crypto.randomUUID();await db.prepare('INSERT INTO users(username,full_name,pass_hash,pass_salt,role) VALUES(?,?,?,?,?)').bind(un,b.name||un,await pbk(b.password,s),s,role).run()};
async function login(db,un,pw){const u=await db.prepare('SELECT * FROM users WHERE username=? AND active=1').bind(String(un||'').trim().toLowerCase()).first();
if(!u||await pbk(pw||'',u.pass_salt)!==u.pass_hash)throw Error('Wrong username or password');
const tok=crypto.randomUUID()+crypto.randomUUID();await db.prepare('INSERT INTO sessions VALUES(?,?,?)').bind(await sha(tok),u.id,new Date(Date.now()+2592e6).toISOString().replace('T',' ').slice(0,19)).run();
return J({ok:1},200,{'set-cookie':`sid=${tok}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=2592000`})}
export default{async fetch(req,env){const u=new URL(req.url);if(!u.pathname.startsWith('/api/'))return env.ASSETS.fetch(req);
try{return await api(req,env,u)}catch(e){let m=String(e.message||e).replace('D1_ERROR: ','');
if(/CHECK constraint/.test(m))m='Not enough stock, or a number is invalid';else if(/UNIQUE constraint/.test(m))m='This already exists (duplicate product, code, invoice or name)';else if(/FOREIGN KEY/.test(m))m='A selected item is missing';
return J({error:m},400)}}};
async function api(req,env,u){const db=env.DB,p=u.pathname.slice(5),q=u.searchParams;
const all=(s,...a)=>db.prepare(s).bind(...a).all().then(r=>r.results),one=(s,...a)=>db.prepare(s).bind(...a).first();
const b=req.method==='POST'?await req.json().catch(()=>({})):{};
const nu=async()=>(await one('SELECT COUNT(*) c FROM users')).c;
if(p==='setup'){if(await nu())throw Error('Already set up');await mk(db,b,'admin');return login(db,b.username,b.password)}
if(p==='login')return login(db,b.username,b.password);
const ck=(req.headers.get('cookie')||'').match(/sid=([\w-]+)/);
const U=ck?await one("SELECT u.id,u.username,u.full_name,u.role FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>datetime('now') AND u.active=1",await sha(ck[1])):null;
if(p==='me')return J({user:U,setup:U?false:!(await nu())});
if(!U)return J({error:'Please log in again'},401);
const A=()=>{if(U.role!=='admin')throw Error('Only the admin can do this')};
const T=today();
switch(p){
case 'logout':await db.prepare('DELETE FROM sessions WHERE token_hash=?').bind(await sha(ck[1])).run();return J({ok:1},200,{'set-cookie':'sid=; Path=/; Max-Age=0'});
case 'dashboard':{const mo=T.slice(0,7)+'%';
const a=await one('SELECT (SELECT COUNT(*) FROM products WHERE active=1) items,(SELECT COALESCE(SUM(stock_qty),0) FROM products WHERE active=1) qty,(SELECT COALESCE(SUM(qty_remaining*unit_cost),0) FROM stock_batches) inv,(SELECT COALESCE(SUM(total),0) FROM sales WHERE sale_date=?) ts,(SELECT COALESCE(SUM(total-cogs),0) FROM sales WHERE sale_date=?) tp,(SELECT COALESCE(SUM(total),0) FROM sales WHERE sale_date LIKE ?) ms,(SELECT COALESCE(SUM(total-cogs),0) FROM sales WHERE sale_date LIKE ?) mp,(SELECT COUNT(*) FROM products WHERE active=1 AND stock_qty=0) oos',T,T,mo,mo);
return J({a,low:await all('SELECT name,stock_qty,min_qty FROM low_stock ORDER BY stock_qty LIMIT 15'),
best:await all('SELECT p.name,SUM(i.qty) q FROM sale_items i JOIN products p ON p.id=i.product_id GROUP BY p.id ORDER BY q DESC LIMIT 5'),
days:await all("SELECT sale_date d,SUM(total) t FROM sales WHERE sale_date>=date(?,'-6 days') GROUP BY 1 ORDER BY 1",T),
rs:await all('SELECT invoice_no,sale_date,total FROM sales ORDER BY id DESC LIMIT 5'),
rp:await all('SELECT p.invoice_no,p.purchase_date,p.total,s.name sup FROM purchases p JOIN suppliers s ON s.id=p.supplier_id ORDER BY p.id DESC LIMIT 5'),
mv:await all('SELECT m.kind,m.qty,m.created_at,p.name FROM stock_movements m JOIN products p ON p.id=m.product_id ORDER BY m.id DESC LIMIT 5')})}
case 'find':{const w=W(q.get('q')||'');let s=w.s;const a=[...w.a];
if(q.get('rack')){s+=' AND EXISTS(SELECT 1 FROM stock_locations x JOIN location_paths l ON l.location_id=x.location_id WHERE x.product_id=p.id AND x.qty>0 AND l.rack=?'+(q.get('shelf')?' AND l.shelf=?':'')+')';a.push(q.get('rack'));if(q.get('shelf'))a.push(q.get('shelf'))}
if(q.get('cat')){s+=' AND p.category_id=?';a.push(+q.get('cat'))}if(q.get('low'))s+=' AND p.stock_qty<=p.min_qty';
const ty=(q.get('type')||'').toLowerCase();if(TYPES.includes(ty)){s+=" AND LOWER(COALESCE(p.quality,'')||' '||p.name||' '||COALESCE(p.variant,'')) LIKE ?";a.push('%'+ty+'%')}
let rows=await all(`SELECT p.id,p.name,p.category_id,p.brand,p.mobile_model,p.compatible_models,p.quality,p.variant,p.size,p.connector_type,p.product_code,p.barcode,p.purchase_price,p.mrp,p.selling_price,p.stock_qty,p.min_qty,p.description,(p.image_key IS NOT NULL AND p.image_key<>'') has_img,c.name cat,(SELECT GROUP_CONCAT(l.path||' — qty '||x.qty,char(10)) FROM stock_locations x JOIN location_paths l ON l.location_id=x.location_id WHERE x.product_id=p.id AND x.qty>0) loc FROM products p JOIN categories c ON c.id=p.category_id WHERE p.active=1 AND ${s} ORDER BY p.name LIMIT 400`,...a);
if(ty)rows=rows.filter(p=>new RegExp('(?<![a-z0-9])'+ty+'(?![a-z0-9])','i').test((p.quality||'')+' '+p.name+' '+(p.variant||'')));
if(w.w.length){rows.forEach(p=>p.sc=score(p,w.w));const best=Math.min(...rows.map(p=>p.sc));if(best<3)rows=rows.filter(p=>p.sc<3);rows.sort((x,y)=>x.sc-y.sc||x.name.localeCompare(y.name))}
return J(rows.slice(0,60))}
case 'img':{const r=await one('SELECT image_key k FROM products WHERE id=?',+q.get('id')),m=r&&String(r.k||'').match(/^data:([\w\/+.-]+);base64,(.+)$/);if(!m)return new Response('',{status:404});const bin=atob(m[2]),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Response(u,{headers:{'content-type':m[1],'cache-control':'private, max-age=604800'}})}
case 'prodone':return J(await one('SELECT * FROM products WHERE id=?',+q.get('id')));
case 'clearall':{A();if(b.confirm!=='DELETE ALL PRODUCTS')throw Error('Confirmation text did not match');
await db.batch([db.prepare('DELETE FROM stock_locations'),db.prepare('UPDATE stock_batches SET qty_remaining=0'),db.prepare("UPDATE products SET active=0,stock_qty=0,product_code=NULL,barcode=NULL"),db.prepare('DELETE FROM notifications')]);return J({ok:1})}
case 'stock':{const w=W(q.get('q')||'');return J(await all(`SELECT p.id pid,p.name,p.size,p.quality,p.variant,p.selling_price,p.mrp,x.location_id,x.qty,l.path FROM stock_locations x JOIN products p ON p.id=x.product_id JOIN location_paths l ON l.location_id=x.location_id WHERE x.qty>0 AND p.active=1 AND ${w.s} LIMIT 30`,...w.a))}
case 'product':{if(!b.name||!b.category_id)throw Error('Name and category are required');if((b.image_key||'').length>90000)throw Error('Photo is too big');
let id=+b.id;if(id)await db.prepare('UPDATE products SET '+PC.map(c=>c+'=?').join(',')+' WHERE id=?').bind(...pv(b),id).run();
else{id=(await db.prepare('INSERT INTO products('+PC.join(',')+') VALUES('+PC.map(()=>'?').join(',')+')').bind(...pv(b)).run()).meta.last_row_id;
const oq=+b.open_qty,lc=+b.location_id;if(oq>0&&lc){const c=P(b.purchase_price);await db.batch([db.prepare('INSERT INTO stock_batches(product_id,received_on,qty_in,qty_remaining,unit_cost,source) VALUES(?,?,?,?,?,?)').bind(id,T,oq,oq,c,'opening'),db.prepare(UP).bind(id,lc,oq),db.prepare('UPDATE products SET stock_qty=stock_qty+? WHERE id=?').bind(oq,id),db.prepare(MV).bind(id,null,lc,oq,'opening',U.id),...L(db,T,'opening','Opening stock',[['1200',oq*c,0],['3000',0,oq*c]])])}}
return J({id})}
case 'delprod':{const r=await one('SELECT stock_qty FROM products WHERE id=?',+b.id);if(r.stock_qty>0)throw Error('Product still has stock. Sell or move it first.');await db.prepare('UPDATE products SET active=0,product_code=NULL,barcode=NULL WHERE id=?').bind(+b.id).run();return J({ok:1})}
case 'readbox':{const im=String(b.image||'');if(!im.startsWith('data:image/'))throw Error('No photo');if(!env.AI)throw Error('AI is not turned on: add [ai] binding in wrangler.toml and deploy again');
const prompt='This photo shows a handwritten label on a mobile phone spare-part box. Read it. List every phone model name written (for example "Poco X2") and the box number, which is usually the number drawn inside a rectangle. Reply with ONLY this JSON and nothing else: {"models":["model 1","model 2"],"box":"number"}';
const M='@cf/meta/llama-3.2-11b-vision-instruct',run=()=>env.AI.run(M,{messages:[{role:'user',content:[{type:'text',text:prompt},{type:'image_url',image_url:{url:im}}]}],max_tokens:300});
let o;try{o=await run()}catch(e){if(/agree|licen|5016/i.test(String(e&&e.message))){await env.AI.run(M,{prompt:'agree'});o=await run()}else throw e}
let t=o&&o.response!==undefined?o.response:o,r={};if(t&&typeof t==='object')r=t;else{const m=String(t).match(/\{[\s\S]*\}/);try{r=JSON.parse(m?m[0]:'{}')}catch(e){}}
return J({models:(Array.isArray(r.models)?r.models:[]).map(x=>String(x).trim()).filter(Boolean).slice(0,12),box:String(r.box||'').replace(/[^0-9A-Za-z-]/g,'').slice(0,20)})}
case 'cats':return J(await all('SELECT * FROM categories ORDER BY id'));
case 'cat':await db.prepare('INSERT INTO categories(name,is_custom) VALUES(?,1)').bind(String(b.name).trim()).run();return J({ok:1});
case 'suppliers':return J(await all('SELECT * FROM suppliers ORDER BY name'));
case 'supplier':await db.prepare('INSERT INTO suppliers(name,phone) VALUES(?,?)').bind(String(b.name).trim(),b.phone||null).run();return J({ok:1});
case 'customers':return J(await all('SELECT * FROM customers ORDER BY name'));
case 'customer':await db.prepare('INSERT INTO customers(name,phone) VALUES(?,?)').bind(String(b.name).trim(),b.phone||null).run();return J({ok:1});
case 'locs':return J(await all('SELECT * FROM location_paths ORDER BY rack,shelf,drawer,box'));
case 'loc':{const g=async(t,c,v,pc,pv)=>{const a=pc?[pv,v]:[v];await db.prepare(`INSERT OR IGNORE INTO ${t}(${pc?pc+',':''}${c}) VALUES(${pc?'?,':''}?)`).bind(...a).run();return(await one(`SELECT id FROM ${t} WHERE ${pc?pc+'=? AND ':''}${c}=?`,...a)).id};
const t=x=>String(x||'').trim();if(!t(b.rack)||!t(b.shelf)||!t(b.drawer)||!t(b.box))throw Error('Fill rack, shelf, drawer and box');
const r=await g('racks','code',t(b.rack)),s=await g('shelves','no',t(b.shelf),'rack_id',r),d=await g('drawers','no',t(b.drawer),'shelf_id',s);return J({id:await g('boxes','no',t(b.box),'drawer_id',d)})}
case 'purchase':{const t=b.date||T;if(!b.items?.length||!+b.supplier_id)throw Error('Choose a supplier and add at least one item');let tot=0;
const it=b.items.map(i=>{const q=+i.qty,c=P(i.cost),d=P(i.discount),x=P(i.tax),l=q*c-d+x;if(!+i.pid||!+i.loc||!(q>0))throw Error('Choose quantity and rack location for every item');tot+=l;return{pid:+i.pid,loc:+i.loc,q,c,d,x,l}});
const paid=b.paid===''||b.paid==null?(b.method==='credit'?0:tot):P(b.paid);if(paid>tot)throw Error('Paid amount is more than the total');
const sup=+b.supplier_id,inv=(b.invoice_no||'').trim()||'P'+Date.now().toString(36).toUpperCase();
const st=[db.prepare('INSERT INTO purchases(supplier_id,invoice_no,purchase_date,payment_method,total,paid,user_id) VALUES(?,?,?,?,?,?,?)').bind(sup,inv,t,b.method,tot,paid,U.id)];
it.forEach(i=>st.push(db.prepare('INSERT INTO purchase_items(purchase_id,product_id,location_id,qty,unit_cost,discount,tax,line_total) VALUES((SELECT id FROM purchases WHERE supplier_id=? AND invoice_no=?),?,?,?,?,?,?,?)').bind(sup,inv,i.pid,i.loc,i.q,i.c,i.d,i.x,i.l),
db.prepare('INSERT INTO stock_batches(product_id,received_on,qty_in,qty_remaining,unit_cost,source) VALUES(?,?,?,?,?,?)').bind(i.pid,t,i.q,i.q,Math.round(i.l/i.q),'purchase'),
db.prepare(UP).bind(i.pid,i.loc,i.q),db.prepare('UPDATE products SET stock_qty=stock_qty+?,purchase_price=? WHERE id=?').bind(i.q,i.c,i.pid),db.prepare(MV).bind(i.pid,null,i.loc,i.q,'purchase',U.id)));
st.push(...L(db,t,'purchase','Purchase '+inv,[['1200',tot,0],[AC(b.method),0,paid],['2000',0,tot-paid]]));
await db.batch(st);return J({ok:1})}
case 'sale':{const t=b.date||T,inv=(b.invoice_no||'').trim()||'INV-'+Date.now().toString(36).toUpperCase();if(!b.items?.length)throw Error('Add at least one item');
const st=[],ln=[];let tot=0,cogs=0;
for(const i of b.items){const q=+i.qty,pid=+i.pid,loc=+i.loc;if(!(q>0))throw Error('Enter a quantity');
const h=await one('SELECT qty FROM stock_locations WHERE product_id=? AND location_id=?',pid,loc);if(!h||h.qty<q)throw Error('Only '+(h?h.qty:0)+' available at that location');
const lt=q*P(i.price)-P(i.discount);let need=q,cost=0;
for(const x of await all('SELECT id,qty_remaining r,unit_cost c FROM stock_batches WHERE product_id=? AND qty_remaining>0 ORDER BY received_on,id',pid)){if(!need)break;const k=Math.min(x.r,need);st.push(db.prepare('UPDATE stock_batches SET qty_remaining=qty_remaining-? WHERE id=?').bind(k,x.id));cost+=k*x.c;need-=k}
if(need)throw Error('Cost record missing for an item. Add that stock through Purchase or Opening stock.');
tot+=lt;cogs+=cost;ln.push({pid,loc,q,mrp:P(i.mrp),pr:P(i.price),d:P(i.discount),lt,cost})}
const paid=b.paid===''||b.paid==null?(b.method==='credit'?0:tot):P(b.paid);if(paid>tot)throw Error('Paid amount is more than the total');
const cu=+b.customer_id||null;if(paid<tot&&!cu)throw Error('Choose a customer for credit / part payment');
st.unshift(db.prepare('INSERT INTO sales(invoice_no,sale_date,customer_id,payment_method,total,cogs,paid,user_id) VALUES(?,?,?,?,?,?,?,?)').bind(inv,t,cu,b.method,tot,cogs,paid,U.id));
ln.forEach(i=>st.push(db.prepare('INSERT INTO sale_items(sale_id,product_id,location_id,qty,mrp,unit_price,discount,line_total,cost_total) VALUES((SELECT id FROM sales WHERE invoice_no=?),?,?,?,?,?,?,?,?)').bind(inv,i.pid,i.loc,i.q,i.mrp,i.pr,i.d,i.lt,i.cost),
db.prepare('UPDATE stock_locations SET qty=qty-? WHERE product_id=? AND location_id=?').bind(i.q,i.pid,i.loc),db.prepare('UPDATE products SET stock_qty=stock_qty-? WHERE id=?').bind(i.q,i.pid),db.prepare(MV).bind(i.pid,i.loc,null,i.q,'sale',U.id)));
st.push(...L(db,t,'sale','Sale '+inv,[[AC(b.method),paid,0],['1100',tot-paid,0],['4000',0,tot]]),...L(db,t,'cogs','COGS '+inv,[['5000',cogs,0],['1200',0,cogs]]));
await db.batch(st);return J({id:(await one('SELECT id FROM sales WHERE invoice_no=?',inv)).id})}
case 'invoice':{const s=await one('SELECT s.*,c.name customer FROM sales s LEFT JOIN customers c ON c.id=s.customer_id WHERE s.id=?',+q.get('id'));return J({s,items:await all('SELECT i.*,p.name FROM sale_items i JOIN products p ON p.id=i.product_id WHERE i.sale_id=?',s.id)})}
case 'transfer':{const n=+b.qty,pid=+b.pid,f=+b.from,t=+b.to;if(!(n>0)||!t||f===t)throw Error('Choose a different destination and a quantity');
await db.batch([db.prepare('UPDATE stock_locations SET qty=qty-? WHERE product_id=? AND location_id=?').bind(n,pid,f),db.prepare(UP).bind(pid,t,n),db.prepare(MV).bind(pid,f,t,n,'transfer',U.id)]);return J({ok:1})}
case 'sales':return J(await all('SELECT id,invoice_no,sale_date,total,paid FROM sales ORDER BY id DESC LIMIT 50'));
case 'notifs':return J(await all('SELECT * FROM notifications ORDER BY id DESC LIMIT 50'));
case 'read':await db.prepare('UPDATE notifications SET is_read=1').run();return J({ok:1});
case 'accounts':{A();return J({pnl:await all('SELECT * FROM monthly_pnl ORDER BY month DESC LIMIT 12'),
bal:await all("SELECT a.name,COALESCE(SUM(e.debit-e.credit),0) b FROM ledger_accounts a LEFT JOIN ledger_entries e ON e.account_code=a.code WHERE a.code<'3000' GROUP BY a.code"),
sup:await all(SD+' ORDER BY due DESC'),cus:await all(CD+' ORDER BY due DESC'),
led:await all('SELECT e.entry_date,e.memo,a.name,e.debit,e.credit FROM ledger_entries e JOIN ledger_accounts a ON a.code=e.account_code ORDER BY e.id DESC LIMIT 40'),
inc:await all("SELECT a.name,SUM(e.debit) d FROM ledger_entries e JOIN ledger_accounts a ON a.code=e.account_code WHERE a.code IN ('1000','1010','1020') AND e.ref_type='sale' GROUP BY a.code")})}
case 'expense':{A();const a=P(b.amount),t=b.date||T;if(!a||!EXP[b.category])throw Error('Enter category and amount');
await db.batch([db.prepare('INSERT INTO expenses(expense_date,category,amount,method,note,user_id) VALUES(?,?,?,?,?,?)').bind(t,b.category,a,b.method,b.note||null,U.id),...L(db,t,'expense',b.category,[[EXP[b.category],a,0],[AC(b.method),0,a]])]);return J({ok:1})}
case 'income':{A();const a=P(b.amount),t=b.date||T;if(!a)throw Error('Enter amount');
await db.batch([db.prepare('INSERT INTO other_income(income_date,amount,method,note) VALUES(?,?,?,?)').bind(t,a,b.method,b.note||null),...L(db,t,'income','Other income',[[AC(b.method),a,0],['4100',0,a]])]);return J({ok:1})}
case 'pay':{A();const a=P(b.amount),t=T,sp=b.kind==='supplier_payment';if(!a)throw Error('Enter amount');
await db.batch([db.prepare('INSERT INTO payments(kind,supplier_id,customer_id,amount,method,paid_on,user_id) VALUES(?,?,?,?,?,?,?)').bind(b.kind,sp?+b.id:null,sp?null:+b.id,a,b.method,t,U.id),...L(db,t,'payment',sp?'Supplier payment':'Customer receipt',sp?[['2000',a,0],[AC(b.method),0,a]]:[[AC(b.method),a,0],['1100',0,a]])]);return J({ok:1})}
case 'users':A();return J(await all('SELECT id,username,full_name,role,active FROM users'));
case 'user':A();await mk(db,b,'employee');return J({ok:1});
}
if(p.startsWith('export/')){const n=p.slice(7);if(!EX[n])return J({error:'Unknown report'},404);if(!['stock','rack','lowstock'].includes(n))A();
return new Response('\ufeff'+CSV(await all(EX[n])),{headers:{'content-type':'text/csv; charset=utf-8','content-disposition':`attachment; filename="${n}-${T}.csv"`}})}
return J({error:'Not found'},404)}
