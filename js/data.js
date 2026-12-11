/* ==========================================================
   Sanjeevani Medical Store - Demo data layer
   Data browser ke localStorage mein save hota hai.
   Real deployment mein isse API / database (e.g. Cloudflare D1) se replace karein.
   ========================================================== */
const DB_KEY = 'sanjeevani_store_v2';
const LOW_STOCK = 15;

const pad2 = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const todayStr = () => ymd(new Date());
const daysAgo = n => { const d = new Date(); d.setDate(d.getDate() - n); return ymd(d); };

const SEED_MEDS = [
  // id, name, generic, company, category, pack, batch, expiry, stock, mrp, purchase(PTR), selling(PTC), gst, rx, description
  [1, 'Paracetamol 650 mg Tablet', 'Paracetamol', 'Avadh Pharma', 'Fever & Pain', 'Strip of 15', 'AP2611', '2027-09', 240, 34, 22.5, 30, 12, 0, 'Used for relief of fever and mild to moderate pain such as headache and body ache.'],
  [2, 'Azithromycin 500 mg Tablet', 'Azithromycin', 'Ganga Lifesciences', 'Antibiotic', 'Strip of 3', 'GL7720', '2027-03', 60, 120, 78, 108, 12, 1, 'Antibiotic used for bacterial infections. Take only on a doctor\'s prescription.'],
  [3, 'Amoxicillin + Clavulanate 625 Tablet', 'Amoxycillin + Clavulanic acid', 'Ganga Lifesciences', 'Antibiotic', 'Strip of 10', 'GL7741', '2027-01', 8, 210, 141, 189, 12, 1, 'Combination antibiotic for respiratory, ear and skin infections.'],
  [4, 'Metformin 500 mg SR Tablet', 'Metformin', 'Kashi Remedies', 'Diabetes', 'Strip of 15', 'KR1102', '2027-11', 180, 45, 27, 40, 12, 1, 'Helps control blood sugar in type 2 diabetes.'],
  [5, 'Glimepiride 2 mg Tablet', 'Glimepiride', 'Kashi Remedies', 'Diabetes', 'Strip of 10', 'KR1150', '2027-06', 90, 98, 61, 88, 12, 1, 'Oral medicine to lower blood sugar in type 2 diabetes.'],
  [6, 'Amlodipine 5 mg Tablet', 'Amlodipine', 'Avadh Pharma', 'Heart & BP', 'Strip of 10', 'AP2690', '2028-02', 150, 32, 18, 28, 12, 1, 'Used to treat high blood pressure and chest pain (angina).'],
  [7, 'Telmisartan 40 mg Tablet', 'Telmisartan', 'Avadh Pharma', 'Heart & BP', 'Strip of 10', 'AP2702', '2027-05', 0, 78, 47, 70, 12, 1, 'Used to treat high blood pressure.'],
  [8, 'Pantoprazole 40 mg Tablet', 'Pantoprazole', 'Ganga Lifesciences', 'Stomach Care', 'Strip of 15', 'GL7801', '2027-08', 200, 155, 92, 139, 12, 1, 'Reduces stomach acid; used for acidity and reflux.'],
  [9, 'ORS Powder Orange 21 g', 'Oral rehydration salts', 'Sarayu Health', 'Stomach Care', 'Sachet 21 g', 'SH0450', '2027-02', 300, 22, 13.5, 20, 12, 0, 'Restores fluids and salts lost due to diarrhoea or dehydration.'],
  [10, 'Vitamin D3 60000 IU Capsule', 'Cholecalciferol', 'Sarayu Health', 'Vitamins', 'Strip of 4', 'SH0512', '2027-04', 75, 130, 79, 117, 12, 0, 'Vitamin D supplement for deficiency, usually taken weekly.'],
  [11, 'Multivitamin with Zinc Tablet', 'Multivitamin + Zinc', 'Kashi Remedies', 'Vitamins', 'Bottle of 30', 'KR1188', '2027-12', 40, 199, 118, 179, 18, 0, 'Daily multivitamin and mineral supplement.'],
  [12, 'Cetirizine 10 mg Tablet', 'Cetirizine', 'Avadh Pharma', 'Allergy', 'Strip of 10', 'AP2733', '2027-01', 12, 24, 13, 21, 12, 0, 'Relieves sneezing, runny nose and itching due to allergy.'],
  [13, 'Clotrimazole 1% Cream 15 g', 'Clotrimazole', 'Sarayu Health', 'Skin Care', 'Tube 15 g', 'SH0577', '2027-07', 55, 68, 41, 61, 12, 0, 'Antifungal cream for skin fungal infections.'],
  [14, 'Antiseptic Liquid 100 ml', 'Chloroxylenol', 'Sarayu Health', 'First Aid', 'Bottle 100 ml', 'SH0601', '2028-01', 70, 62, 40, 58, 18, 0, 'Antiseptic for cuts, wounds and personal hygiene.'],
  [15, 'Insulin Glargine 100 IU/ml Pen', 'Insulin glargine', 'Ganga Lifesciences', 'Diabetes', '3 ml pen', 'GL7900', '2027-02', 6, 760, 560, 699, 5, 1, 'Long-acting insulin. Store in refrigerator (2-8 °C).'],
  [16, 'Ibuprofen 400 mg Tablet', 'Ibuprofen', 'Avadh Pharma', 'Fever & Pain', 'Strip of 15', 'AP2655', '2027-01', 120, 28, 16, 25, 12, 0, 'Pain reliever and anti-inflammatory for pain and swelling.']
];


