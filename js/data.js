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
  nextId: 17
});

const DB = {
  load() {
    try {
      const d = JSON.parse(localStorage.getItem(DB_KEY));
      if (d && d.store && Array.isArray(d.meds)) return d;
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
