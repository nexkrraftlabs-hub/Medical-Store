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
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); $('#sidebar').classList.remove('open'); } });
  const toast = (msg, icon = 'fa-circle-check') => { const t = $('#toast'); t.querySelector('i').className = 'fa-solid ' + icon; t.querySelector('span').textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2400); };
  const persist = msg => { if (!DB.save(D)) toast('Browser storage blocked: changes will be lost on reload', 'fa-triangle-exclamation'); else if (msg) toast(msg); };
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
    $('#sidebar').classList.remove('open');
    render();
    window.scrollTo(0, 0);
  };
  $$('.side-link').forEach(b => b.addEventListener('click', () => { location.hash = b.dataset.sec; }));
  window.addEventListener('hashchange', () => go(location.hash.slice(1)));
  $('#sbToggle').addEventListener('click', () => $('#sidebar').classList.toggle('open'));

  const refreshChrome = () => {
    $('#sbName').innerHTML = `${esc(D.store.name)}<small>Admin panel</small>`;
    const alerts = D.meds.filter(m => m.stock <= LOW_STOCK || monthsToExpiry(m) <= 3).length;
    $('#cntAlert').textContent = alerts || '';
    $('#cntAlert').style.display = alerts ? '' : 'none';
    document.title = 'Admin Panel | ' + D.store.name;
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
    return `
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
    el.innerHTML = list.length ? `<table><thead><tr><th>Medicine</th><th>Category</th><th>Batch</th><th>Expiry</th><th class="num">Stock</th><th class="num">Purchase</th><th class="num">Selling</th><th class="num">MRP</th><th class="num">Actions</th></tr></thead><tbody>
      ${list.map(m => `<tr><td><b>${esc(m.name)}</b>${m.rx ? ' <span class="badge b-rx">Rx</span>' : ''}<span class="sub">${esc(m.generic)} · ${esc(m.pack)}</span></td><td class="nowrap">${esc(m.category)}</td><td>${esc(m.batch)}</td><td class="nowrap">${expBadge(m)}</td><td class="num">${m.stock}<span class="sub">${badge(m)}</span></td><td class="num">${money(m.purchase)}</td><td class="num"><b>${money(m.selling)}</b></td><td class="num">${money(m.mrp)}</td>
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
    el.innerHTML = list.length ? `<table><thead><tr><th>Medicine</th><th class="num">Purchase (PTR)</th><th class="num">Selling (PTC)</th><th class="num">MRP</th><th class="num">GST %</th><th class="num">Margin ₹</th><th class="num">Margin %</th><th class="num">Disc. on MRP</th><th class="num">Stock</th></tr></thead><tbody>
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
          <div class="table-wrap"><table><thead><tr><th>Medicine</th><th>Batch</th><th>Expiry</th><th class="num">Stock (packs)</th><th>Status</th></tr></thead><tbody>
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
          <label class="field">Pharmacy type<span class="hint">Hospital pharmacies must show PTR and PTC</span><select class="select" name="type" style="width:100%">${['Retail Pharmacy', 'Hospital Pharmacy', 'Wholesale + Retail'].map(o => `<option ${o === s.type ? 'selected' : ''}>${o}</option>`).join('')}</select></label>
          ${f('gstin', 'GSTIN')}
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

    // Import backup
    if (t.id === 'importIn' && t.files[0]) {
      t.files[0].text().then(txt => {
        try { const d = JSON.parse(txt); if (!d.store || !Array.isArray(d.meds)) throw 0; D = d; D.stockLog = D.stockLog || []; D.nextId = D.nextId || Math.max(0, ...D.meds.map(m => m.id)) + 1; persist('Backup imported'); render(); }
        catch (err) { toast('Invalid backup file', 'fa-triangle-exclamation'); }
      });
    }
  });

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
      else { d.id = D.nextId++; D.meds.push(d); }
      persist(id ? 'Medicine updated' : 'Medicine added'); closeModal(); render();
    }
    if (f.id === 'storeForm') {
      const d = Object.fromEntries(new FormData(f));
      Object.keys(d).forEach(k => d[k] = String(d[k]).trim());
      d.showPtr = f.showPtr.checked;
      Object.assign(D.store, d);
      persist('Store details saved'); render();
    }
  });

  go(location.hash.slice(1) || 'dashboard');
})();
