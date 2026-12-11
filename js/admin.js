/* ==========================================================
   Sanjeevani Medical Store - Admin panel (vanilla JS)
   Note: Demo mein login nahi hai. Live karne se pehle
   Cloudflare Access ya backend login zaroor lagayein.
   ========================================================== */
(() => {
  let D = DB.load();
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const content = $('#content');

  /* ---------- UI helpers ---------- */
  const modal = $('#modal');
  const openModal = (t, h) => { $('#modalTitle').textContent = t; $('#modalBody').innerHTML = h; modal.classList.add('open'); const f = $('#modalBody input,#modalBody button'); f && f.focus(); };
  const closeModal = () => modal.classList.remove('open');
  modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('[data-close]')) closeModal(); });
  const setSb = open => {
    $('#sidebar').classList.toggle('open', open); $('#sbOv').classList.toggle('open', open);
    document.body.classList.toggle('lock', open); $('#sbToggle').setAttribute('aria-expanded', open);
  };
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); setSb(false); } });
  const toast = (msg, icon = 'fa-circle-check') => { const t = $('#toast'); t.querySelector('i').className = 'fa-solid ' + icon; t.querySelector('span').textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2400); };
  const persist = msg => { const ok = DB.save(D); if (!ok) toast('Storage full or blocked. Use smaller images or delete old ones.', 'fa-triangle-exclamation'); else if (msg) toast(msg); return ok; };
  const download = (name, text, type) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
  const badge = m => { const s = stockStatus(m); return `<span class="badge b-${s.key}"><i class="fa-solid ${s.icon}"></i>${s.label}</span>`; };
  const expBadge = m => { const n = monthsToExpiry(m); return n < 0 ? `<span class="badge b-out">Expired ${esc(fmtDate(m.expiry))}</span>` : n <= 3 ? `<span class="badge b-low">${esc(fmtDate(m.expiry))}</span>` : esc(fmtDate(m.expiry)); };
  const cats = () => [...new Set(D.meds.map(m => m.category))].sort();
  const match = (m, q) => !q || (m.name + ' ' + m.generic + ' ' + m.company + ' ' + m.batch).toLowerCase().includes(q.toLowerCase());
  const empty = t => `<div class="empty"><i class="fa-solid fa-box-open"></i>${t}</div>`;

  /* ---------- Sidebar / routing ---------- */
  const SECTIONS = {
    dashboard: ['Dashboard', 'Store overview at a glance'],
    medicines: ['Medicines', 'Add, edit and remove medicines'],
    rates: ['Rate list', 'Purchase rate (PTR), selling rate (PTC) and margin'],
    stock: ['Weekly stock update', 'Update stock, batch and expiry every week'],
    about: ['About page', 'Story, mission and vision shown on the About page'],
    blog: ['Blog', 'Write and publish health articles with cover images'],
    gallery: ['Gallery & certificates', 'Store photos, licences, certificates and hospital affiliation'],
    reviews: ['Reviews', 'Customer reviews: hide, delete or add'],
    faq: ['FAQ', 'Questions and answers shown on the FAQ page'],
    messages: ['Messages', 'Enquiries from the Contact page'],
    store: ['Store & licence', 'Details shown on the public website'],
    qr: ['Website QR', 'Download and print the QR for your counter'],
    data: ['Backup & data', 'Export, import or reset data']
  };
  let sec = 'dashboard';
  const go = s => {
    sec = SECTIONS[s] ? s : 'dashboard';
    $$('.side-link').forEach(b => b.classList.toggle('active', b.dataset.sec === sec));
    $('#secTitle').textContent = SECTIONS[sec][0];
    $('#secSub').textContent = SECTIONS[sec][1];
    setSb(false);
    render();
    window.scrollTo(0, 0);
  };
  $$('.side-link').forEach(b => b.addEventListener('click', () => { location.hash = b.dataset.sec; }));
  window.addEventListener('hashchange', () => go(location.hash.slice(1)));
  $('#sbToggle').addEventListener('click', () => setSb(true));
  $('#sbClose').addEventListener('click', () => setSb(false));
  $('#sbOv').addEventListener('click', () => setSb(false));
  matchMedia('(min-width:981px)').addEventListener('change', e => { if (e.matches) setSb(false); });
  let sx = null;
  $('#sidebar').addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  $('#sidebar').addEventListener('touchend', e => { if (sx !== null && e.changedTouches[0].clientX - sx < -60) setSb(false); sx = null; });

  const refreshChrome = () => {
    $('#sbName').innerHTML = `${esc(D.store.name)}<small>Admin panel</small>`;
    const alerts = D.meds.filter(m => m.stock <= LOW_STOCK || monthsToExpiry(m) <= 3).length;
    $('#cntAlert').textContent = alerts || '';
    $('#cntAlert').style.display = alerts ? '' : 'none';
    document.title = 'Admin Panel | ' + D.store.name;
    const um = D.messages.filter(m => !m.read).length;
    $('#cntMsg').textContent = um || ''; $('#cntMsg').style.display = um ? '' : 'none';
    const nr = D.reviews.filter(r => r.date === todayStr()).length;
    $('#cntRev').textContent = nr ? nr + ' new' : ''; $('#cntRev').style.display = nr ? '' : 'none';
  };

  /* ---------- Sections ---------- */
  const V = {};

  V.dashboard = () => {
    const M = D.meds;
    const units = M.reduce((a, m) => a + m.stock, 0);
    const vp = M.reduce((a, m) => a + m.stock * m.purchase, 0);
    const vs = M.reduce((a, m) => a + m.stock * m.selling, 0);
    const vm = M.reduce((a, m) => a + m.stock * m.mrp, 0);
    const low = M.filter(m => m.stock > 0 && m.stock <= LOW_STOCK), out = M.filter(m => m.stock <= 0);
    const exp = M.filter(m => monthsToExpiry(m) <= 3).sort((a, b) => a.expiry.localeCompare(b.expiry));
    const last = lastUpdate(D), n = daysSince(last);
    const byCat = cats().map(c => [c, M.filter(m => m.category === c).reduce((a, m) => a + m.stock * m.selling, 0)]).sort((a, b) => b[1] - a[1]);
    const maxC = Math.max(1, ...byCat.map(x => x[1]));
    const K = (icon, bg, fg, val, lbl) => `<div class="card kpi"><span class="ki" style="background:${bg};color:${fg}"><i class="fa-solid ${icon}"></i></span><div><b>${val}</b><span>${lbl}</span></div></div>`;
    $('#topActions').innerHTML = `<button class="btn" data-act="add"><i class="fa-solid fa-plus"></i><span>Add medicine</span></button>`;
    const setup = !D.store.verified ? `<div class="notice" style="margin-bottom:14px;background:var(--warn-soft);color:var(--warn);border-color:#f3dcb4"><i class="fa-solid fa-store"></i>
        <div style="flex:1"><b>Add your real store details</b><div class="small">Replace the starter licence numbers, pharmacist, address, prices and certificates with your actual documents before going live.</div></div>
        <a class="btn sm ghost" href="#store"><i class="fa-solid fa-pen"></i>Update details</a></div>` : '';
    return setup + `
      <div class="notice ${n > 7 ? 'late' : ''}" style="margin-bottom:22px"><i class="fa-solid ${n > 7 ? 'fa-triangle-exclamation' : 'fa-calendar-check'}"></i>
        <div style="flex:1"><b>Stock last updated ${esc(fmtDate(last))}</b> <span class="small">(${n === 0 ? 'today' : n + ' days ago'})</span><div class="small">${n > 7 ? 'Weekly update is overdue. Update stock now.' : 'Next update due by ' + esc(fmtDate(ymd(new Date(parseDate(last).getTime() + 7 * 864e5))))}</div></div>
        <a class="btn sm ${n > 7 ? 'danger' : 'ghost'}" href="#stock"><i class="fa-solid fa-boxes-stacked"></i>Update stock</a></div>
      <div class="grid g4">
        ${K('fa-pills', 'var(--pri-soft)', 'var(--pri)', M.length, 'Medicines listed')}
        ${K('fa-boxes-stacked', 'var(--blue-soft)', 'var(--blue)', units.toLocaleString('en-IN'), 'Packs in stock')}
        ${K('fa-cart-shopping', 'var(--soft)', 'var(--ink)', money(vp), 'Stock value at purchase rate')}
        ${K('fa-indian-rupee-sign', 'var(--pri-soft)', 'var(--pri)', money(vs), 'Stock value at selling rate')}
        ${K('fa-chart-line', 'var(--pri-soft)', 'var(--pri)', money(vs - vp), `Expected profit (${vs ? ((vs - vp) / vs * 100).toFixed(1) : 0}%)`)}
        ${K('fa-hand-holding-dollar', 'var(--blue-soft)', 'var(--blue)', money(vm - vs), 'Customer savings vs MRP')}
        ${K('fa-triangle-exclamation', 'var(--warn-soft)', 'var(--warn)', low.length + out.length, `Low (${low.length}) / out of stock (${out.length})`)}
        ${K('fa-calendar-xmark', 'var(--red-soft)', 'var(--red)', exp.length, 'Expiring in 3 months')}
      </div>
      <div class="grid g3" style="margin-top:18px">
        <div class="card"><h3 style="margin-bottom:8px"><i class="fa-solid fa-cart-plus" style="color:var(--warn)"></i> Reorder list</h3>
          ${[...out, ...low].map(m => `<div class="list-row"><div><b style="font-weight:600">${esc(m.name)}</b><span class="sub small muted" style="display:block">${m.stock} left · ${esc(m.company)}</span></div>${badge(m)}</div>`).join('') || empty('All medicines are well stocked.')}</div>
        <div class="card"><h3 style="margin-bottom:8px"><i class="fa-solid fa-calendar-xmark" style="color:var(--red)"></i> Expiring soon</h3>
          ${exp.map(m => `<div class="list-row"><div><b style="font-weight:600">${esc(m.name)}</b><span class="small muted" style="display:block">Batch ${esc(m.batch)} · ${m.stock} packs</span></div>${expBadge(m)}</div>`).join('') || empty('Nothing expiring in the next 3 months.')}</div>
        <div class="card"><h3 style="margin-bottom:12px"><i class="fa-solid fa-layer-group" style="color:var(--pri)"></i> Stock value by category</h3>
          ${byCat.map(([c, v]) => `<div style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;font-size:14px;gap:8px"><span>${esc(c)}</span><b class="nowrap">${money(v)}</b></div><div class="bar"><i style="width:${(v / maxC * 100).toFixed(1)}%"></i></div></div>`).join('')}</div>
      </div>`;
  };

  /* Medicines */
  let mq = '', mcat = '', mstat = '';
  V.medicines = () => {
    $('#topActions').innerHTML = `<button class="btn" data-act="add"><i class="fa-solid fa-plus"></i><span>Add medicine</span></button>`;
    return `
      <div class="toolbar">
        <div class="grow"><i class="fa-solid fa-magnifying-glass"></i><input class="input" id="mq" type="search" placeholder="Search name, salt, company or batch" value="${esc(mq)}"></div>
        <select class="select" id="mcat"><option value="">All categories</option>${cats().map(c => `<option ${c === mcat ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
        <select class="select" id="mstat"><option value="">All stock</option><option value="ok" ${mstat === 'ok' ? 'selected' : ''}>In stock</option><option value="low" ${mstat === 'low' ? 'selected' : ''}>Low stock</option><option value="out" ${mstat === 'out' ? 'selected' : ''}>Out of stock</option><option value="exp" ${mstat === 'exp' ? 'selected' : ''}>Expiring soon</option></select>
      </div>
      <div class="table-wrap" id="medTable"></div>`;
  };
  const drawMedTable = () => {
    const el = $('#medTable'); if (!el) return;
    const list = D.meds.filter(m => match(m, mq) && (!mcat || m.category === mcat) && (!mstat || (mstat === 'exp' ? monthsToExpiry(m) <= 3 : stockStatus(m).key === mstat))).sort((a, b) => a.name.localeCompare(b.name));
    el.innerHTML = list.length ? `<table class="rt"><thead><tr><th>Medicine</th><th>Category</th><th>Batch</th><th>Expiry</th><th class="num">Stock</th><th class="num">Purchase</th><th class="num">Selling</th><th class="num">MRP</th><th class="num">Actions</th></tr></thead><tbody>
      ${list.map(m => `<tr><td><div class="tbl-med"><img class="tbl-thumb" src="${esc(m.image || 'images/hero-medicines.jpg')}" alt="${esc(m.name)}"><div><b>${esc(m.name)}</b>${m.rx ? ' <span class="badge b-rx">Rx</span>' : ''}<span class="sub">${esc(m.generic)} · ${esc(m.pack)}</span></div></div></td><td class="nowrap">${esc(m.category)}</td><td>${esc(m.batch)}</td><td class="nowrap">${expBadge(m)}</td><td class="num">${m.stock}<span class="sub">${badge(m)}</span></td><td class="num">${money(m.purchase)}</td><td class="num"><b>${money(m.selling)}</b></td><td class="num">${money(m.mrp)}</td>
      <td class="num"><button class="icon-btn" style="width:38px;height:38px;display:inline-grid" data-act="edit" data-id="${m.id}" title="Edit" aria-label="Edit ${esc(m.name)}"><i class="fa-solid fa-pen"></i></button> <button class="icon-btn" style="width:38px;height:38px;display:inline-grid;color:var(--red)" data-act="del" data-id="${m.id}" title="Delete" aria-label="Delete ${esc(m.name)}"><i class="fa-solid fa-trash"></i></button></td></tr>`).join('')}</tbody></table>`
      : empty('No medicines match these filters.');
  };

  const medForm = m => {
    const isNew = !m;
    m = m || { name: '', generic: '', company: '', category: '', pack: '', batch: '', expiry: '', stock: 0, mrp: '', purchase: '', selling: '', gst: 12, rx: false, desc: '' };
    const f = (k, l, t = 'text', cls = '', extra = '') => `<label class="field ${cls}">${l}<input class="input" name="${k}" type="${t}" value="${esc(m[k])}" ${t === 'number' ? 'step="0.01" min="0"' : ''} ${extra} required></label>`;
    return `<form id="medForm" data-id="${isNew ? '' : m.id}" class="form-grid">
      ${f('name', 'Medicine name', 'text', 'full')}
      ${f('generic', 'Salt / generic name')}${f('company', 'Manufacturer')}
      <label class="field">Category<input class="input" name="category" list="catList" value="${esc(m.category)}" required><datalist id="catList">${cats().map(c => `<option value="${esc(c)}">`).join('')}</datalist></label>
      ${f('pack', 'Pack size')}
      ${f('batch', 'Batch no.')}${f('expiry', 'Expiry (month)', 'month')}
      ${f('stock', 'Stock (packs)', 'number', '', 'step="1"')}${f('gst', 'GST %', 'number')}
      ${f('purchase', 'Purchase rate ₹ (PTR)', 'number')}${f('selling', 'Selling rate ₹ (PTC)', 'number')}
      ${f('mrp', 'MRP ₹', 'number')}
      <div class="field"><span>Margin</span><div class="input" id="mPrev" style="display:flex;align-items:center;background:var(--soft)">—</div></div>
      <label class="field full">Short description<textarea class="input" name="desc" rows="2">${esc(m.desc)}</textarea></label>
      <label class="check full"><input type="checkbox" name="rx" ${m.rx ? 'checked' : ''}>Prescription required (Rx / Schedule H)</label>
      <div class="err full" id="formErr"></div>
      <div class="btn-row full"><button class="btn"><i class="fa-solid fa-floppy-disk"></i>${isNew ? 'Add medicine' : 'Save changes'}</button><button type="button" class="btn ghost" data-close>Cancel</button></div>
    </form>`;
  };
  const updateMarginPreview = () => {
    const f = $('#medForm'); if (!f) return;
    const p = +f.purchase.value, s = +f.selling.value, mrp = +f.mrp.value;
    $('#mPrev').innerHTML = s ? `${money(s - p)} <span class="muted" style="margin-left:6px">(${((s - p) / s * 100).toFixed(1)}%)</span>${mrp && s > mrp ? '<span class="badge b-out" style="margin-left:auto">Above MRP</span>' : ''}` : '—';
  };

  /* Rate list */
  let rq = '', rcat = '';
  V.rates = () => {
    $('#topActions').innerHTML = `<button class="btn ghost" data-act="csv"><i class="fa-solid fa-file-arrow-down"></i><span>Export CSV</span></button><button class="btn ghost" data-act="print"><i class="fa-solid fa-print"></i></button>`;
    return `
      <div class="card" style="margin-bottom:18px;display:flex;gap:12px;align-items:end;flex-wrap:wrap">
        <div style="flex:1 1 220px"><h3>Bulk set selling rate</h3><p class="small muted">Selling rate = MRP minus discount %. Never goes below purchase rate.</p></div>
        <label class="field" style="flex:0 1 140px">Discount %<input class="input" id="bulkPct" type="number" min="0" max="100" step="0.5" value="10"></label>
        <label class="field" style="flex:0 1 200px">Apply to<select class="select" id="bulkCat" style="width:100%"><option value="">All categories</option>${cats().map(c => `<option>${esc(c)}</option>`).join('')}</select></label>
        <button class="btn" data-act="bulk"><i class="fa-solid fa-wand-magic-sparkles"></i>Apply</button>
      </div>
      <div class="toolbar">
        <div class="grow"><i class="fa-solid fa-magnifying-glass"></i><input class="input" id="rq" type="search" placeholder="Search rate list" value="${esc(rq)}"></div>
        <select class="select" id="rcat"><option value="">All categories</option>${cats().map(c => `<option ${c === rcat ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
      </div>
      <p class="small muted" style="margin-bottom:12px"><i class="fa-solid fa-pen-to-square"></i> Click any rate to edit. Changes save automatically and show on the public rate list.</p>
      <div class="table-wrap" id="rateTable"></div>`;
  };
  const drawRateTable = () => {
    const el = $('#rateTable'); if (!el) return;
    const list = D.meds.filter(m => match(m, rq) && (!rcat || m.category === rcat)).sort((a, b) => a.name.localeCompare(b.name));
    const tp = list.reduce((a, m) => a + m.stock * m.purchase, 0), ts = list.reduce((a, m) => a + m.stock * m.selling, 0);
    const inp = (m, k, cls = '') => `<input class="rate-in ${cls}" type="number" step="0.01" min="0" data-rate="${k}" data-id="${m.id}" value="${m[k]}" aria-label="${k} for ${esc(m.name)}">`;
    el.innerHTML = list.length ? `<table class="rt"><thead><tr><th>Medicine</th><th class="num">Purchase (PTR)</th><th class="num">Selling (PTC)</th><th class="num">MRP</th><th class="num">GST %</th><th class="num">Margin ₹</th><th class="num">Margin %</th><th class="num">Disc. on MRP</th><th class="num">Stock</th></tr></thead><tbody>
      ${list.map(m => `<tr data-row="${m.id}"><td><b>${esc(m.name)}</b><span class="sub">${esc(m.pack)} · ${esc(m.company)}</span></td><td class="num">${inp(m, 'purchase')}</td><td class="num">${inp(m, 'selling')}</td><td class="num">${inp(m, 'mrp')}</td><td class="num">${inp(m, 'gst', 'sm')}</td>
        <td class="num" data-c="ma">${money(marginAmt(m))}</td><td class="num" data-c="mp" style="color:${marginPct(m) < 10 ? 'var(--red)' : 'var(--pri)'};font-weight:600">${marginPct(m).toFixed(1)}%</td><td class="num" data-c="dc">${discountPct(m)}%</td><td class="num">${m.stock}</td></tr>`).join('')}
      <tr style="background:var(--soft)"><td><b>Total stock value</b></td><td class="num"><b>${money(tp)}</b></td><td class="num"><b>${money(ts)}</b></td><td></td><td></td><td class="num"><b>${money(ts - tp)}</b></td><td class="num"><b>${ts ? ((ts - tp) / ts * 100).toFixed(1) : 0}%</b></td><td></td><td></td></tr></tbody></table>`
      : empty('No medicines match.');
  };

  /* Weekly stock update */
  V.stock = () => {
    $('#topActions').innerHTML = '';
    const last = lastUpdate(D), n = daysSince(last);
    return `
      <div class="grid" style="grid-template-columns:minmax(0,2fr) minmax(0,1fr);align-items:start" id="stockGrid">
        <div>
          <div class="table-wrap"><table class="rt"><thead><tr><th>Medicine</th><th>Batch</th><th>Expiry</th><th class="num">Stock (packs)</th><th>Status</th></tr></thead><tbody>
          ${[...D.meds].sort((a, b) => a.name.localeCompare(b.name)).map(m => `<tr><td><b>${esc(m.name)}</b><span class="sub">${esc(m.pack)}</span></td>
            <td><input class="rate-in" style="text-align:left;width:110px" data-stk="batch" data-id="${m.id}" value="${esc(m.batch)}" aria-label="Batch for ${esc(m.name)}"></td>
            <td><input class="rate-in" style="text-align:left;width:150px" type="month" data-stk="expiry" data-id="${m.id}" value="${esc(m.expiry)}" aria-label="Expiry for ${esc(m.name)}"></td>
            <td class="num"><input class="rate-in sm" type="number" min="0" step="1" data-stk="stock" data-id="${m.id}" value="${m.stock}" aria-label="Stock for ${esc(m.name)}"></td>
            <td data-st="${m.id}">${badge(m)}</td></tr>`).join('')}</tbody></table></div>
        </div>
        <div style="display:grid;gap:18px">
          <div class="card">
            <h3>Weekly update</h3>
            <p class="small muted" style="margin:6px 0 14px">Edit stock in the table, then mark the weekly update. The date shows on every public page.</p>
            <div class="notice ${n > 7 ? 'late' : ''}" style="margin-bottom:14px"><i class="fa-solid fa-calendar-check"></i><div><b>${esc(fmtDate(last))}</b><div class="small">${n === 0 ? 'Updated today' : n + ' days ago'}</div></div></div>
            <button class="btn" style="width:100%" data-act="markUpdate"><i class="fa-solid fa-circle-check"></i>Save &amp; mark updated today</button>
          </div>
          <div class="card"><h3 style="margin-bottom:6px">Update history</h3>
            ${[...D.stockLog].reverse().slice(0, 8).map((d, i) => `<div class="list-row"><span><i class="fa-solid fa-clock-rotate-left muted"></i> ${esc(fmtDate(d))}</span>${i === 0 ? '<span class="badge b-ok">Latest</span>' : ''}</div>`).join('') || empty('No updates yet.')}
          </div>
        </div>
      </div>
      <style>@media(max-width:1100px){#stockGrid{grid-template-columns:minmax(0,1fr)!important}}</style>`;
  };

  /* Store settings */
  V.store = () => {
    $('#topActions').innerHTML = '';
    const s = D.store;
    const f = (k, l, t = 'text', cls = '', hint = '') => `<label class="field ${cls}">${l}${hint ? `<span class="hint">${hint}</span>` : ''}<input class="input" name="${k}" type="${t}" value="${esc(s[k])}" required></label>`;
    return `<form id="storeForm">
      <div class="card" style="margin-bottom:18px"><h3 style="margin-bottom:16px"><i class="fa-solid fa-store" style="color:var(--pri)"></i> Pharmacy details</h3>
        <div class="form-grid">${f('name', 'Pharmacy / medical store name', 'text', 'full')}${f('tagline', 'Short tagline', 'text', 'full')}
          <label class="field">Pharmacy type<span class="hint">Hospital pharmacies must show PTR and PTC</span><select class="select" name="type" style="width:100%">${['Hospital Pharmacy', 'Retail Pharmacy', 'Wholesale + Retail'].map(o => `<option ${o === s.type ? 'selected' : ''}>${o}</option>`).join('')}</select></label>
          ${f('gstin', 'GSTIN')}
          ${f('hospital', 'Affiliated hospital name')}${f('hospitalReg', 'Hospital affiliation ID')}
          <label class="field full">Licensed premises address<textarea class="input" name="address" rows="2" required>${esc(s.address)}</textarea></label></div></div>
      <div class="card" style="margin-bottom:18px"><h3 style="margin-bottom:16px"><i class="fa-solid fa-certificate" style="color:var(--pri)"></i> Drug licence</h3>
        <div class="form-grid">${f('lic20', 'Drug licence no. (20B)')}${f('lic21', 'Drug licence no. (21B)')}${f('holder', 'Licence holder name', 'text', 'full')}</div></div>
      <div class="card" style="margin-bottom:18px"><h3 style="margin-bottom:16px"><i class="fa-solid fa-user-doctor" style="color:var(--pri)"></i> Registered pharmacist</h3>
        <div class="form-grid">
          <div class="field full"><span>Pharmacist photograph</span><div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap">
            ${s.photo ? `<img class="avatar lg" src="${esc(s.photo)}" alt="Pharmacist photo">` : '<div class="avatar lg"><i class="fa-solid fa-user-doctor"></i></div>'}
            <div style="display:grid;gap:8px"><input type="file" id="photoIn" accept="image/*" class="input"><span class="hint">JPG or PNG, resized automatically.</span>${s.photo ? '<button type="button" class="btn sm danger" data-act="rmPhoto"><i class="fa-solid fa-trash"></i>Remove photo</button>' : ''}</div></div></div>
          ${f('pharmacist', 'Pharmacist name')}${f('qualification', 'Qualification')}${f('regNo', 'Pharmacist registration no.', 'text', 'full')}</div></div>
      <div class="card" style="margin-bottom:18px"><h3 style="margin-bottom:16px"><i class="fa-solid fa-address-book" style="color:var(--pri)"></i> Contact and website</h3>
        <div class="form-grid">${f('phone', 'Phone')}${f('whatsapp', 'WhatsApp number', 'text', '', 'With country code, digits only, e.g. 919876543210')}${f('email', 'Email', 'email')}${f('hours', 'Opening hours')}
          ${f('website', 'Website URL', 'url', 'full', 'Used in the QR code, e.g. https://yourstore.pages.dev')}
          <label class="check full"><input type="checkbox" name="showPtr" ${s.showPtr ? 'checked' : ''}>Show PTR (purchase rate) on the public rate list</label></div></div>
      <div class="btn-row"><button class="btn"><i class="fa-solid fa-floppy-disk"></i>Save details</button><a class="btn ghost" href="index.html" target="_blank"><i class="fa-solid fa-eye"></i>Preview website</a></div>
    </form>`;
  };

  /* QR */
  V.qr = () => {
    $('#topActions').innerHTML = '';
    return `<div class="grid g2" style="align-items:start">
      <div class="card" style="text-align:center;display:grid;gap:14px;justify-items:center;padding:32px" id="qrCard">
        <span class="logo-mark" style="width:48px;height:48px;font-size:22px"><i class="fa-solid fa-staff-snake"></i></span>
        <h2 style="font-size:24px">${esc(D.store.name)}</h2>
        <div class="qr" id="bigQr" style="padding:14px"></div>
        <b>${esc(D.store.website)}</b>
        <span class="small muted">DL ${esc(D.store.lic20)} · ${esc(D.store.lic21)}<br>Pharmacist: ${esc(D.store.pharmacist)} (${esc(D.store.regNo)})</span>
      </div>
      <div class="card"><h3>Use this QR</h3>
        <p class="muted" style="margin:8px 0 18px">Print and display it at the billing counter and on the shop board so customers can open your website, rate list and licence details.</p>
        <div class="btn-row"><button class="btn" data-act="qrPng"><i class="fa-solid fa-download"></i>Download PNG</button><button class="btn ghost" data-act="print"><i class="fa-solid fa-print"></i>Print</button><button class="btn ghost" data-act="copyUrl"><i class="fa-solid fa-copy"></i>Copy link</button></div>
        <p class="small muted" style="margin-top:18px"><i class="fa-solid fa-circle-info"></i> QR points to the website URL saved in Store &amp; licence. Change it there after you connect your domain.</p>
      </div></div>`;
  };

  /* Data */
  V.data = () => {
    $('#topActions').innerHTML = '';
    return `<div class="grid g3">
      <div class="card"><span class="fi" style="width:46px;height:46px;border-radius:12px;background:var(--pri-soft);color:var(--pri);display:grid;place-items:center;margin-bottom:12px"><i class="fa-solid fa-file-export"></i></span><h3>Export backup</h3><p class="small muted" style="margin:6px 0 16px">Download all medicines and store details as a JSON file.</p><button class="btn" data-act="export"><i class="fa-solid fa-download"></i>Download backup</button></div>
      <div class="card"><span class="fi" style="width:46px;height:46px;border-radius:12px;background:var(--blue-soft);color:var(--blue);display:grid;place-items:center;margin-bottom:12px"><i class="fa-solid fa-file-import"></i></span><h3>Import backup</h3><p class="small muted" style="margin:6px 0 16px">Restore data from a backup JSON file. Current data will be replaced.</p><input type="file" id="importIn" accept="application/json,.json" class="input"></div>
      <div class="card"><span class="fi" style="width:46px;height:46px;border-radius:12px;background:var(--red-soft);color:var(--red);display:grid;place-items:center;margin-bottom:12px"><i class="fa-solid fa-rotate-left"></i></span><h3>Reset demo data</h3><p class="small muted" style="margin:6px 0 16px">Restore the original sample medicines and store details.</p><button class="btn danger" data-act="reset"><i class="fa-solid fa-rotate-left"></i>Reset data</button></div>
    </div>
    <div class="notice" style="margin-top:20px"><i class="fa-solid fa-circle-info"></i><div class="small">In this demo, data is saved in this browser only. For a live store, connect a database (for example Cloudflare D1 or Firebase) so changes show for every visitor, and protect this panel with a login.</div></div>`;
  };


  /* ===================== Website content ===================== */
  let pendingImg = null;
  const btnIco = (act, id, icon, title, color = '') => `<button class="icon-btn" style="width:38px;height:38px;display:inline-grid;${color ? 'color:' + color : ''}" data-act="${act}" data-id="${id}" title="${title}" aria-label="${title}"><i class="fa-solid ${icon}"></i></button>`;

  /* About */
  V.about = () => {
    $('#topActions').innerHTML = `<a class="btn ghost" href="about.html" target="_blank"><i class="fa-solid fa-eye"></i><span>View page</span></a>`;
    const a = D.about;
    const t = (k, l, rows = 3, hint = '') => `<label class="field full">${l}${hint ? `<span class="hint">${hint}</span>` : ''}<textarea class="input" name="${k}" rows="${rows}" required>${esc(a[k])}</textarea></label>`;
    return `<form id="aboutForm" class="card"><div class="form-grid">
      <label class="field">Established (year)<input class="input" name="established" value="${esc(a.established)}" required maxlength="4" inputmode="numeric"></label>
      <label class="field">Happy customers<input class="input" name="customers" value="${esc(a.customers)}" required></label>
      <label class="field full">Affiliated hospital<input class="input" name="hospital" value="${esc(a.hospital)}" required></label>
      ${t('intro', 'Introduction', 3)}${t('story', 'Our story', 4)}${t('mission', 'Mission', 2)}${t('vision', 'Vision', 2)}
      <p class="small muted full"><i class="fa-solid fa-circle-info"></i> The About page photo is the first image in Gallery → Store photos.</p>
      <div class="btn-row full"><button class="btn"><i class="fa-solid fa-floppy-disk"></i>Save About page</button></div></div></form>`;
  };

  /* Reviews */
  V.reviews = () => {
    $('#topActions').innerHTML = `<button class="btn" data-act="addRev"><i class="fa-solid fa-plus"></i><span>Add review</span></button>`;
    const R = [...D.reviews].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id), vis = R.filter(r => r.visible !== false);
    const avg = vis.length ? vis.reduce((x, r) => x + r.rating, 0) / vis.length : 0;
    const K = (icon, c, val, lbl) => `<div class="card kpi"><span class="ki tint" style="--c:${c}"><i class="fa-solid ${icon}"></i></span><div><b>${val}</b><span>${lbl}</span></div></div>`;
    return `<div class="grid g4" style="margin-bottom:18px">${K('fa-star', '#d97706', vis.length ? avg.toFixed(1) : '—', 'Average rating')}${K('fa-comments', '#0f766e', R.length, 'Total reviews')}${K('fa-eye', '#0284c7', vis.length, 'Visible on website')}${K('fa-eye-slash', '#64748b', R.length - vis.length, 'Hidden')}</div>
      <div class="table-wrap">${R.length ? `<table class="rt"><thead><tr><th>Rating</th><th>Customer</th><th>Review</th><th>Date</th><th>Status</th><th class="num">Actions</th></tr></thead><tbody>
      ${R.map(r => `<tr style="${r.visible === false ? 'opacity:.6' : ''}"><td><span class="stars">${stars(r.rating)}</span></td><td><b>${esc(r.name)}</b><span class="sub">${esc(r.city || '')}</span></td><td style="min-width:240px;max-width:420px">${esc(r.text)}</td><td class="nowrap">${esc(fmtDate(r.date))}</td>
        <td>${r.visible === false ? '<span class="badge b-gray"><i class="fa-solid fa-eye-slash"></i>Hidden</span>' : '<span class="badge b-ok"><i class="fa-solid fa-eye"></i>Visible</span>'}</td>
        <td class="num nowrap">${btnIco('toggleRev', r.id, r.visible === false ? 'fa-eye' : 'fa-eye-slash', r.visible === false ? 'Show on website' : 'Hide from website')} ${btnIco('delRev', r.id, 'fa-trash', 'Delete review', 'var(--red)')}</td></tr>`).join('')}</tbody></table>` : empty('No reviews yet.')}</div>`;
  };
  const revForm = () => `<form id="revAdminForm" class="form-grid">
    <label class="field">Customer name<input class="input" name="name" required maxlength="40"></label>
    <label class="field">City / area<input class="input" name="city" maxlength="40"></label>
    <label class="field">Rating<select class="select" name="rating" style="width:100%">${[5, 4, 3, 2, 1].map(n => `<option value="${n}">${n} star${n > 1 ? 's' : ''}</option>`).join('')}</select></label>
    <label class="field">Date<input class="input" type="date" name="date" value="${todayStr()}" required></label>
    <label class="field full">Review<textarea class="input" name="text" rows="4" required minlength="10"></textarea></label>
    <p class="small muted full">Add only real feedback you received from a customer (for example on paper or WhatsApp).</p>
    <div class="btn-row full"><button class="btn"><i class="fa-solid fa-floppy-disk"></i>Add review</button><button type="button" class="btn ghost" data-close>Cancel</button></div></form>`;

  /* FAQ */
  V.faq = () => {
    $('#topActions').innerHTML = `<button class="btn" data-act="addFaq"><i class="fa-solid fa-plus"></i><span>Add FAQ</span></button>`;
    return D.faqs.length ? D.faqs.map((f, i) => `<div class="card" style="margin-bottom:12px;display:flex;gap:16px;align-items:flex-start">
      <span class="ki tint" style="--c:#0f766e;width:40px;height:40px;border-radius:11px;display:grid;place-items:center;flex:none"><i class="fa-solid fa-circle-question"></i></span>
      <div style="flex:1"><span class="badge b-gray">${esc(f.category)}</span><h3 style="margin:8px 0 4px">${esc(f.q)}</h3><p class="muted small">${esc(f.a)}</p></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">${i > 0 ? btnIco('faqUp', f.id, 'fa-arrow-up', 'Move up') : ''}${i < D.faqs.length - 1 ? btnIco('faqDown', f.id, 'fa-arrow-down', 'Move down') : ''}${btnIco('editFaq', f.id, 'fa-pen', 'Edit')}${btnIco('delFaq', f.id, 'fa-trash', 'Delete', 'var(--red)')}</div></div>`).join('')
      : `<div class="card">${empty('No FAQs yet. Add your first question.')}</div>`;
  };
  const faqForm = f => { f = f || { category: '', q: '', a: '' }; const cs = [...new Set(D.faqs.map(x => x.category))];
    return `<form id="faqForm" data-id="${f.id || ''}" class="form-grid">
      <label class="field full">Category<input class="input" name="category" list="faqCats" value="${esc(f.category)}" required><datalist id="faqCats">${cs.map(c => `<option value="${esc(c)}">`).join('')}</datalist></label>
      <label class="field full">Question<input class="input" name="q" value="${esc(f.q)}" required></label>
      <label class="field full">Answer<textarea class="input" name="a" rows="5" required>${esc(f.a)}</textarea></label>
      <div class="btn-row full"><button class="btn"><i class="fa-solid fa-floppy-disk"></i>Save</button><button type="button" class="btn ghost" data-close>Cancel</button></div></form>`; };

  /* Gallery */
  let gType = '';
  V.gallery = () => {
    $('#topActions').innerHTML = `<a class="btn ghost" href="gallery.html" target="_blank"><i class="fa-solid fa-eye"></i><span>View page</span></a>`;
    const list = D.gallery.filter(g => !gType || g.type === gType).sort((a, b) => b.date.localeCompare(a.date));
    return `<div class="card" style="margin-bottom:20px">
        <div class="form-grid" style="align-items:end">
          <label class="field">Upload to section<select class="select" id="upType" style="width:100%">${Object.entries(GALLERY_TYPES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
          <p class="small muted">Store photos, licence / pharmacist certificates, or hospital affiliation certificates. Images are resized automatically.</p>
          <label class="drop-zone full" id="dropZone"><i class="fa-solid fa-cloud-arrow-up"></i><b>Click to upload or drag images here</b><span class="small muted">JPG or PNG · multiple files allowed</span><input type="file" id="galUp" accept="image/*" multiple hidden></label>
        </div></div>
      <div class="chips">${[['', 'All'], ...Object.entries(GALLERY_TYPES)].map(([k, v]) => `<button class="chip ${k === gType ? 'active' : ''}" data-act="gFilter" data-id="${k}">${v} <span class="small" style="opacity:.7">${k ? D.gallery.filter(g => g.type === k).length : D.gallery.length}</span></button>`).join('')}</div>
      ${list.length ? `<div class="agal">${list.map(g => `<div class="gi"><img src="${esc(g.img)}" alt="${esc(g.title)}" style="${g.type !== 'store' ? 'object-fit:contain;background:#fffdf6' : ''}"><div class="gb"><div><b>${esc(g.title)}</b><div class="small muted">${esc(GALLERY_TYPES[g.type])}</div></div><div style="display:flex;gap:6px">${btnIco('editGal', g.id, 'fa-pen', 'Edit')}${btnIco('delGal', g.id, 'fa-trash', 'Delete', 'var(--red)')}</div></div></div>`).join('')}</div>` : `<div class="card">${empty('No images in this section.')}</div>`}`;
  };
  const galForm = g => `<form id="galForm" data-id="${g.id}" class="form-grid">
    <div class="full"><img class="img-prev" id="imgPrev" src="${esc(g.img)}" alt="" style="object-fit:contain"></div>
    <label class="field full">Replace image (optional)<input type="file" class="input" id="imgIn" accept="image/*"></label>
    <label class="field">Title<input class="input" name="title" value="${esc(g.title)}" required></label>
    <label class="field">Section<select class="select" name="type" style="width:100%">${Object.entries(GALLERY_TYPES).map(([k, v]) => `<option value="${k}" ${k === g.type ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
    <label class="field full">Description<input class="input" name="desc" value="${esc(g.desc || '')}"></label>
    <div class="btn-row full"><button class="btn"><i class="fa-solid fa-floppy-disk"></i>Save</button><button type="button" class="btn ghost" data-close>Cancel</button></div></form>`;
  const uploadGallery = async files => {
    const type = $('#upType').value, imgs = [...files].filter(f => f.type.startsWith('image/'));
    if (!imgs.length) return toast('Please choose image files', 'fa-triangle-exclamation');
    toast(`Uploading ${imgs.length} image${imgs.length > 1 ? 's' : ''}...`, 'fa-spinner');
    const added = [];
    for (const f of imgs) {
      try { const img = await resizeImage(f, 1400); const it = { id: nextIdOf(D.gallery), type, title: f.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '), desc: '', img, date: todayStr() }; D.gallery.push(it); added.push(it); } catch (e) { /* skip bad file */ }
    }
    if (!persist(`${added.length} image${added.length > 1 ? 's' : ''} added`)) { D.gallery = D.gallery.filter(g => !added.includes(g)); }
    gType = type; render();
  };

  /* Blog */
  V.blog = () => {
    $('#topActions').innerHTML = `<button class="btn" data-act="addPost"><i class="fa-solid fa-plus"></i><span>New post</span></button>`;
    const B = [...D.blog].sort((a, b) => b.date.localeCompare(a.date));
    return `<div class="table-wrap">${B.length ? `<table class="rt"><thead><tr><th>Post</th><th>Category</th><th>Date</th><th>Status</th><th class="num">Actions</th></tr></thead><tbody>
      ${B.map(b => `<tr><td><div style="display:flex;gap:12px;align-items:center"><img class="thumb" src="${esc(b.cover)}" alt=""><div><b>${esc(b.title)}</b><span class="sub">${esc(b.excerpt).slice(0, 80)}${b.excerpt.length > 80 ? '…' : ''}</span></div></div></td><td class="nowrap">${esc(b.category)}</td><td class="nowrap">${esc(fmtDate(b.date))}</td>
        <td>${b.published ? '<span class="badge b-ok">Published</span>' : '<span class="badge b-gray">Draft</span>'}</td>
        <td class="num nowrap"><a class="icon-btn" style="width:38px;height:38px;display:inline-grid" href="blog.html?id=${b.id}" target="_blank" title="View" aria-label="View post"><i class="fa-solid fa-eye"></i></a> ${btnIco('editPost', b.id, 'fa-pen', 'Edit')} ${btnIco('delPost', b.id, 'fa-trash', 'Delete', 'var(--red)')}</td></tr>`).join('')}</tbody></table>` : empty('No posts yet. Write your first article.')}</div>`;
  };
  const postForm = b => {
    const isNew = !b; b = b || { title: '', category: '', date: todayStr(), author: D.store.pharmacist + ', ' + D.store.qualification, cover: '', excerpt: '', content: '', published: true };
    pendingImg = b.cover || null;
    const cs = [...new Set(D.blog.map(x => x.category))];
    return `<form id="postForm" data-id="${isNew ? '' : b.id}" class="form-grid">
      <div class="field full"><span>Cover image</span>
        <img class="img-prev" id="imgPrev" src="${esc(b.cover || phCover('Cover image', '#94a3b8', '#cbd5e1', 'Upload a photo'))}" alt="">
        <input type="file" class="input" id="imgIn" accept="image/*" style="margin-top:8px"><span class="hint">Leave empty to use a coloured cover with the category name.</span></div>
      <label class="field full">Title<input class="input" name="title" value="${esc(b.title)}" required maxlength="120"></label>
      <label class="field">Category<input class="input" name="category" list="bCats" value="${esc(b.category)}" required><datalist id="bCats">${cs.map(c => `<option value="${esc(c)}">`).join('')}</datalist></label>
      <label class="field">Date<input class="input" type="date" name="date" value="${esc(b.date)}" required></label>
      <label class="field full">Author<input class="input" name="author" value="${esc(b.author || '')}"></label>
      <label class="field full">Short summary<textarea class="input" name="excerpt" rows="2" required maxlength="240">${esc(b.excerpt)}</textarea></label>
      <label class="field full">Article<span class="hint">Blank line = new paragraph · start a line with "## " for a heading · "- " for bullet points</span><textarea class="input" name="content" rows="12" required>${esc(b.content)}</textarea></label>
      <label class="check full"><input type="checkbox" name="published" ${b.published ? 'checked' : ''}>Published (visible on website)</label>
      <div class="btn-row full"><button class="btn"><i class="fa-solid fa-floppy-disk"></i>${isNew ? 'Publish post' : 'Save changes'}</button><button type="button" class="btn ghost" data-close>Cancel</button></div></form>`;
  };

  /* Messages */
  V.messages = () => {
    $('#topActions').innerHTML = D.messages.some(m => !m.read) ? `<button class="btn ghost" data-act="readAll"><i class="fa-solid fa-check-double"></i><span>Mark all read</span></button>` : '';
    const M = [...D.messages].sort((a, b) => b.id - a.id);
    return M.length ? M.map(m => `<div class="card ${m.read ? '' : 'unread'}" style="margin-bottom:12px">
      <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:flex-start">
        <div style="display:flex;gap:12px;align-items:center"><span class="ini" style="width:42px;height:42px;border-radius:50%;display:grid;place-items:center;font-weight:800;color:#fff;background:var(--pri);flex:none">${esc((m.name || '?')[0].toUpperCase())}</span>
          <div><b>${esc(m.name)}</b> ${m.read ? '' : '<span class="badge b-ok">New</span>'}<div class="small muted">${esc(m.phone)}${m.email ? ' · ' + esc(m.email) : ''} · ${esc(fmtDate(m.date))} ${esc(m.time || '')}</div></div></div>
        <span class="badge b-gray">${esc(m.subject)}</span></div>
      <p style="margin:14px 0;color:var(--ink2);white-space:pre-wrap">${esc(m.message)}</p>
      <div class="btn-row"><a class="btn wa sm" target="_blank" rel="noopener" href="https://wa.me/${esc(String(m.phone).replace(/\D/g, '').replace(/^(\d{10})$/, '91$1'))}"><i class="fa-brands fa-whatsapp"></i>Reply</a><a class="btn ghost sm" href="tel:${esc(m.phone)}"><i class="fa-solid fa-phone"></i>Call</a>
        <button class="btn ghost sm" data-act="toggleMsg" data-id="${m.id}"><i class="fa-solid ${m.read ? 'fa-envelope' : 'fa-envelope-open'}"></i>Mark ${m.read ? 'unread' : 'read'}</button><button class="btn danger sm" data-act="delMsg" data-id="${m.id}"><i class="fa-solid fa-trash"></i>Delete</button></div></div>`).join('')
      : `<div class="card">${empty('No messages yet. Enquiries from the Contact page will appear here.')}</div>`;
  };

  const confirmBox = (title, text, act, id) => openModal(title, `<p>${text}</p><div class="btn-row" style="margin-top:20px"><button class="btn" style="background:var(--red)" data-act="${act}" data-id="${id}"><i class="fa-solid fa-trash"></i>Delete</button><button class="btn ghost" data-close>Cancel</button></div>`);
  const moveFaq = (id, dir) => { const i = D.faqs.findIndex(f => f.id === id), j = i + dir; if (j < 0 || j >= D.faqs.length) return; [D.faqs[i], D.faqs[j]] = [D.faqs[j], D.faqs[i]]; persist(); render(); };
  const CONTENT_ACTIONS = {
    addRev: () => openModal('Add review', revForm()),
    toggleRev: b => { const r = D.reviews.find(x => x.id === +b.dataset.id); r.visible = r.visible === false; persist(r.visible ? 'Review is visible' : 'Review hidden'); render(); },
    delRev: b => confirmBox('Delete review?', 'This review will be removed permanently.', 'delRevYes', b.dataset.id),
    delRevYes: b => { D.reviews = D.reviews.filter(r => r.id !== +b.dataset.id); persist('Review deleted'); closeModal(); render(); },
    addFaq: () => openModal('Add FAQ', faqForm()),
    editFaq: b => openModal('Edit FAQ', faqForm(D.faqs.find(f => f.id === +b.dataset.id))),
    delFaq: b => confirmBox('Delete FAQ?', 'This question will be removed from the FAQ page.', 'delFaqYes', b.dataset.id),
    delFaqYes: b => { D.faqs = D.faqs.filter(f => f.id !== +b.dataset.id); persist('FAQ deleted'); closeModal(); render(); },
    faqUp: b => moveFaq(+b.dataset.id, -1), faqDown: b => moveFaq(+b.dataset.id, 1),
    gFilter: b => { gType = b.dataset.id; render(); },
    editGal: b => { const g = D.gallery.find(x => x.id === +b.dataset.id); pendingImg = g.img; openModal('Edit image', galForm(g)); },
    delGal: b => confirmBox('Delete image?', 'This image will be removed from the gallery.', 'delGalYes', b.dataset.id),
    delGalYes: b => { D.gallery = D.gallery.filter(g => g.id !== +b.dataset.id); persist('Image deleted'); closeModal(); render(); },
    addPost: () => openModal('New blog post', postForm()),
    editPost: b => openModal('Edit blog post', postForm(D.blog.find(x => x.id === +b.dataset.id))),
    delPost: b => confirmBox('Delete post?', 'This article will be removed from the blog.', 'delPostYes', b.dataset.id),
    delPostYes: b => { D.blog = D.blog.filter(x => x.id !== +b.dataset.id); persist('Post deleted'); closeModal(); render(); },
    toggleMsg: b => { const m = D.messages.find(x => x.id === +b.dataset.id); m.read = !m.read; persist(); render(); },
    delMsg: b => confirmBox('Delete message?', 'This message will be removed.', 'delMsgYes', b.dataset.id),
    delMsgYes: b => { D.messages = D.messages.filter(m => m.id !== +b.dataset.id); persist('Message deleted'); closeModal(); render(); },
    readAll: () => { D.messages.forEach(m => m.read = true); persist('All messages marked read'); render(); }
  };

  /* ---------- Render ---------- */
  const render = () => {
    content.innerHTML = V[sec]();
    drawMedTable(); drawRateTable();
    if (sec === 'qr') {
      const el = $('#bigQr');
      if (window.QRCode) new QRCode(el, { text: D.store.website, width: 240, height: 240, colorDark: '#0f172a', colorLight: '#ffffff', correctLevel: QRCode.CorrectLevel.H });
      else el.textContent = 'QR library could not load';
    }
    refreshChrome();
  };

  /* ---------- Actions ---------- */
  const A = {
    add: () => { openModal('Add medicine', medForm()); updateMarginPreview(); },
    edit: b => { const m = D.meds.find(x => x.id === +b.dataset.id); openModal('Edit medicine', medForm(m)); updateMarginPreview(); },
    del: b => {
      const m = D.meds.find(x => x.id === +b.dataset.id);
      openModal('Delete medicine?', `<p><b>${esc(m.name)}</b> will be removed from the website and rate list. This cannot be undone.</p><div class="btn-row" style="margin-top:20px"><button class="btn" style="background:var(--red)" data-act="delYes" data-id="${m.id}"><i class="fa-solid fa-trash"></i>Delete</button><button class="btn ghost" data-close>Cancel</button></div>`);
    },
    delYes: b => { D.meds = D.meds.filter(m => m.id !== +b.dataset.id); persist('Medicine deleted'); closeModal(); render(); },
    markUpdate: () => { const t = todayStr(); D.stockLog = D.stockLog.filter(d => d !== t); D.stockLog.push(t); persist('Stock saved and marked updated today'); render(); },
    bulk: () => {
      const pct = Math.min(100, Math.max(0, +$('#bulkPct').value || 0)), c = $('#bulkCat').value;
      let n = 0;
      D.meds.forEach(m => { if (!c || m.category === c) { m.selling = Math.max(m.purchase, Math.round(m.mrp * (1 - pct / 100) * 100) / 100); n++; } });
      persist(`Selling rate updated for ${n} medicines`); render();
    },
    csv: () => {
      const q = v => `"${String(v).replace(/"/g, '""')}"`;
      const rows = [['Medicine', 'Generic', 'Company', 'Category', 'Pack', 'Batch', 'Expiry', 'Stock', 'Purchase (PTR)', 'Selling (PTC)', 'MRP', 'GST %', 'Margin', 'Margin %'].map(q).join(',')]
        .concat(D.meds.map(m => [m.name, m.generic, m.company, m.category, m.pack, m.batch, m.expiry, m.stock, m.purchase, m.selling, m.mrp, m.gst, marginAmt(m).toFixed(2), marginPct(m).toFixed(1)].map(q).join(',')));
      download(`rate-list-${todayStr()}.csv`, '﻿' + rows.join('\n'), 'text/csv');
      toast('Rate list exported');
    },
    print: () => window.print(),
    copyUrl: () => navigator.clipboard.writeText(D.store.website).then(() => toast('Link copied'), () => toast('Copy blocked by browser', 'fa-triangle-exclamation')),
    qrPng: () => {
      const src = $('#bigQr canvas'); if (!src) return toast('QR not ready', 'fa-triangle-exclamation');
      const c = document.createElement('canvas'), W = 600, H = 760, x = c.getContext('2d');
      c.width = W; c.height = H; x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
      x.fillStyle = '#0f766e'; x.fillRect(0, 0, W, 110);
      x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '700 34px Inter, sans-serif'; x.fillText(D.store.name, W / 2, 68);
      x.imageSmoothingEnabled = false; x.drawImage(src, 90, 150, 420, 420);
      x.fillStyle = '#0f172a'; x.font = '600 24px Inter, sans-serif'; x.fillText('Scan to visit our website', W / 2, 620);
      x.fillStyle = '#64748b'; x.font = '400 20px Inter, sans-serif'; x.fillText(D.store.website, W / 2, 656);
      x.fillText(`DL ${D.store.lic20} | ${D.store.lic21}`, W / 2, 690);
      c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'store-website-qr.png'; a.click(); });
      toast('QR downloaded');
    },
    rmPhoto: () => { D.store.photo = ''; persist('Photo removed'); render(); },
    export: () => { download(`pharmacy-backup-${todayStr()}.json`, JSON.stringify(D, null, 2), 'application/json'); toast('Backup downloaded'); },
    reset: () => openModal('Reset demo data?', `<p>All medicines, rates and store details will go back to the sample data.</p><div class="btn-row" style="margin-top:20px"><button class="btn" style="background:var(--red)" data-act="resetYes"><i class="fa-solid fa-rotate-left"></i>Reset</button><button class="btn ghost" data-close>Cancel</button></div>`),
    resetYes: () => { D = DB.reset(); persist('Demo data restored'); closeModal(); render(); }
  };
  Object.assign(A, CONTENT_ACTIONS);
  document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && A[b.dataset.act]) { e.preventDefault(); A[b.dataset.act](b); } });

  /* ---------- Inputs ---------- */
  document.addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'mq') { mq = t.value; drawMedTable(); }
    if (t.id === 'rq') { rq = t.value; drawRateTable(); }
    if (t.closest('#medForm')) updateMarginPreview();
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.id === 'mcat') { mcat = t.value; drawMedTable(); }
    if (t.id === 'mstat') { mstat = t.value; drawMedTable(); }
    if (t.id === 'rcat') { rcat = t.value; drawRateTable(); }

    // Inline rate edit
    if (t.dataset.rate) {
      const m = D.meds.find(x => x.id === +t.dataset.id), k = t.dataset.rate, v = Math.max(0, +t.value || 0);
      const next = { ...m, [k]: v };
      if (next.selling > next.mrp) { toast('Selling rate cannot be above MRP', 'fa-triangle-exclamation'); t.value = m[k]; return; }
      m[k] = v; persist('Rate saved');
      const row = t.closest('tr');
      row.querySelector('[data-c="ma"]').textContent = money(marginAmt(m));
      const mp = row.querySelector('[data-c="mp"]'); mp.textContent = marginPct(m).toFixed(1) + '%'; mp.style.color = marginPct(m) < 10 ? 'var(--red)' : 'var(--pri)';
      row.querySelector('[data-c="dc"]').textContent = discountPct(m) + '%';
    }

    // Inline stock edit
    if (t.dataset.stk) {
      const m = D.meds.find(x => x.id === +t.dataset.id), k = t.dataset.stk;
      if (k === 'stock') m.stock = Math.max(0, Math.round(+t.value || 0)); else if (t.value) m[k] = t.value.trim();
      persist(); const cell = $(`[data-st="${m.id}"]`); if (cell) cell.innerHTML = badge(m);
      refreshChrome();
    }

    // Photo upload
    if (t.id === 'photoIn' && t.files[0]) {
      const r = new FileReader();
      r.onload = () => {
        const img = new Image();
        img.onload = () => {
          const c = document.createElement('canvas'), z = Math.min(1, 320 / Math.max(img.width, img.height));
          c.width = img.width * z; c.height = img.height * z;
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          D.store.photo = c.toDataURL('image/jpeg', 0.85); persist('Photo updated'); render();
        };
        img.src = r.result;
      };
      r.readAsDataURL(t.files[0]);
    }

    // Gallery bulk upload
    if (t.id === 'galUp' && t.files.length) { uploadGallery(t.files); }

    // Image picker inside blog / gallery modals
    if (t.id === 'imgIn' && t.files[0]) {
      resizeImage(t.files[0], 1400).then(img => { pendingImg = img; $('#imgPrev').src = img; }, () => toast('Could not read image', 'fa-triangle-exclamation'));
    }

    // Import backup
    if (t.id === 'importIn' && t.files[0]) {
      t.files[0].text().then(txt => {
        try { const d = JSON.parse(txt); if (!d.store || !Array.isArray(d.meds)) throw 0; D = d; D.stockLog = D.stockLog || []; D.nextId = D.nextId || Math.max(0, ...D.meds.map(m => m.id)) + 1; persist('Backup imported'); render(); }
        catch (err) { toast('Invalid backup file', 'fa-triangle-exclamation'); }
      });
    }
  });

  /* ---------- Drag & drop for gallery ---------- */
  ['dragover', 'dragenter'].forEach(ev => document.addEventListener(ev, e => { const z = e.target.closest && e.target.closest('#dropZone'); if (z) { e.preventDefault(); z.classList.add('over'); } }));
  ['dragleave', 'drop'].forEach(ev => document.addEventListener(ev, e => { const z = e.target.closest && e.target.closest('#dropZone'); if (z) { e.preventDefault(); z.classList.remove('over'); if (ev === 'drop') uploadGallery(e.dataTransfer.files); } }));

  /* ---------- Forms ---------- */
  document.addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target;
    if (f.id === 'medForm') {
      const d = Object.fromEntries(new FormData(f));
      ['stock', 'mrp', 'purchase', 'selling', 'gst'].forEach(k => d[k] = Math.max(0, +d[k] || 0));
      d.stock = Math.round(d.stock); d.rx = f.rx.checked;
      ['name', 'generic', 'company', 'category', 'pack', 'batch', 'desc'].forEach(k => d[k] = (d[k] || '').trim());
      if (d.selling > d.mrp) return $('#formErr').textContent = 'Selling rate cannot be above MRP.';
      if (d.purchase > d.mrp) return $('#formErr').textContent = 'Purchase rate cannot be above MRP.';
      const id = +f.dataset.id;
      if (id) Object.assign(D.meds.find(m => m.id === id), d);
      else { d.id = D.nextId++; d.image = 'images/hero-medicines.jpg'; D.meds.push(d); }
      persist(id ? 'Medicine updated' : 'Medicine added'); closeModal(); render();
    }
    const fd = () => { const d = Object.fromEntries(new FormData(f)); Object.keys(d).forEach(k => d[k] = String(d[k]).trim()); return d; };
    if (f.id === 'aboutForm') { Object.assign(D.about, fd()); persist('About page saved'); render(); }
    if (f.id === 'revAdminForm') { const d = fd(); D.reviews.push({ id: nextIdOf(D.reviews), name: d.name, city: d.city, rating: +d.rating, text: d.text, date: d.date, visible: true }); persist('Review added'); closeModal(); render(); }
    if (f.id === 'faqForm') { const d = fd(), id = +f.dataset.id; if (id) Object.assign(D.faqs.find(x => x.id === id), d); else D.faqs.push({ id: nextIdOf(D.faqs), ...d }); persist(id ? 'FAQ updated' : 'FAQ added'); closeModal(); render(); }
    if (f.id === 'galForm') { const d = fd(), g = D.gallery.find(x => x.id === +f.dataset.id), old = { ...g }; Object.assign(g, d, { img: pendingImg || g.img }); if (!persist('Image updated')) Object.assign(g, old); closeModal(); render(); }
    if (f.id === 'postForm') {
      const d = fd(), id = +f.dataset.id;
      d.published = f.published.checked;
      d.cover = pendingImg || phCover(d.category, '#0f766e', '#14b8a6');
      let post;
      if (id) { post = D.blog.find(x => x.id === id); Object.assign(post, d); } else { post = { id: nextIdOf(D.blog), ...d }; D.blog.push(post); }
      if (!persist(id ? 'Post updated' : (d.published ? 'Post published' : 'Draft saved')) && !id) D.blog = D.blog.filter(x => x !== post);
      pendingImg = null; closeModal(); render();
    }
    if (f.id === 'storeForm') {
      const d = Object.fromEntries(new FormData(f));
      Object.keys(d).forEach(k => d[k] = String(d[k]).trim());
      d.showPtr = f.showPtr.checked;
      d.verified = true;
      Object.assign(D.store, d);
      persist('Store details saved'); render();
    }
  });

  go(location.hash.slice(1) || 'dashboard');
})();
