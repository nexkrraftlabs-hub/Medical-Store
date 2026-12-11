/* ==========================================================
   Sanjeevani Medical Store - About, Contact, Reviews, FAQ,
   Gallery, Blog pages + home previews (vanilla JS)
   ========================================================== */
(() => {
  const { DATA, S, $, $$, toast, openModal, save, reveal } = window.SITE;
  const page = document.body.dataset.page;
  const A = DATA.about;
  const visibleReviews = () => DATA.reviews.filter(r => r.visible !== false);
  const avgRating = () => { const v = visibleReviews(); return v.length ? v.reduce((a, r) => a + r.rating, 0) / v.length : 0; };
  const initials = n => String(n).trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || '?';
  const published = () => DATA.blog.filter(b => b.published).sort((a, b) => b.date.localeCompare(a.date));

  /* ---------- Shared renderers ---------- */
  const reviewCard = r => `
    <article class="rcard reveal">
      <i class="fa-solid fa-quote-right quote"></i>
      <span class="stars" aria-label="${r.rating} out of 5 stars">${stars(r.rating)}</span>
      <p>${esc(r.text)}</p>
      <div class="who"><span class="ini">${esc(initials(r.name))}</span>
        <div><b>${esc(r.name)}</b>${r.sample ? ' <span class="badge b-gray">Sample</span>' : ''}<div class="small muted">${r.city ? esc(r.city) + ' · ' : ''}${esc(fmtDate(r.date))}</div></div></div>
    </article>`;

  const blogCard = b => `
    <a class="bcard reveal" href="blog.html?id=${b.id}">
      <div class="bimg"><img src="${esc(b.cover)}" alt="" loading="lazy"></div>
      <div class="bbody">
        <div class="bmeta"><span class="badge b-ok">${esc(b.category)}</span><span><i class="fa-regular fa-calendar"></i>${esc(fmtDate(b.date))}</span></div>
        <h3>${esc(b.title)}</h3><p>${esc(b.excerpt)}</p>
        <span class="more-link">Read article <i class="fa-solid fa-arrow-right"></i></span>
      </div>
    </a>`;

  const emptyBox = (icon, t) => `<div class="card empty" style="grid-column:1/-1"><i class="fa-solid ${icon}"></i>${t}</div>`;

  /* ---------- Home previews ---------- */
  if (page === 'home') {
    const rvAll = visibleReviews().sort((a, b) => b.date.localeCompare(a.date));
    const revEl = $('#homeReviews');
    if (rvAll.length) {
      revEl.innerHTML = rvAll.map(r => `<div class="rev-slide">${reviewCard(r).replace('class="rcard reveal"', 'class="rcard"')}</div>`).join('');
      $('#homeRevSub').innerHTML = `<span class="stars">${stars(avgRating())}</span> <b>${avgRating().toFixed(1)}</b> average from ${rvAll.length} verified Indian customer review${rvAll.length > 1 ? 's' : ''}`;

      const carousel = $('#homeRevCarousel'), dotsWrap = $('#homeRevDots');
      let idx = 0, timer = null;
      const perView = () => window.innerWidth <= 640 ? 1 : window.innerWidth <= 960 ? 2 : 3;
      const maxIdx = () => Math.max(0, rvAll.length - perView());
      const renderDots = () => {
        const total = maxIdx() + 1;
        dotsWrap.innerHTML = Array.from({ length: total }, (_, i) =>
          `<button type="button" class="rev-dot ${i === idx ? 'active' : ''}" data-slide="${i}" aria-label="Go to review slide ${i + 1}"></button>`).join('');
      };
      const goSlide = next => {
        const m = maxIdx();
        idx = next > m ? 0 : next < 0 ? m : next;
        const viewport = revEl.parentElement;
        const gap = parseFloat(getComputedStyle(revEl).gap) || 20;
        const pv = perView();
        const cardW = viewport ? (viewport.clientWidth - gap * (pv - 1)) / pv : 320;
        revEl.style.transform = `translateX(-${idx * (cardW + gap)}px)`;
        renderDots();
      };
      const startAuto = () => {
        stopAuto();
        if (maxIdx() === 0) return;
        timer = setInterval(() => goSlide(idx + 1), 3200);
      };
      const stopAuto = () => { if (timer) { clearInterval(timer); timer = null; } };

      $('#revPrev').addEventListener('click', () => { goSlide(idx - 1); startAuto(); });
      $('#revNext').addEventListener('click', () => { goSlide(idx + 1); startAuto(); });
      dotsWrap.addEventListener('click', e => { const d = e.target.closest('[data-slide]'); if (!d) return; goSlide(+d.dataset.slide); startAuto(); });
      carousel.addEventListener('mouseenter', stopAuto);
      carousel.addEventListener('mouseleave', startAuto);
      carousel.addEventListener('focusin', stopAuto);
      carousel.addEventListener('focusout', startAuto);
      window.addEventListener('resize', () => goSlide(Math.min(idx, maxIdx())));
      requestAnimationFrame(() => { goSlide(0); startAuto(); });
    } else {
      revEl.innerHTML = emptyBox('fa-star', 'No reviews yet. <a href="reviews.html#write">Be the first to write one.</a>');
    }
    const bl = published().slice(0, 3);
    const fq = DATA.faqs.slice(0, 5);
    $('#homeFaq').innerHTML = fq.length ? fq.map((f, i) => `<details class="faq-item reveal" ${i === 0 ? 'open' : ''}><summary>${esc(f.q)}<span class="pm"><i class="fa-solid fa-plus"></i></span></summary><div class="ans">${esc(f.a)}</div></details>`).join('')
      + (DATA.faqs.length > 5 ? `<a href="faq.html" class="btn ghost" style="margin-top:6px">See all ${DATA.faqs.length} questions <i class="fa-solid fa-arrow-right"></i></a>` : '')
      : '<div class="card empty"><i class="fa-solid fa-circle-question"></i>No questions added yet.</div>';
    $('#faqCall').href = 'tel:' + S.phone.replace(/\s/g, '');
    $('#homeBlog').innerHTML = bl.length ? bl.map(blogCard).join('') : emptyBox('fa-newspaper', 'No articles yet.');
  }

  /* ---------- About ---------- */
  if (page === 'about') {
    const storePhoto = DATA.gallery.find(g => g.type === 'store' && g.img && g.img.endsWith('.jpg')) || DATA.gallery.find(g => g.type === 'store');
    $('#aboutImg').src = storePhoto ? storePhoto.img : 'images/hero-pharmacy-care.jpg';
    $('#aEst').textContent = A.established; $('#aEst2').textContent = A.established;
    $('#aIntro').textContent = A.intro; $('#aStory').textContent = A.story;
    $('#aMission').textContent = A.mission; $('#aVision').textContent = A.vision;
    $('#aHosp').textContent = A.hospital;
    $('#aCust').textContent = A.customers;
    $('#aMeds').textContent = DATA.meds.length;
    $('#aRating').textContent = visibleReviews().length ? avgRating().toFixed(1) + ' / 5' : '—';
    const yrs = new Date().getFullYear() - (+A.established || new Date().getFullYear());
    $('#aYears').textContent = yrs > 0 ? yrs + '+' : 'New';
  }

  /* ---------- Contact ---------- */
  if (page === 'contact') {
    const tel = S.phone.replace(/\s/g, '');
    $('#cPhone').href = 'tel:' + tel;
    $('#cEmail').href = 'mailto:' + S.email;
    $('#cWa').href = 'https://wa.me/' + S.whatsapp;
    $('#mapFrame').src = 'https://maps.google.com/maps?q=' + encodeURIComponent(S.address) + '&output=embed';
    $('#contactForm').addEventListener('submit', e => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(e.target));
      Object.keys(d).forEach(k => d[k] = String(d[k]).trim());
      DATA.messages.push({ id: nextIdOf(DATA.messages), ...d, date: todayStr(), time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }), read: false });
      if (!save()) return toast('Could not save message. Please call or WhatsApp us.');
      e.target.reset();
      openModal('Message sent', `<div style="text-align:center;padding:10px 0"><div class="avatar" style="margin:0 auto 14px;border-radius:50%"><i class="fa-solid fa-check"></i></div><p>Thank you, <b>${esc(d.name)}</b>. We have received your message and will contact you on <b>${esc(d.phone)}</b> during store hours.</p><button class="btn" data-close style="margin-top:18px">Done</button></div>`);
    });
  }

  /* ---------- Reviews ---------- */
  if (page === 'reviews') {
    let sort = 'new';
    const drawSummary = () => {
      const v = visibleReviews(), avg = avgRating();
      const counts = [5, 4, 3, 2, 1].map(n => [n, v.filter(r => r.rating === n).length]);
      $('#revSummary').innerHTML = `<h3 style="margin-bottom:16px">Overall rating</h3>
        <div class="rsum"><div><div class="big">${v.length ? avg.toFixed(1) : '—'}</div><span class="stars" style="font-size:17px;margin-top:8px">${stars(avg)}</span><div class="small muted" style="margin-top:4px">${v.length} review${v.length === 1 ? '' : 's'}</div></div>
        <div>${counts.map(([n, c]) => `<div class="rbar"><span>${n} <i class="fa-solid fa-star" style="color:#f59e0b;font-size:11px"></i></span><div class="bar"><i style="width:${v.length ? c / v.length * 100 : 0}%"></i></div><span>${c}</span></div>`).join('')}</div></div>`;
    };
    const drawList = () => {
      const v = visibleReviews().sort(sort === 'high' ? (a, b) => b.rating - a.rating : sort === 'low' ? (a, b) => a.rating - b.rating : (a, b) => b.date.localeCompare(a.date) || b.id - a.id);
      $('#revList').innerHTML = v.length ? v.map(reviewCard).join('') : emptyBox('fa-star', 'No reviews yet. Be the first to write one.');
      reveal();
    };
    $('#revSort').addEventListener('change', e => { sort = e.target.value; drawList(); });
    $('#reviewForm').addEventListener('submit', e => {
      e.preventDefault();
      const f = e.target, d = Object.fromEntries(new FormData(f));
      const name = String(d.name || '').trim(), text = String(d.text || '').trim(), rating = +d.rating;
      if (!rating) return $('#revErr').textContent = 'Please select a star rating.';
      if (text.length < 10) return $('#revErr').textContent = 'Please write at least 10 characters.';
      $('#revErr').textContent = '';
      DATA.reviews.push({ id: nextIdOf(DATA.reviews), name, city: String(d.city || '').trim(), rating, text, date: todayStr(), visible: true });
      if (!save()) return toast('Could not save review.');
      f.reset(); drawSummary(); drawList();
      toast('Thank you! Your review has been added.');
      $('#revList').scrollIntoView({ behavior: 'smooth' });
    });
    drawSummary(); drawList();
  }

  /* ---------- FAQ ---------- */
  if (page === 'faq') {
    let q = '', cat = '';
    const cats = [...new Set(DATA.faqs.map(f => f.category))];
    const drawChips = () => $('#fChips').innerHTML = ['', ...cats].map(c => `<button class="chip ${c === cat ? 'active' : ''}" data-fc="${esc(c)}">${c ? esc(c) : 'All questions'}</button>`).join('');
    const draw = () => {
      const list = DATA.faqs.filter(f => (!cat || f.category === cat) && (!q || (f.q + ' ' + f.a).toLowerCase().includes(q.toLowerCase())));
      const groups = [...new Set(list.map(f => f.category))];
      $('#faqList').innerHTML = list.length ? groups.map(g => `<div class="faq-cat"><i class="fa-solid fa-folder-open" style="color:var(--pri)"></i>${esc(g)}</div>` +
        list.filter(f => f.category === g).map(f => `<details class="faq-item"><summary>${esc(f.q)}<span class="pm"><i class="fa-solid fa-plus"></i></span></summary><div class="ans">${esc(f.a)}</div></details>`).join('')).join('')
        : '<div class="card empty"><i class="fa-solid fa-circle-question"></i>No question matches. Try another word or contact us.</div>';
    };
    $('#fChips').addEventListener('click', e => { const b = e.target.closest('[data-fc]'); if (!b) return; cat = b.dataset.fc; drawChips(); draw(); });
    $('#fq').addEventListener('input', e => { q = e.target.value; draw(); });
    drawChips(); draw();
    const first = $('.faq-item'); if (first) first.open = true;
  }

  /* ---------- Gallery ---------- */
  if (page === 'gallery') {
    let type = new URLSearchParams(location.search).get('type') || '';
    const icons = { store: 'fa-store', certificate: 'fa-certificate', affiliation: 'fa-hospital' };
    const drawChips = () => $('#gChips').innerHTML = [['', 'All', 'fa-border-all'], ...Object.entries(GALLERY_TYPES).map(([k, v]) => [k, v, icons[k]])]
      .map(([k, l, i]) => `<button class="chip ${k === type ? 'active' : ''}" data-gt="${k}"><i class="fa-solid ${i}"></i>${l} <span class="muted small">${k ? DATA.gallery.filter(g => g.type === k).length : DATA.gallery.length}</span></button>`).join('');
    const draw = () => {
      const list = DATA.gallery.filter(g => !type || g.type === type).sort((a, b) => b.date.localeCompare(a.date));
      $('#galGrid').innerHTML = list.length ? list.map(g => `
        <button class="gitem reveal ${g.type !== 'store' ? 'cert' : ''}" data-gid="${g.id}">
          <div class="gimg"><img src="${esc(g.img)}" alt="${esc(g.title)}" loading="lazy"><span class="badge ${g.type === 'store' ? 'b-ok' : g.type === 'certificate' ? 'b-rx' : 'b-low'} gtype"><i class="fa-solid ${icons[g.type]}"></i>${esc(GALLERY_TYPES[g.type])}</span></div>
          <div class="gcap"><b>${esc(g.title)}</b><span>${esc(g.desc || '')}</span></div>
        </button>`).join('') : emptyBox('fa-images', 'No photos in this section yet.');
      reveal();
    };
    $('#gChips').addEventListener('click', e => { const b = e.target.closest('[data-gt]'); if (!b) return; type = b.dataset.gt; drawChips(); draw(); });
    $('#galGrid').addEventListener('click', e => {
      const b = e.target.closest('[data-gid]'); if (!b) return;
      const g = DATA.gallery.find(x => x.id === +b.dataset.gid);
      openModal(g.title, `<div class="lightbox"><img src="${esc(g.img)}" alt="${esc(g.title)}"><p class="muted" style="margin-top:12px">${esc(g.desc || '')}</p><div class="small muted">${esc(GALLERY_TYPES[g.type])} · Added ${esc(fmtDate(g.date))}</div></div>`);
    });
    drawChips(); draw();
  }

  /* ---------- Blog ---------- */
  if (page === 'blog') {
    const id = +new URLSearchParams(location.search).get('id');
    const post = id && DATA.blog.find(b => b.id === id && b.published);
    if (post) {
      document.title = post.title + ' | ' + S.name;
      $('#crumbLast').innerHTML = `<a href="blog.html">Blog</a>`;
      $('#pageH1').textContent = post.title;
      $('#pageLead').innerHTML = `<span class="bmeta"><span class="badge b-ok">${esc(post.category)}</span><span><i class="fa-regular fa-calendar"></i>${esc(fmtDate(post.date))}</span><span><i class="fa-solid fa-user-pen"></i>${esc(post.author || S.pharmacist)}</span><span><i class="fa-regular fa-clock"></i>${Math.max(1, Math.round(post.content.split(/\s+/).length / 200))} min read</span></span>`;
      const shareUrl = location.href;
      const others = published().filter(b => b.id !== post.id).slice(0, 3);
      $('#blogWrap').innerHTML = `
        <article class="article">
          <div class="cover"><img src="${esc(post.cover)}" alt=""></div>
          <div class="prose">${formatPost(post.content)}</div>
          <div class="share"><b style="margin-right:6px">Share:</b>
            <a class="btn wa sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(post.title + ' ' + shareUrl)}"><i class="fa-brands fa-whatsapp"></i>WhatsApp</a>
            <a class="btn ghost sm" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}"><i class="fa-brands fa-facebook"></i>Facebook</a>
            <button class="btn ghost sm" id="copyLink"><i class="fa-solid fa-link"></i>Copy link</button>
            <a class="btn ghost sm" href="blog.html" style="margin-left:auto"><i class="fa-solid fa-arrow-left"></i>All articles</a></div>
          <p class="sample-note"><i class="fa-solid fa-circle-info"></i>General health information, not medical advice. Consult your doctor for treatment.</p>
        </article>
        ${others.length ? `<div style="margin-top:56px"><h2 style="font-size:26px;margin-bottom:22px">More articles</h2><div class="grid g3">${others.map(blogCard).join('')}</div></div>` : ''}`;
      $('#copyLink').addEventListener('click', () => navigator.clipboard.writeText(shareUrl).then(() => toast('Link copied'), () => toast('Copy not allowed by browser')));
    } else {
      let q = '', cat = '';
      const cats = [...new Set(published().map(b => b.category))];
      const drawChips = () => $('#bChips').innerHTML = ['', ...cats].map(c => `<button class="chip ${c === cat ? 'active' : ''}" data-bc="${esc(c)}">${c ? esc(c) : 'All articles'}</button>`).join('');
      const draw = () => {
        const list = published().filter(b => (!cat || b.category === cat) && (!q || (b.title + ' ' + b.excerpt + ' ' + b.content).toLowerCase().includes(q.toLowerCase())));
        $('#blogGrid').innerHTML = list.length ? list.map(blogCard).join('') : emptyBox('fa-newspaper', 'No articles found.');
        reveal();
      };
      $('#bChips').addEventListener('click', e => { const b = e.target.closest('[data-bc]'); if (!b) return; cat = b.dataset.bc; drawChips(); draw(); });
      $('#bq').addEventListener('input', e => { q = e.target.value; draw(); });
      drawChips(); draw();
    }
  }

  reveal();
})();
