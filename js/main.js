/* ==========================================================
   Sanjeevani Medical Store - Public website script (vanilla JS)
   ========================================================== */
(() => {
  const DATA = DB.load();
  const S = DATA.store;
  const page = document.body.dataset.page;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- Header (Nika-inspired Two-Tier Royal Navy Header · 5 Main Links) ---------- */
  const NAV = [
    ['index.html', 'Home', 'fa-house', 'home'],
    ['medicines.html', 'Medicines', 'fa-pills', 'medicines'],
    ['rate-list.html', 'Rate List', 'fa-tags', 'rates'],
    ['about.html', 'About', 'fa-circle-info', 'about'],
    ['contact.html', 'Contact', 'fa-envelope', 'contact']
  ];
  const MORE = [
    ['blog.html', 'Blog', 'fa-newspaper', 'blog'],
    ['reviews.html', 'Reviews', 'fa-star', 'reviews'],
    ['faq.html', 'FAQ', 'fa-circle-question', 'faq'],
    ['gallery.html', 'Gallery', 'fa-images', 'gallery'],
    ['privacy-policy.html', 'Privacy Policy', 'fa-shield-halved', 'privacy'],
    ['terms.html', 'Terms', 'fa-file-contract', 'terms']
  ];
  const link = ([h, l, i, k]) => `<a href="${h}" class="${k === page ? 'active' : ''}"><i class="fa-solid ${i}"></i>${l}</a>`;
  const hdrCats = [...new Set(DATA.meds.map(m => m.category))].sort();
  $('#site-header').outerHTML = `
  <header class="hdr nika-hdr">
    <div class="nika-top-bar">
      <div class="container nika-top-inner">
        <a href="index.html" class="logo nika-logo"><span class="logo-mark"><i class="fa-solid fa-staff-snake"></i></span>
          <span>${esc(S.name)}<small>${esc(S.type)} · ${esc(S.lic20)}</small></span></a>
        <form class="nika-search" id="topSearch" action="medicines.html" role="search">
          <select name="cat" aria-label="Category filter">
            <option value="">All</option>
            ${hdrCats.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('')}
          </select>
          <input name="q" type="search" placeholder="Search medicines, salts or company..." aria-label="Search medicines">
          <button type="submit" aria-label="Search"><i class="fa-solid fa-magnifying-glass"></i></button>
        </form>
        <div class="nika-top-actions">
          <a href="tel:${esc(S.phone.replace(/\s/g, ''))}" class="nika-phone-pill"><i class="fa-solid fa-phone"></i><span>${esc(S.phone)}</span></a>
          <a href="admin.html" class="nika-icon-act" title="Admin panel" aria-label="Open admin panel"><i class="fa-solid fa-user-shield"></i></a>
          <a href="rate-list.html" class="nika-icon-act" title="Rate list" aria-label="Open rate list"><i class="fa-solid fa-tags"></i><span class="nika-cnt">${DATA.meds.length}</span></a>
          <button class="nika-icon-act menu-btn" id="menuBtn" aria-label="Open menu" aria-expanded="false" aria-controls="drawer"><i class="fa-solid fa-bars-staggered"></i></button>
        </div>
      </div>
    </div>
    <div class="nika-sub-bar">
      <div class="container nika-sub-inner">
        <nav class="nav nika-nav" id="nav">${NAV.map(link).join('')}</nav>
        <div class="nika-sub-right">
          <a href="index.html#hospitalAffiliation"><i class="fa-solid fa-hospital"></i>Hospital Affiliation</a>
          <a href="gallery.html"><i class="fa-solid fa-certificate"></i>Certificates</a>
        </div>
      </div>
    </div>
  </header>`;
  // Side drawer (mobile / tablet navigation)
  const dlink = ([h, l, i, k]) => `<a href="${h}" class="drawer-link ${k === page ? 'active' : ''}"><span class="di"><i class="fa-solid ${i}"></i></span>${l}<i class="fa-solid fa-chevron-right chev"></i></a>`;
  document.body.insertAdjacentHTML('beforeend', `
    <div class="overlay" id="navOv"></div>
    <aside class="drawer" id="drawer" aria-label="Site navigation" aria-hidden="true">
      <div class="drawer-hd"><a href="index.html" class="logo"><span class="logo-mark"><i class="fa-solid fa-staff-snake"></i></span><span>${esc(S.name)}<small>Licensed pharmacy</small></span></a>
        <button class="icon-btn" id="drawerClose" aria-label="Close menu"><i class="fa-solid fa-xmark"></i></button></div>
      <form class="drawer-search" action="medicines.html" role="search"><i class="fa-solid fa-magnifying-glass"></i><input class="input" name="q" type="search" placeholder="Search medicines" aria-label="Search medicines"></form>
      <div class="drawer-sec"><div class="drawer-label">Menu</div>${NAV.map(dlink).join('')}</div>
      <div class="drawer-sec" style="padding-top:0"><div class="drawer-label">More</div>${MORE.map(dlink).join('')}${dlink(['admin.html', 'Admin panel', 'fa-user-shield', 'admin'])}</div>
      <div class="drawer-cta"><a class="btn" href="tel:${esc(S.phone.replace(/\s/g, ''))}"><i class="fa-solid fa-phone"></i>Call</a><a class="btn wa" href="https://wa.me/${esc(S.whatsapp)}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i>WhatsApp</a></div>
      <div class="drawer-ft"><span><i class="fa-solid fa-clock"></i> ${esc(S.hours)}</span><span>DL 20B <b>${esc(S.lic20)}</b></span><span>DL 21B <b>${esc(S.lic21)}</b></span></div>
    </aside>`);
  const menuBtn = $('#menuBtn'), drawer = $('#drawer'), navOv = $('#navOv');
  const setDrawer = open => {
    drawer.classList.toggle('open', open); navOv.classList.toggle('open', open);
    document.body.classList.toggle('lock', open);
    drawer.setAttribute('aria-hidden', !open); menuBtn.setAttribute('aria-expanded', open);
    if (open) setTimeout(() => $('#drawerClose').focus(), 50); else menuBtn.focus({ preventScroll: true });
  };
  menuBtn.addEventListener('click', () => setDrawer(true));
  $('#drawerClose').addEventListener('click', () => setDrawer(false));
  navOv.addEventListener('click', () => setDrawer(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && drawer.classList.contains('open')) setDrawer(false); });
  matchMedia('(min-width:961px)').addEventListener('change', e => { if (e.matches) setDrawer(false); });
  // swipe left to close
  let tx = null;
  drawer.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  drawer.addEventListener('touchend', e => { if (tx !== null && e.changedTouches[0].clientX - tx < -60) setDrawer(false); tx = null; });

  /* ---------- Footer ---------- */
  const tel = S.phone.replace(/\s/g, '');
  const wa = 'https://wa.me/' + S.whatsapp;
  $('#site-footer').outerHTML = `
  <footer class="ftr"><div class="container">
    <div class="ftr-grid">
      <div class="about">
        <a href="index.html" class="logo" style="color:#fff"><span class="logo-mark"><i class="fa-solid fa-staff-snake"></i></span>${esc(S.name)}</a>
        <p>${esc(S.tagline)}. Genuine medicines, a registered pharmacist on duty and prices never above MRP.</p>
        <div class="lic">
          <span><i class="fa-solid fa-certificate" style="color:#c4b5fd"></i> DL 20B: <b>${esc(S.lic20)}</b></span>
          <span><i class="fa-solid fa-certificate" style="color:#c4b5fd"></i> DL 21B: <b>${esc(S.lic21)}</b></span>
          <span><i class="fa-solid fa-user-doctor" style="color:#c4b5fd"></i> ${esc(S.pharmacist)} · <b>${esc(S.regNo)}</b></span>
        </div>
      </div>
      <div class="links"><h4>Quick links</h4><ul>
        <li><a href="index.html"><i class="fa-solid fa-chevron-right"></i>Home</a></li>
        <li><a href="medicines.html"><i class="fa-solid fa-chevron-right"></i>Medicines</a></li>
        <li><a href="rate-list.html"><i class="fa-solid fa-chevron-right"></i>Rate List</a></li>
        <li><a href="about.html"><i class="fa-solid fa-chevron-right"></i>About us</a></li>
        <li><a href="blog.html"><i class="fa-solid fa-chevron-right"></i>Blog</a></li>
        <li><a href="contact.html"><i class="fa-solid fa-chevron-right"></i>Contact</a></li></ul></div>
      <div class="links"><h4>Help</h4><ul>
        <li><a href="reviews.html"><i class="fa-solid fa-chevron-right"></i>Reviews</a></li>
        <li><a href="faq.html"><i class="fa-solid fa-chevron-right"></i>FAQ</a></li>
        <li><a href="gallery.html"><i class="fa-solid fa-chevron-right"></i>Gallery</a></li>
        <li><a href="privacy-policy.html"><i class="fa-solid fa-chevron-right"></i>Privacy Policy</a></li>
        <li><a href="terms.html"><i class="fa-solid fa-chevron-right"></i>Terms</a></li>
        <li><a href="admin.html"><i class="fa-solid fa-chevron-right"></i>Admin panel</a></li></ul></div>
      <div class="contact info"><h4>Contact us</h4><ul>
        <li><i class="fa-solid fa-location-dot"></i><span>${esc(S.address)}</span></li>
        <li><i class="fa-solid fa-phone"></i><a href="tel:${esc(tel)}">${esc(S.phone)}</a></li>
        <li><i class="fa-solid fa-envelope"></i><a href="mailto:${esc(S.email)}">${esc(S.email)}</a></li>
        <li><i class="fa-solid fa-clock"></i><span>${esc(S.hours)}</span></li></ul>
        <div class="socials"><a href="${esc(wa)}" target="_blank" rel="noopener" aria-label="WhatsApp"><i class="fa-brands fa-whatsapp"></i></a><a href="tel:${esc(tel)}" aria-label="Call"><i class="fa-solid fa-phone"></i></a><a href="mailto:${esc(S.email)}" aria-label="Email"><i class="fa-solid fa-envelope"></i></a><a href="https://maps.google.com/?q=${encodeURIComponent(S.address)}" target="_blank" rel="noopener" aria-label="Map"><i class="fa-solid fa-map-location-dot"></i></a></div>
      </div>
    </div>
    <div class="ftr-bottom"><span>© ${new Date().getFullYear()} ${esc(S.name)} · GSTIN ${esc(S.gstin)}</span>
    <span>All medicines are dispensed under the supervision of a registered pharmacist.</span></div>
  </div></footer>
  <a class="wa-float" href="${esc(wa)}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp"><i class="fa-brands fa-whatsapp"></i></a>
  <nav class="mob-app-nav" aria-label="Mobile quick navigation">
    ${[
      ['index.html', 'Home', 'fa-house', 'home'],
      ['medicines.html', 'Medicines', 'fa-pills', 'medicines'],
      ['rate-list.html', 'Rates', 'fa-tags', 'rates'],
      ['about.html', 'Hospital', 'fa-hospital', 'about'],
      ['contact.html', 'Contact', 'fa-phone', 'contact']
    ].map(([h, l, i, k]) => `<a href="${h}" class="${k === page ? 'active' : ''}"><span class="mob-ico"><i class="fa-solid ${i}"></i></span><span>${l}</span></a>`).join('')}
  </nav>`;

  /* ---------- Shared UI ---------- */
  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal" id="modal" role="dialog" aria-modal="true"><div class="modal-box">
      <div class="modal-hd"><h3 id="modalTitle"></h3><button class="icon-btn" data-close aria-label="Close"><i class="fa-solid fa-xmark"></i></button></div>
      <div class="modal-bd" id="modalBody"></div></div></div>
    <div class="toast" id="toast"><i class="fa-solid fa-circle-check"></i><span></span></div>`);
  const modal = $('#modal');
  const openModal = (title, html) => { $('#modalTitle').textContent = title; $('#modalBody').innerHTML = html; modal.classList.add('open'); document.body.style.overflow = 'hidden'; };
  const closeModal = () => { modal.classList.remove('open'); document.body.style.overflow = ''; };
  modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('[data-close]')) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
  const toast = msg => { const t = $('#toast'); t.querySelector('span').textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2400); };

  // Fill [data-s="key"] with store values
  $$('[data-s]').forEach(el => { el.textContent = S[el.dataset.s] ?? ''; });
  $$('[data-today]').forEach(el => { el.textContent = fmtDate(todayStr()); });

  const drawQR = () => $$('[data-qr]').forEach(el => {
    el.innerHTML = '';
    const size = +el.dataset.qr || 140;
    if (window.QRCode) new QRCode(el, { text: S.website, width: size, height: size, colorDark: '#0f172a', colorLight: '#ffffff', correctLevel: QRCode.CorrectLevel.M });
    else el.textContent = 'QR unavailable';
  });

  const avatar = (cls = '') => S.photo
    ? `<img class="avatar ${cls}" src="${esc(S.photo)}" alt="Photograph of pharmacist ${esc(S.pharmacist)}">`
    : `<div class="avatar ${cls}" aria-label="Pharmacist photo placeholder"><i class="fa-solid fa-user-doctor"></i></div>`;
  $$('[data-avatar]').forEach(el => el.outerHTML = avatar(el.dataset.avatar));

  const updateNotice = () => {
    const last = lastUpdate(DATA), n = daysSince(last), late = n > 7;
    return `<div class="notice ${late ? 'late' : ''}"><i class="fa-solid ${late ? 'fa-triangle-exclamation' : 'fa-rotate'}"></i>
      <div><b>Stock last updated on ${esc(fmtDate(last))}</b> <span class="small">(${n === 0 ? 'today' : n + ' day' + (n > 1 ? 's' : '') + ' ago'})</span>
      <div class="small">Medicine stock is updated every week.${late ? ' Update is overdue.' : ''}</div></div></div>`;
  };
  $$('[data-update-notice]').forEach(el => el.innerHTML = updateNotice());

  const statusBadge = m => { const s = stockStatus(m); return `<span class="badge b-${s.key}"><i class="fa-solid ${s.icon}"></i>${s.label}</span>`; };
  const medImg = m => m.image || 'images/hero-medicines.jpg';

  const medCard = m => {
    const d = discountPct(m), c = catColor(m.category);
    return `
    <button class="med" data-med="${m.id}" aria-label="View full details for ${esc(m.name)}">
      <div class="med-img-wrap">
        <img src="${esc(medImg(m))}" alt="${esc(m.name)} medicine box" loading="lazy">
        <div class="med-img-badges">
          <span class="med-img-cat"><i class="fa-solid ${catIcon(m.category)}" style="color:${c}"></i>${esc(m.category)}</span>
          ${d > 0 ? `<span class="badge b-disc">${d}% OFF</span>` : ''}
        </div>
      </div>
      <div class="med-body">
        <div class="tags-row">${statusBadge(m)}${m.rx ? '<span class="badge b-rx"><i class="fa-solid fa-prescription"></i>Rx</span>' : '<span class="badge b-gray">OTC</span>'}</div>
        <div><h3>${esc(m.name)}</h3><div class="meta">${esc(m.generic)} · ${esc(m.company)} · ${esc(m.pack)}</div></div>
        <div class="med-foot"><div><span class="price">${money(m.selling)}</span>${m.mrp > m.selling ? `<span class="mrp">${money(m.mrp)}</span>` : ''}</div>
          <span class="go"><i class="fa-solid fa-arrow-right"></i></span></div>
      </div>
    </button>`;
  };

  const medTableHtml = (list, showPtrCol = false) => {
    if (!list.length) return '<div class="empty"><i class="fa-solid fa-magnifying-glass"></i>No medicine matches.</div>';
    return `<table class="rt med-rt">
      <thead><tr>
        <th style="width:44px">#</th>
        <th>Medicine &amp; Salt</th>
        <th>Category &amp; Pack</th>
        <th class="num">MRP</th>
        ${showPtrCol ? '<th class="num">PTR</th>' : ''}
        <th class="num">${showPtrCol ? 'Our Price (PTC)' : 'Selling rate'}</th>
        <th class="num">You Save</th>
        <th>Stock &amp; Expiry</th>
        <th class="num">Detail</th>
      </tr></thead>
      <tbody>
        ${list.map((m, i) => {
          const disc = discountPct(m);
          const saveAmt = Math.max(0, m.mrp - m.selling);
          const c = catColor(m.category);
          return `
          <tr class="med-row" data-med="${m.id}" tabindex="0" role="button" aria-label="View full details for ${esc(m.name)}">
            <td class="muted col-idx">${i + 1}</td>
            <td class="col-med">
              <div class="tbl-med">
                <img class="tbl-thumb" src="${esc(medImg(m))}" alt="${esc(m.name)}" loading="lazy">
                <div>
                  <b>${esc(m.name)}</b>${m.rx ? ' <span class="badge b-rx">Rx</span>' : ''}
                  <span class="sub">${esc(m.generic)} · ${esc(m.pack)}</span>
                </div>
              </div>
            </td>
            <td class="col-cat">
              <span class="badge b-gray" style="color:${c}"><i class="fa-solid ${catIcon(m.category)}"></i>${esc(m.category)}</span>
              <span class="sub" style="margin-top:4px">${esc(m.pack)} · GST ${m.gst}%</span>
            </td>
            <td class="num col-mrp"><span class="${m.mrp > m.selling ? 'mrp-tbl' : ''}">${money(m.mrp)}</span></td>
            ${showPtrCol ? `<td class="num muted col-ptr">${money(m.purchase)}</td>` : ''}
            <td class="num col-ptc"><b class="ptc-price">${money(m.selling)}</b></td>
            <td class="num col-save">${disc > 0 ? `<span class="badge b-disc">${disc}% OFF</span><span class="sub">Save ${money(saveAmt)}</span>` : '<span class="muted">—</span>'}</td>
            <td class="col-stock">${statusBadge(m)}<span class="sub" style="margin-top:4px">Exp ${esc(fmtDate(m.expiry))}</span></td>
            <td class="num col-act"><span class="row-view-btn"><i class="fa-solid fa-eye"></i>View</span></td>
          </tr>`;
        }).join('')}
      </tbody>
    </table>`;
  };

  const medDetail = m => {
    const s = stockStatus(m), disc = discountPct(m);
    return `
    <div class="detail-hero">
      <div class="detail-img-box">
        <img src="${esc(medImg(m))}" alt="${esc(m.name)} medicine box">
        ${disc > 0 ? `<span class="badge b-disc">${disc}% OFF MRP</span>` : ''}
      </div>
      <div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
          <span class="badge b-gray"><i class="fa-solid ${catIcon(m.category)}"></i>${esc(m.category)}</span>
          ${m.rx ? '<span class="badge b-rx"><i class="fa-solid fa-prescription"></i>Prescription required (Rx)</span>' : '<span class="badge b-ok"><i class="fa-solid fa-check"></i>No prescription needed</span>'}
          ${statusBadge(m)}
        </div>
        <p class="muted" style="margin-bottom:14px">${esc(m.desc || '')}</p>
        <div class="pgrid" style="margin-bottom:0">
          <div class="card" style="padding:14px"><span class="small muted">Our price (PTC)</span><div class="price" style="color:var(--pri)">${money(m.selling)}</div></div>
          <div class="card" style="padding:14px"><span class="small muted">MRP</span><div class="price">${money(m.mrp)}</div></div>
          <div class="card" style="padding:14px"><span class="small muted">You save</span><div class="price" style="color:#15803d">${disc}%</div></div>
        </div>
      </div>
    </div>
    <div class="detail-clinical">
      <div class="clinical-pill"><b><i class="fa-solid fa-notes-medical"></i>Usage / Dosage</b><p>${esc(m.dosage || 'Use strictly as directed by your doctor or pharmacist.')}</p></div>
      <div class="clinical-pill"><b><i class="fa-solid fa-temperature-low"></i>Storage</b><p>${esc(m.storage || 'Store in a cool, dry place below 30°C away from sunlight.')}</p></div>
      <div class="clinical-pill"><b><i class="fa-solid fa-triangle-exclamation"></i>Caution</b><p>${esc(m.caution || 'Keep out of reach of children. Check expiry date before use.')}</p></div>
    </div>
    <dl class="dl">
      <dt><i class="fa-solid fa-flask"></i>Salt / generic</dt><dd>${esc(m.generic)}</dd>
      <dt><i class="fa-solid fa-industry"></i>Manufacturer</dt><dd>${esc(m.company)}</dd>
      <dt><i class="fa-solid fa-box"></i>Pack size</dt><dd>${esc(m.pack)}</dd>
      <dt><i class="fa-solid fa-barcode"></i>Batch no.</dt><dd>${esc(m.batch)}</dd>
      <dt><i class="fa-solid fa-calendar-xmark"></i>Expiry</dt><dd>${esc(fmtDate(m.expiry))}</dd>
      ${S.showPtr ? `<dt><i class="fa-solid fa-tag"></i>PTR</dt><dd>${money(m.purchase)}</dd>` : ''}
      <dt><i class="fa-solid fa-percent"></i>GST</dt><dd>${m.gst}% (included)</dd>
      <dt><i class="fa-solid fa-warehouse"></i>Availability</dt><dd>${m.stock > 0 ? m.stock + ' packs in store' : 'Currently out of stock'}</dd>
    </dl>
    <div class="btn-row" style="margin-top:22px">
      <a class="btn" href="https://wa.me/${esc(S.whatsapp)}?text=${encodeURIComponent('Hi, is ' + m.name + ' available?')}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i>Enquire on WhatsApp</a>
      <a class="btn ghost" href="tel:${esc(S.phone.replace(/\s/g, ''))}"><i class="fa-solid fa-phone"></i>${esc(S.phone)}</a>
    </div>
    <p class="sample-note"><i class="fa-solid fa-circle-info"></i>Information only, not medical advice. ${s.key === 'out' ? 'Call the store to check restock date.' : ''}</p>`;
  };
  const openMedById = id => {
    const m = DATA.meds.find(x => x.id === +id);
    if (m) openModal(m.name, medDetail(m));
  };
  document.addEventListener('click', e => {
    const cz = e.target.closest('[data-cert-zoom]');
    if (cz) {
      openModal('Hospital Affiliation Certificate', `
        <div class="lightbox">
          <img src="${esc(cz.dataset.certZoom)}" alt="Official Hospital Affiliation Certificate">
          <div style="margin-top:14px;display:grid;gap:6px">
            <b>${esc(S.name)} — ${esc(S.type)}</b>
            <p class="muted small">Affiliated with <b>${esc(S.hospital || 'Example City Hospital, Lucknow')}</b> (${esc(S.hospitalReg || 'Verified Tie-up')}). Licensed under Form 20B (${esc(S.lic20)}) &amp; Form 21B (${esc(S.lic21)}).</p>
          </div>
          <div class="btn-row" style="margin-top:16px">
            <a href="gallery.html?type=affiliation" class="btn"><i class="fa-solid fa-images"></i>View All Certificates</a>
            <button type="button" class="btn ghost" data-close>Close</button>
          </div>
        </div>`);
      return;
    }
    const b = e.target.closest('[data-med]');
    if (!b) return;
    openMedById(b.dataset.med);
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const row = e.target.closest('tr[data-med]');
    if (!row) return;
    e.preventDefault();
    openMedById(row.dataset.med);
  });

  const cats = () => [...new Set(DATA.meds.map(m => m.category))].sort();
  const match = (m, q) => !q || (m.name + ' ' + m.generic + ' ' + m.company + ' ' + m.category).toLowerCase().includes(q.toLowerCase());

  /* ---------- Page: Home ---------- */
  if (page === 'home') {
    if ($('#heroSearch')) {
      $('#heroSearch').addEventListener('submit', e => {
        e.preventDefault();
        const q = $('#heroQ').value.trim();
        location.href = 'medicines.html' + (q ? '?q=' + encodeURIComponent(q) : '');
      });
    }
    /* Hero Auto-Slider */
    const heroSlider = $('#heroSlider'), heroTrack = $('#heroSlidesTrack'), heroDots = $('#heroDots');
    if (heroSlider && heroTrack && heroTrack.children.length) {
      const totalSlides = heroTrack.children.length;
      let hIdx = 0, hTimer = null;
      const drawHeroDots = () => {
        heroDots.innerHTML = Array.from({ length: totalSlides }, (_, i) =>
          `<button type="button" class="hero-dot ${i === hIdx ? 'active' : ''}" data-hslide="${i}" aria-label="Show hero slide ${i + 1}"></button>`).join('');
      };
      const goHero = n => {
        hIdx = (n + totalSlides) % totalSlides;
        heroTrack.style.transform = `translateX(-${hIdx * 100}%)`;
        drawHeroDots();
      };
      const startHero = () => {
        stopHero();
        hTimer = setInterval(() => goHero(hIdx + 1), 4000);
      };
      const stopHero = () => { if (hTimer) { clearInterval(hTimer); hTimer = null; } };
      $('#heroPrev').addEventListener('click', () => { goHero(hIdx - 1); startHero(); });
      $('#heroNext').addEventListener('click', () => { goHero(hIdx + 1); startHero(); });
      heroDots.addEventListener('click', e => { const d = e.target.closest('[data-hslide]'); if (!d) return; goHero(+d.dataset.hslide); startHero(); });
      heroSlider.addEventListener('mouseenter', stopHero);
      heroSlider.addEventListener('mouseleave', startHero);
      heroSlider.addEventListener('focusin', stopHero);
      heroSlider.addEventListener('focusout', startHero);
      goHero(0);
      startHero();
    }

    const dealCard = m => {
      const disc = discountPct(m);
      const pctStock = Math.min(100, Math.max(8, Math.round((m.stock / 300) * 100)));
      return `
      <button class="nika-deal-card" data-med="${m.id}" aria-label="View ${esc(m.name)}">
        <div class="nika-deal-badges">
          ${disc > 0 ? `<span class="nika-b-off">-${disc}%</span>` : ''}
          ${m.rx ? '<span class="nika-b-feat">Rx</span>' : '<span class="nika-b-feat">Popular</span>'}
        </div>
        <div class="nika-deal-img"><img src="${esc(medImg(m))}" alt="${esc(m.name)}" loading="lazy"></div>
        <div class="nika-stock-meta"><span>Stock: <b>${m.stock}</b></span><span>${esc(m.pack)}</span></div>
        <div class="nika-stock-bar"><i style="width:${pctStock}%"></i></div>
        <div class="nika-deal-brand">${esc(m.company)}</div>
        <h3>${esc(m.name)}</h3>
        <div class="nika-deal-sub">${esc(m.generic)}</div>
        <div class="nika-deal-price">
          <b>${money(m.selling)}</b>
          ${m.mrp > m.selling ? `<s>${money(m.mrp)}</s>` : ''}
        </div>
      </button>`;
    };

    const CAT_SHOWCASE = {
      'Fever & Pain': 'images/med-01-paracetamol.jpg',
      'Antibiotic': 'images/med-02-azithromycin.jpg',
      'Diabetes': 'images/hero-slide-coldchain.jpg',
      'Heart & BP': 'images/med-06-amlodipine.jpg',
      'Stomach Care': 'images/med-09-ors.jpg',
      'Vitamins': 'images/hero-slide-wellness.jpg',
      'Allergy': 'images/med-12-cetirizine.svg',
      'Skin Care': 'images/med-13-clotrimazole.jpg',
      'First Aid': 'images/med-14-antiseptic.svg',
      'Cold & Cough': 'images/med-17-cough-syrup.jpg',
      'Respiratory': 'images/med-18-inhaler.svg',
      'Eye Care': 'images/med-19-eye-drops.svg'
    };
    const catGrid = $('#catGrid');
    catGrid.innerHTML = cats().map(c => {
      const items = DATA.meds.filter(m => m.category === c);
      const thumb = CAT_SHOWCASE[c] || (items[0] ? medImg(items[0]) : 'images/hero-medicines.jpg');
      return `<a class="nika-cat-item" href="medicines.html?cat=${encodeURIComponent(c)}">
        <div class="nika-cat-thumb"><img src="${esc(thumb)}" alt="${esc(c)}" loading="lazy"></div>
        <b>${esc(c)}</b>
        <span>${items.length} medicine${items.length > 1 ? 's' : ''}</span>
      </a>`;
    }).join('');
    if ($('#catPrev') && $('#catNext')) {
      $('#catPrev').addEventListener('click', () => catGrid.scrollBy({ left: -280, behavior: 'smooth' }));
      $('#catNext').addEventListener('click', () => catGrid.scrollBy({ left: 280, behavior: 'smooth' }));
    }

    if ($('#dealsGrid')) {
      const topDeals = [...DATA.meds].filter(m => m.stock > 0).sort((a, b) => discountPct(b) - discountPct(a)).slice(0, 5);
      $('#dealsGrid').innerHTML = topDeals.map(dealCard).join('');
    }

    const popCats = ['', 'Fever & Pain', 'Antibiotic', 'Diabetes', 'Heart & BP', 'Vitamins'];
    let activePop = '';
    const renderFeatured = (animate = false) => {
      const list = DATA.meds.filter(m => m.stock > 0 && (!activePop || m.category === activePop)).slice(0, 8);
      $('#featured').innerHTML = list.map(medCard).join('');
      if (animate) animateEls('#featured .med');
    };
    if ($('#popTabs')) {
      const drawPopTabs = () => {
        $('#popTabs').innerHTML = popCats.map(c =>
          `<button type="button" class="nika-tab ${c === activePop ? 'active' : ''}" data-ptab="${esc(c)}">${c ? esc(c) : 'All Medicines'}</button>`).join('');
      };
      $('#popTabs').addEventListener('click', e => {
        const b = e.target.closest('[data-ptab]'); if (!b) return;
        activePop = b.dataset.ptab; drawPopTabs(); renderFeatured(true);
      });
      drawPopTabs();
    }
    renderFeatured(false);
    if ($('#homeRatePreview')) {
      $('#homeRatePreview').innerHTML = medTableHtml(DATA.meds.slice(0, 6), S.showPtr);
    }
    const packs = DATA.meds.reduce((a, m) => a + m.stock, 0);
    const avgDisc = DATA.meds.length ? Math.round(DATA.meds.reduce((a, m) => a + discountPct(m), 0) / DATA.meds.length) : 0;
    if ($('#sMeds')) $('#sMeds').textContent = DATA.meds.length;
    if ($('#sCats')) $('#sCats').textContent = cats().length;
    if ($('#sDisc')) $('#sDisc').textContent = avgDisc + '%';
    if ($('#fPacks')) $('#fPacks').textContent = packs.toLocaleString('en-IN') + '+';
    if ($('#fUpd')) $('#fUpd').textContent = fmtDate(lastUpdate(DATA));
    if ($('#ctaWa')) {
      $('#ctaWa').href = 'https://wa.me/' + S.whatsapp + '?text=' + encodeURIComponent('Hi, I want to check medicine availability.');
      $('#ctaWa').target = '_blank';
    }
    if ($('#ctaCall')) $('#ctaCall').href = 'tel:' + S.phone.replace(/\s/g, '');
  }

  /* ---------- Page: Medicines ---------- */
  if (page === 'medicines') {
    const params = new URLSearchParams(location.search);
    let q = params.get('q') || '', cat = params.get('cat') || '', sort = 'name', avail = '', view = 'grid';
    $('#q').value = q;
    const chips = $('#chips');
    const drawChips = () => chips.innerHTML = ['', ...cats()].map(c => `<button class="chip ${c === cat ? 'active' : ''}" data-cat="${esc(c)}" style="--c:${c ? catColor(c) : 'var(--mut)'}">${c ? `<i class="fa-solid ${catIcon(c)}"></i>` : '<i class="fa-solid fa-border-all"></i>'}${c ? esc(c) : 'All'}</button>`).join('');
    const draw = () => {
      let list = DATA.meds.filter(m => match(m, q) && (!cat || m.category === cat) && (!avail || (avail === 'in' ? m.stock > 0 : avail === 'rx' ? m.rx : !m.rx)));
      list.sort(sort === 'low' ? (a, b) => a.selling - b.selling : sort === 'high' ? (a, b) => b.selling - a.selling : sort === 'disc' ? (a, b) => discountPct(b) - discountPct(a) : (a, b) => a.name.localeCompare(b.name));
      $('#resultCount').textContent = `Showing ${list.length} of ${DATA.meds.length} medicines`;
      const gridEl = $('#medGrid'), tblEl = $('#medTableWrap');
      if (view === 'table' && tblEl) {
        gridEl.style.display = 'none';
        tblEl.style.display = 'block';
        tblEl.innerHTML = medTableHtml(list, S.showPtr);
      } else {
        if (tblEl) tblEl.style.display = 'none';
        gridEl.style.display = 'grid';
        gridEl.innerHTML = list.length ? list.map(medCard).join('') : `<div class="empty card" style="grid-column:1/-1"><i class="fa-solid fa-magnifying-glass"></i>No medicine found. Try another name or category, or call ${esc(S.phone)}.</div>`;
      }
    };
    chips.addEventListener('click', e => { const c = e.target.closest('[data-cat]'); if (!c) return; cat = c.dataset.cat; drawChips(); draw(); });
    $('#q').addEventListener('input', e => { q = e.target.value; draw(); });
    $('#sort').addEventListener('change', e => { sort = e.target.value; draw(); });
    $('#avail').addEventListener('change', e => { avail = e.target.value; draw(); });
    $$('[data-view]').forEach(btn => btn.addEventListener('click', () => {
      view = btn.dataset.view;
      $$('[data-view]').forEach(b => b.classList.toggle('active', b === btn));
      draw();
    }));
    drawChips(); draw();
    const id = +params.get('id'); if (id) openMedById(id);
  }

  /* ---------- Page: Rate list ---------- */
  if (page === 'rates') {
    let q = '', cat = '', avail = '', sort = 'name';
    $('#rcat').innerHTML = '<option value="">All categories</option>' + cats().map(c => `<option>${esc(c)}</option>`).join('');
    const p = S.showPtr;
    $('#ptrNote').textContent = p ? 'PTR = Price to Retailer (purchase rate). PTC = Price to Customer (our selling rate).' : 'Selling rate is the price you pay at the counter.';

    if ($('#rateSummary')) {
      const inStk = DATA.meds.filter(m => m.stock > 0).length;
      const avgD = DATA.meds.length ? Math.round(DATA.meds.reduce((a, m) => a + discountPct(m), 0) / DATA.meds.length) : 0;
      const maxD = DATA.meds.length ? Math.max(...DATA.meds.map(discountPct)) : 0;
      const K = (ico, c, val, lbl) => `<div class="card kpi"><span class="ki tint" style="--c:${c}"><i class="fa-solid ${ico}"></i></span><div><b>${val}</b><span>${lbl}</span></div></div>`;
      $('#rateSummary').innerHTML =
        K('fa-pills', '#4338ca', DATA.meds.length, 'Total medicines listed') +
        K('fa-circle-check', '#16a34a', `${inStk} / ${DATA.meds.length}`, 'Currently in stock') +
        K('fa-percent', '#d97706', `${avgD}% avg`, 'Discount below MRP') +
        K('fa-tags', '#0284c7', `Up to ${maxD}%`, 'Maximum savings');
    }

    const rChips = $('#rChips');
    const drawChips = () => {
      if (!rChips) return;
      rChips.innerHTML = ['', ...cats()].map(c => `<button class="chip ${c === cat ? 'active' : ''}" data-rcat="${esc(c)}" style="--c:${c ? catColor(c) : 'var(--mut)'}">${c ? `<i class="fa-solid ${catIcon(c)}"></i>` : '<i class="fa-solid fa-border-all"></i>'}${c ? esc(c) : 'All Categories'}</button>`).join('');
    };

    const getFiltered = () => {
      const list = DATA.meds.filter(m => match(m, q) && (!cat || m.category === cat) && (!avail || (avail === 'in' ? m.stock > 0 : avail === 'rx' ? m.rx : !m.rx)));
      return list.sort(sort === 'low' ? (a, b) => a.selling - b.selling : sort === 'high' ? (a, b) => b.selling - a.selling : sort === 'disc' ? (a, b) => discountPct(b) - discountPct(a) : (a, b) => a.name.localeCompare(b.name));
    };

    const draw = () => {
      const list = getFiltered();
      if ($('#rateCount')) $('#rateCount').textContent = `Showing ${list.length} of ${DATA.meds.length} medicines`;
      $('#rateTable').innerHTML = medTableHtml(list, p);
    };

    if (rChips) {
      rChips.addEventListener('click', e => {
        const b = e.target.closest('[data-rcat]'); if (!b) return;
        cat = b.dataset.rcat; $('#rcat').value = cat; drawChips(); draw();
      });
    }
    $('#rq').addEventListener('input', e => { q = e.target.value; draw(); });
    $('#rcat').addEventListener('change', e => { cat = e.target.value; drawChips(); draw(); });
    if ($('#ravail')) $('#ravail').addEventListener('change', e => { avail = e.target.value; draw(); });
    if ($('#rsort')) $('#rsort').addEventListener('change', e => { sort = e.target.value; draw(); });
    if ($('#csvBtn')) $('#csvBtn').addEventListener('click', () => {
      const list = getFiltered();
      const qv = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const head = ['#', 'Medicine', 'Salt', 'Company', 'Category', 'Pack', 'MRP', ...(p ? ['PTR'] : []), 'Selling (PTC)', 'Discount %', 'GST %', 'Stock', 'Expiry'].map(qv).join(',');
      const rows = list.map((m, i) => [i + 1, m.name, m.generic, m.company, m.category, m.pack, m.mrp, ...(p ? [m.purchase] : []), m.selling, discountPct(m), m.gst, m.stock, m.expiry].map(qv).join(','));
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['\ufeff' + [head, ...rows].join('\n')], { type: 'text/csv;charset=utf-8' }));
      a.download = `sanjeevani-rate-list-${todayStr()}.csv`;
      a.click();
      toast('Rate list CSV downloaded');
    });
    $('#printBtn').addEventListener('click', () => window.print());
    drawChips();
    draw();
  }

  /* ---------- Legal pages: highlight TOC ---------- */
  if (page === 'privacy' || page === 'terms') {
    const links = $$('.toc a');
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id));
    }), { rootMargin: '-30% 0px -60% 0px' });
    $$('.legal h2[id]').forEach(h => io.observe(h));
  }

  /* ---------- GSAP + ScrollTrigger & Reveal ---------- */
  const animateEls = sel => {
    if (!window.gsap) return;
    const els = $$(sel);
    if (!els.length) return;
    gsap.fromTo(els, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.42, stagger: 0.04, ease: 'power2.out', clearProps: 'transform,opacity', overwrite: true });
  };

  const batchSel = [
    '.nika-trust-item', '.nika-cat-item', '.nika-promo-card', '.nika-deal-card',
    '.med', '.fcard', '.rcard', '.bcard', '.gitem', '.faq-item', '.kpi',
    '.cert-frame-card', '.team-mini-card', '.hosp-meta-item', '.step', '.mv',
    '.med-rt tbody tr.med-row', '.cinfo', '.legal section'
  ].join(', ');

  const bindScrollBatch = () => {
    if (!window.gsap || !window.ScrollTrigger) return;
    const targets = $$(batchSel).filter(el => !el.dataset.gsapBound);
    if (!targets.length) return;
    targets.forEach(el => { el.dataset.gsapBound = '1'; });
    ScrollTrigger.batch(targets, {
      start: 'top 92%',
      once: true,
      onEnter: batch => gsap.from(batch, {
        y: 24, opacity: 0, duration: 0.55, stagger: 0.055, ease: 'power2.out',
        clearProps: 'transform,opacity', overwrite: true
      })
    });
    ScrollTrigger.refresh();
  };

  const reveal = () => {
    const rv = $$('.reveal:not(.in)');
    if (window.gsap && window.ScrollTrigger) {
      rv.forEach(el => el.classList.add('in'));
      bindScrollBatch();
      return;
    }
    if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const ro = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); ro.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
      rv.forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + 'ms'; ro.observe(el); });
    } else rv.forEach(el => el.classList.add('in'));
  };

  const initGSAP = () => {
    if (!window.gsap || !window.ScrollTrigger) { reveal(); return; }
    gsap.registerPlugin(ScrollTrigger);
    $$('.reveal').forEach(el => el.classList.add('in'));

    const heroItems = $$('.nika-slide:first-child .nika-slide-copy > *, .nika-slide:first-child .nika-slide-art, .page-hd h1, .page-hd p, .page-hd-visual');
    if (heroItems.length) {
      gsap.from(heroItems, { y: 22, opacity: 0, duration: 0.65, stagger: 0.08, ease: 'power3.out', clearProps: 'transform,opacity' });
    }

    $$('.sec-head, .nika-center-head, .nika-row-head, .hosp-msg-head, .hosp-quote, .cta').forEach(el => {
      gsap.from(el, {
        y: 22, opacity: 0, duration: 0.58, ease: 'power2.out', clearProps: 'transform,opacity',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true }
      });
    });

    bindScrollBatch();
    // Re-bind after pages.js populates dynamic FAQ/Blog/Reviews/Gallery
    requestAnimationFrame(() => bindScrollBatch());
  };

  drawQR();
  initGSAP();
  window.SITE = { DATA, S, $, $$, toast, openModal, closeModal, medCard, drawQR, reveal, save: () => DB.save(DATA) };
})();