/* ---------- Placeholder images (replace from admin) ---------- */
const svgData = (w, h, body) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${body}</svg>`);
const phCover = (title, c1, c2, sub = '') => svgData(800, 500,
  `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>` +
  `<rect width="800" height="500" fill="url(#g)"/><g fill="#fff" opacity=".12"><circle cx="690" cy="70" r="150"/><circle cx="80" cy="470" r="130"/></g>` +
  `<rect x="340" y="120" width="120" height="120" rx="28" fill="#fff" opacity=".18"/><path d="M385 140h30v35h35v30h-35v35h-30v-35h-35v-30h35z" fill="#fff"/>` +
  `<text x="400" y="330" font-family="Arial,Helvetica,sans-serif" font-size="38" font-weight="700" fill="#fff" text-anchor="middle">${title}</text>` +
  (sub ? `<text x="400" y="372" font-family="Arial,Helvetica,sans-serif" font-size="20" fill="#fff" opacity=".8" text-anchor="middle">${sub}</text>` : ''));
const phCert = (title, line, c) => svgData(800, 600,
  `<rect width="800" height="600" fill="#fffdf6"/><rect x="24" y="24" width="752" height="552" fill="none" stroke="${c}" stroke-width="6"/>` +
  `<rect x="40" y="40" width="720" height="520" fill="none" stroke="${c}" stroke-width="1.5" stroke-dasharray="6 6"/>` +
  `<text x="400" y="130" font-family="Georgia,serif" font-size="48" fill="${c}" text-anchor="middle" letter-spacing="6">CERTIFICATE</text>` +
  `<text x="400" y="180" font-family="Georgia,serif" font-size="24" fill="#555" text-anchor="middle">${title}</text>` +
  `<line x1="200" y1="215" x2="600" y2="215" stroke="#ccc"/>` +
  `<text x="400" y="275" font-family="Arial,sans-serif" font-size="22" fill="#333" text-anchor="middle">${line}</text>` +
  `<text x="400" y="315" font-family="Arial,sans-serif" font-size="18" fill="#777" text-anchor="middle">Sanjeevani Medical Store, Lucknow</text>` +
  `<circle cx="400" cy="420" r="58" fill="${c}" opacity=".12"/><circle cx="400" cy="420" r="44" fill="none" stroke="${c}" stroke-width="3"/>` +
  `<path d="M392 398h16v14h14v16h-14v14h-16v-14h-14v-16h14z" fill="${c}"/>` +
  `<text x="400" y="530" font-family="Arial,sans-serif" font-size="16" font-weight="700" fill="#b91c1c" text-anchor="middle">SAMPLE · Replace with your real document from Admin</text>`);

const SEED_FAQS = [
  ['Medicines', 'Do you sell prescription (Rx) medicines?', 'Yes. Medicines marked Rx are sold only against a valid prescription from a registered medical practitioner. Our pharmacist checks every prescription before billing.'],
  ['Medicines', 'How do I know if a medicine is in stock?', 'Open the Medicines page and search by name or salt. Each medicine shows In stock, Low stock or Out of stock. Stock is updated every week; call us to confirm before visiting.'],
  ['Prices', 'Do you charge more than MRP?', 'Never. All medicines are sold at or below the printed MRP, and most carry a discount. See the Rate List page for current prices.'],
  ['Prices', 'What are PTR and PTC?', 'PTR (Price to Retailer) is the rate at which we buy from the distributor. PTC (Price to Customer) is the price you pay at our counter.'],
  ['Orders', 'Can I order on WhatsApp?', 'Yes. Send a photo of your prescription and your name on WhatsApp. We confirm availability and keep the medicines ready for pickup.'],
  ['Orders', 'Do you offer home delivery?', 'Home delivery is available within nearby areas for orders placed before 8 PM. Call or WhatsApp us to check if we deliver to your location.'],
  ['Store', 'What are your opening hours?', 'We are open from 9:00 AM to 10:00 PM on all days, including Sundays.'],
  ['Store', 'Can I return a medicine?', 'Unopened medicines with the bill and at least 3 months of shelf life can be returned within 7 days. Cold-chain items and cut strips cannot be returned.']
];

const SEED_BLOG = [
  { title: 'How to read a medicine label correctly', category: 'Medicine Safety', c1: '#0f766e', c2: '#14b8a6', days: 6,
    excerpt: 'Batch number, expiry, MRP and storage instructions: what each part of the label means and why it matters.',
    content: 'Every medicine pack carries important information. Reading it takes a minute and can prevent mistakes.\n\n## What to check every time\n- Name and strength: make sure it matches your prescription, for example 500 mg vs 650 mg.\n- Expiry date: never use a medicine after the expiry month printed on the pack.\n- Batch number: useful if there is ever a recall.\n- MRP: the maximum price you can be charged, including all taxes.\n\n## Storage instructions\nSome medicines like insulin need a refrigerator (2 to 8 °C). Others should be kept below 25 °C, away from sunlight and moisture.\n\nIf anything on the label is unclear, ask our pharmacist before using the medicine.' },
  { title: 'Monsoon health: preventing dehydration with ORS', category: 'Health Tips', c1: '#0284c7', c2: '#38bdf8', days: 14,
    excerpt: 'Diarrhoea and fever are common in the rainy season. Here is how ORS helps and when to see a doctor.',
    content: 'During the monsoon, water-borne infections can cause diarrhoea and fluid loss, especially in children and the elderly.\n\n## How ORS helps\nOral rehydration salts replace both water and salts lost from the body. Mix one sachet in the exact amount of clean drinking water written on the pack.\n\n## See a doctor if\n- There is blood in the stool or high fever.\n- The person cannot keep fluids down.\n- There are signs of severe dehydration such as very little urine, drowsiness or sunken eyes.\n\nThis article is general information, not medical advice.' },
  { title: 'Why you should complete your antibiotic course', category: 'Medicine Safety', c1: '#7c3aed', c2: '#a78bfa', days: 25,
    excerpt: 'Stopping antibiotics early can make infections come back stronger. Here is what to keep in mind.',
    content: 'Antibiotics work only against bacterial infections and only when taken exactly as prescribed.\n\n## Do\n- Take every dose at the prescribed time.\n- Complete the full course even if you feel better.\n\n## Do not\n- Share antibiotics or use leftover tablets.\n- Take antibiotics for a cold or flu without a doctor\'s advice.\n\nMisuse of antibiotics leads to antimicrobial resistance, which makes future infections harder to treat. Ask our pharmacist if you have questions about your prescription.' }
];

const DEFAULT_DATA = () => ({
  store: {
    name: 'Sanjeevani Medical Store',
    tagline: 'Licensed retail pharmacy in Hazratganj, Lucknow',
    type: 'Retail Pharmacy',
    lic20: 'UP32/20B/2024/0471',
    lic21: 'UP32/21B/2024/0472',
    holder: 'Ramesh Kumar Gupta',
    address: 'Shop No. 12, Ground Floor, Example Market, Hazratganj, Lucknow, Uttar Pradesh 226001',
    pharmacist: 'Neha Verma',
    qualification: 'B.Pharm',
    regNo: 'UPPC/2019/12345',
    photo: '',
    phone: '+91 98765 43210',
    whatsapp: '919876543210',
    email: 'care@sanjeevani-demo.in',
    website: 'https://sanjeevani-demo.pages.dev',
    hours: '9:00 AM - 10:00 PM, all days',
    gstin: '09ABCDE1234F1Z5',
    showPtr: true
  },
  meds: SEED_MEDS.map(r => ({
    id: r[0], name: r[1], generic: r[2], company: r[3], category: r[4], pack: r[5], batch: r[6],
    expiry: r[7], stock: r[8], mrp: r[9], purchase: r[10], selling: r[11], gst: r[12], rx: !!r[13], desc: r[14]
  })),
  stockLog: [daysAgo(9), daysAgo(2)],
  nextId: 17,
  about: {
    established: '2012',
    intro: 'Sanjeevani Medical Store has served families in Hazratganj, Lucknow since 2012. What started as a small neighbourhood chemist is today a fully licensed retail pharmacy with a registered pharmacist on duty, a wide range of medicines and transparent, MRP-compliant pricing.',
    story: 'We believe every family deserves genuine medicines and honest advice. Every product we sell comes from authorised distributors, every prescription is checked by our pharmacist, and our rate list is open for anyone to see. With our website, you can now check availability and prices before you leave home.',
    mission: 'Make genuine medicines and reliable pharmacist advice easy to access for every family in our neighbourhood.',
    vision: 'Be the most trusted pharmacy in Lucknow, known for honesty, care and full price transparency.',
    customers: '15,000+',
    hospital: 'Example City Hospital, Lucknow'
  },
  faqs: SEED_FAQS.map((f, i) => ({ id: i + 1, category: f[0], q: f[1], a: f[2] })),
  reviews: [],
  gallery: [
    { id: 1, type: 'store', title: 'Store front', desc: 'Our pharmacy at Hazratganj', img: phCover('Store front', '#0f766e', '#14b8a6'), date: daysAgo(40) },
    { id: 2, type: 'store', title: 'Medicine shelves', desc: 'Organised storage by category', img: phCover('Medicine shelves', '#0b5d57', '#2dd4bf'), date: daysAgo(38) },
    { id: 3, type: 'store', title: 'Cold storage', desc: 'Refrigerator for insulin and vaccines (2-8 °C)', img: phCover('Cold storage', '#0284c7', '#7dd3fc'), date: daysAgo(30) },
    { id: 4, type: 'certificate', title: 'Drug licence (20B / 21B)', desc: 'Retail drug licence issued by Drug Controller, U.P.', img: phCert('Retail Drug Licence', 'Form 20B / 21B', '#0f766e'), date: daysAgo(60) },
    { id: 5, type: 'certificate', title: 'Pharmacist registration', desc: 'State Pharmacy Council registration', img: phCert('Pharmacist Registration', 'U.P. State Pharmacy Council', '#1d4ed8'), date: daysAgo(60) },
    { id: 6, type: 'affiliation', title: 'Hospital affiliation', desc: 'Affiliation certificate from partner hospital', img: phCert('Hospital Affiliation', 'Example City Hospital, Lucknow', '#b45309'), date: daysAgo(20) }
  ],
  blog: SEED_BLOG.map((b, i) => ({ id: i + 1, title: b.title, category: b.category, date: daysAgo(b.days), author: 'Neha Verma, B.Pharm', cover: phCover(b.category, b.c1, b.c2), excerpt: b.excerpt, content: b.content, published: true })),
  messages: []
});

const DB = {
  load() {
    try {
      const d = JSON.parse(localStorage.getItem(DB_KEY));
      if (d && d.store && Array.isArray(d.meds)) {
        const def = DEFAULT_DATA();
        Object.keys(def).forEach(k => { if (d[k] === undefined) d[k] = def[k]; });
        if (Array.isArray(d.reviews)) d.reviews = d.reviews.filter(r => !r.sample); // remove old demo reviews
        return d;
      }
    } catch (e) { /* storage blocked */ }
    return DEFAULT_DATA();
  },
  save(d) {
    try { localStorage.setItem(DB_KEY, JSON.stringify(d)); return true; } catch (e) { return false; }
  },
  reset() { try { localStorage.removeItem(DB_KEY); } catch (e) {} return DEFAULT_DATA(); }
};

/* ---------- Helpers ---------- */
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => '₹' + (+n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const parseDate = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const fmtDate = s => s ? parseDate(s).toLocaleDateString('en-IN', String(s).length > 7 ? { day: 'numeric', month: 'short', year: 'numeric' } : { month: 'short', year: 'numeric' }) : '—';
const daysSince = s => { const t = new Date(); t.setHours(0, 0, 0, 0); return Math.round((t - parseDate(s)) / 864e5); };
const monthsToExpiry = m => { const [y, mo] = m.expiry.split('-').map(Number); const d = new Date(); return (y * 12 + mo) - (d.getFullYear() * 12 + d.getMonth() + 1); };
const stockStatus = m => m.stock <= 0 ? { key: 'out', label: 'Out of stock', icon: 'fa-circle-xmark' }
  : m.stock <= LOW_STOCK ? { key: 'low', label: 'Low stock', icon: 'fa-triangle-exclamation' }
  : { key: 'ok', label: 'In stock', icon: 'fa-circle-check' };
const discountPct = m => m.mrp ? Math.round((m.mrp - m.selling) / m.mrp * 100) : 0;
const marginAmt = m => m.selling - m.purchase;
const marginPct = m => m.selling ? (m.selling - m.purchase) / m.selling * 100 : 0;
const lastUpdate = d => d.stockLog[d.stockLog.length - 1] || todayStr();

const CAT_ICONS = {
  'Fever & Pain': 'fa-temperature-half', 'Antibiotic': 'fa-bacteria', 'Diabetes': 'fa-droplet',
  'Heart & BP': 'fa-heart-pulse', 'Stomach Care': 'fa-capsules', 'Vitamins': 'fa-lemon',
  'Allergy': 'fa-head-side-cough', 'Skin Care': 'fa-hand-dots', 'First Aid': 'fa-kit-medical'
};
const catIcon = c => CAT_ICONS[c] || 'fa-pills';
const CAT_COLORS = {
  'Fever & Pain': '#ef4444', 'Antibiotic': '#7c3aed', 'Diabetes': '#0284c7', 'Heart & BP': '#e11d48',
  'Stomach Care': '#d97706', 'Vitamins': '#65a30d', 'Allergy': '#0891b2', 'Skin Care': '#db2777', 'First Aid': '#ea580c'
};
const catColor = c => CAT_COLORS[c] || '#0f766e';

/* Resize an uploaded image file to a JPEG data URL */
const resizeImage = (file, max = 1200, q = 0.82) => new Promise((res, rej) => {
  if (!file || !file.type.startsWith('image/')) return rej(new Error('Not an image'));
  const r = new FileReader();
  r.onerror = rej;
  r.onload = () => {
    const img = new Image();
    img.onerror = rej;
    img.onload = () => {
      const z = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * z); c.height = Math.round(img.height * z);
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
      x.drawImage(img, 0, 0, c.width, c.height);
      res(c.toDataURL('image/jpeg', q));
    };
    img.src = r.result;
  };
  r.readAsDataURL(file);
});
const nextIdOf = arr => arr.reduce((a, x) => Math.max(a, x.id || 0), 0) + 1;
const stars = (n, cls = '') => Array.from({ length: 5 }, (_, i) => `<i class="${i < Math.round(n) ? 'fa-solid' : 'fa-regular'} fa-star ${cls}"></i>`).join('');
const GALLERY_TYPES = { store: 'Store photos', certificate: 'Certificates', affiliation: 'Hospital affiliation' };
/* Very small text formatter for blog content: "## " headings, "- " bullets, blank line = new paragraph */
const formatPost = t => String(t || '').split(/\n{2,}/).map(block => {
  const lines = block.split('\n');
  if (lines.every(l => l.trim().startsWith('- '))) return '<ul>' + lines.map(l => `<li>${esc(l.trim().slice(2))}</li>`).join('') + '</ul>';
  if (block.startsWith('## ')) { const [h, ...rest] = lines; return `<h2>${esc(h.slice(3))}</h2>` + (rest.length ? formatPost(rest.join('\n')) : ''); }
  return `<p>${lines.map(esc).join('<br>')}</p>`;
}).join('');

/* Label responsive table cells (mobile card view) from their column headers */
const labelTables = (root = document) => root.querySelectorAll('table.rt').forEach(t => {
  const heads = [...t.querySelectorAll('thead th')].map(th => th.textContent.trim());
  t.querySelectorAll('tbody tr').forEach(tr => [...tr.children].forEach((td, i) => { if (!td.hasAttribute('data-label')) td.setAttribute('data-label', td.colSpan > 1 ? '' : (heads[i] || '')); }));
});
if (typeof MutationObserver !== 'undefined') {
  let lt = null;
  new MutationObserver(() => { cancelAnimationFrame(lt); lt = requestAnimationFrame(() => labelTables()); })
    .observe(document.documentElement, { childList: true, subtree: true });
}
