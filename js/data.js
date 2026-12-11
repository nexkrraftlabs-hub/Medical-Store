/* ==========================================================
   Sanjeevani Medical Store - Demo data layer
   Data browser ke localStorage mein save hota hai.
   Real deployment mein isse API / database (e.g. Cloudflare D1) se replace karein.
   ========================================================== */
const DB_KEY = 'sanjeevani_store_v7';
const LOW_STOCK = 15;

const pad2 = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const todayStr = () => ymd(new Date());
const daysAgo = n => { const d = new Date(); d.setDate(d.getDate() - n); return ymd(d); };

const SEED_MEDS = [
  // id, name, generic, company, category, pack, batch, expiry, stock, mrp, purchase(PTR), selling(PTC), gst, rx, description, image, dosage, storage, caution
  [1, 'Paracetamol 650 mg Tablet', 'Paracetamol IP 650 mg', 'Avadh Pharma', 'Fever & Pain', 'Strip of 15', 'AP2611', '2027-09', 240, 34, 22.5, 30, 12, 0,
    'Effective antipyretic and analgesic used for relief of high fever, headache, toothache, and body ache.',
    'images/med-01-paracetamol.jpg',
    '1 tablet after food every 6–8 hours as needed (max 4 tablets in 24 hours).',
    'Store in a cool, dry place below 30°C away from direct sunlight.',
    'Avoid exceeding 4 g/day. Consult a doctor if you have liver conditions.'],
  [2, 'Azithromycin 500 mg Tablet', 'Azithromycin IP 500 mg', 'Ganga Lifesciences', 'Antibiotic', 'Strip of 3', 'GL7720', '2027-03', 60, 120, 78, 108, 12, 1,
    'Broad-spectrum macrolide antibiotic used for bacterial respiratory, throat, ear, and skin infections.',
    'images/med-02-azithromycin.jpg',
    'Once daily for 3 days or strictly as prescribed by a registered physician.',
    'Keep in original blister strip below 25°C, protected from moisture.',
    'Schedule H drug. Complete the full prescribed course even if symptoms improve.'],
  [3, 'Amoxicillin + Clavulanate 625 Tablet', 'Amoxycillin 500 mg + Clavulanic Acid 125 mg', 'Ganga Lifesciences', 'Antibiotic', 'Strip of 10', 'GL7741', '2027-01', 8, 210, 141, 189, 12, 1,
    'Combination penicillin antibiotic prescribed for sinus, ear, urinary, dental, and respiratory tract infections.',
    'images/med-03-amoxicillin.jpg',
    '1 tablet twice daily at the start of a meal to enhance absorption and reduce stomach upset.',
    'Store below 25°C in a dry place; protect from humidity.',
    'Inform pharmacist of any penicillin allergy before purchase. Prescription mandatory.'],
  [4, 'Metformin 500 mg SR Tablet', 'Metformin Hydrochloride 500 mg (Sustained Release)', 'Kashi Remedies', 'Diabetes', 'Strip of 15', 'KR1102', '2027-11', 180, 45, 27, 40, 12, 1,
    'First-line oral anti-diabetic medicine that improves insulin sensitivity and controls fasting blood glucose.',
    'images/med-04-metformin.jpg',
    'Swallow whole with evening meal; do not crush or chew sustained-release tablets.',
    'Store at room temperature below 30°C in a dry cabinet.',
    'Monitor blood sugar regularly. Consult doctor if experiencing severe fatigue or nausea.'],
  [5, 'Glimepiride 2 mg Tablet', 'Glimepiride IP 2 mg', 'Kashi Remedies', 'Diabetes', 'Strip of 10', 'KR1150', '2027-06', 90, 98, 61, 88, 12, 1,
    'Oral sulfonylurea medication that stimulates insulin release to manage blood sugar in type 2 diabetes.',
    'images/med-05-glimepiride.svg',
    '1 tablet daily before or with breakfast, as directed by your physician.',
    'Store below 30°C away from heat and moisture.',
    'Do not skip meals after taking this medicine to avoid low blood sugar (hypoglycaemia).'],
  [6, 'Amlodipine 5 mg Tablet', 'Amlodipine Besilate 5 mg', 'Avadh Pharma', 'Heart & BP', 'Strip of 10', 'AP2690', '2028-02', 150, 32, 18, 28, 12, 1,
    'Calcium channel blocker used to manage hypertension (high blood pressure) and prevent chest angina.',
    'images/med-06-amlodipine.jpg',
    '1 tablet once daily at the same time each day, with or without food.',
    'Keep in original blister pack at room temperature below 30°C.',
    'Do not stop suddenly without medical advice. May cause mild ankle swelling in some patients.'],
  [7, 'Telmisartan 40 mg Tablet', 'Telmisartan IP 40 mg', 'Avadh Pharma', 'Heart & BP', 'Strip of 10', 'AP2702', '2027-05', 0, 78, 47, 70, 12, 1,
    'Angiotensin II receptor blocker (ARB) for consistent 24-hour blood pressure control and cardiovascular protection.',
    'images/med-07-telmisartan.svg',
    '1 tablet once daily, preferably at the same time every morning.',
    'Store in moisture-resistant foil strip below 30°C; remove tablet only when ready to take.',
    'Not recommended during pregnancy. Call the store to verify fresh stock arrival.'],
  [8, 'Pantoprazole 40 mg Tablet', 'Pantoprazole Sodium 40 mg (Gastro-resistant)', 'Ganga Lifesciences', 'Stomach Care', 'Strip of 15', 'GL7801', '2027-08', 200, 155, 92, 139, 12, 1,
    'Proton pump inhibitor that reduces excess stomach acid; treats acidity, GERD, heartburn, and gastric ulcers.',
    'images/med-08-pantoprazole.svg',
    '1 tablet daily on an empty stomach 30–45 minutes before breakfast.',
    'Store below 25°C away from moisture and direct light.',
    'Swallow tablet whole; do not crush enteric coating.'],
  [9, 'ORS Powder Orange 21 g', 'WHO Formula Oral Rehydration Salts', 'Sarayu Health', 'Stomach Care', 'Sachet 21 g', 'SH0450', '2027-02', 300, 22, 13.5, 20, 12, 0,
    'Balanced electrolyte and glucose powder to quickly restore fluids and salts during dehydration or heat exhaustion.',
    'images/med-09-ors.jpg',
    'Dissolve the entire 21 g sachet in 1 litre of clean drinking water. Consume within 24 hours.',
    'Keep sachets sealed in a cool, dry place below 30°C.',
    'Do not boil the solution after mixing. Use clean, safe drinking water only.'],
  [10, 'Vitamin D3 60000 IU Capsule', 'Cholecalciferol 60000 IU Softgel', 'Sarayu Health', 'Vitamins', 'Strip of 4', 'SH0512', '2027-04', 75, 130, 79, 117, 12, 0,
    'High-potency Vitamin D3 softgel supplement supporting bone density, calcium absorption, and immune strength.',
    'images/med-10-vitamind3.svg',
    '1 softgel capsule once a week after a main meal, or as advised by your doctor.',
    'Store below 25°C in a dry place away from heat so softgels do not stick.',
    'Avoid taking multiple high-dose Vitamin D supplements concurrently without testing levels.'],
  [11, 'Multivitamin with Zinc Tablet', 'Essential Vitamins + Zinc + Minerals', 'Kashi Remedies', 'Vitamins', 'Bottle of 30', 'KR1188', '2027-12', 40, 199, 118, 179, 18, 0,
    'Complete daily nutritional formula with B-complex, Vitamin C, Vitamin E, and elemental Zinc for energy and immunity.',
    'images/med-11-multivitamin.svg',
    '1 tablet daily after breakfast or lunch with a full glass of water.',
    'Keep bottle tightly capped in a cool, dry shelf below 30°C.',
    'Nutritional supplement. Keep out of reach of young children.'],
  [12, 'Cetirizine 10 mg Tablet', 'Cetirizine Hydrochloride 10 mg', 'Avadh Pharma', 'Allergy', 'Strip of 10', 'AP2733', '2027-01', 12, 24, 13, 21, 12, 0,
    'Fast-acting second-generation antihistamine that relieves sneezing, watery eyes, runny nose, and skin hives.',
    'images/med-12-cetirizine.svg',
    '1 tablet once daily, preferably in the evening.',
    'Store in a dry place below 30°C.',
    'May cause mild drowsiness in some individuals; exercise caution while driving.'],
  [13, 'Clotrimazole 1% Cream 15 g', 'Clotrimazole IP 1% w/w', 'Sarayu Health', 'Skin Care', 'Tube 15 g', 'SH0577', '2027-07', 55, 68, 41, 61, 12, 0,
    'Topical broad-spectrum antifungal cream for ringworm, athlete’s foot, and skin fungal infections.',
    'images/med-13-clotrimazole.jpg',
    'Clean and dry the affected area, then apply a thin layer gently 2 times daily for 2–4 weeks.',
    'Keep tube cap tightly closed below 25°C; do not freeze.',
    'For external use only. Avoid contact with eyes.'],
  [14, 'Antiseptic Liquid 100 ml', 'Chloroxylenol 4.8% w/v', 'Sarayu Health', 'First Aid', 'Bottle 100 ml', 'SH0601', '2028-01', 70, 62, 40, 58, 18, 0,
    'Trusted first-aid antiseptic solution for disinfecting minor cuts, grazes, insect bites, and household surfaces.',
    'images/med-14-antiseptic.svg',
    'Dilute 1 part antiseptic liquid in 20 parts clean water before cleansing wounds.',
    'Store tightly capped below 30°C away from open flames.',
    'For external use only. Do not apply undiluted on sensitive skin or deep wounds.'],
  [15, 'Insulin Glargine 100 IU/ml Pen', 'Recombinant Insulin Glargine 100 IU/ml', 'Ganga Lifesciences', 'Diabetes', '3 ml prefilled pen', 'GL7900', '2027-02', 6, 760, 560, 699, 5, 1,
    'Long-acting basal insulin analog providing steady 24-hour blood glucose control for diabetes management.',
    'images/med-15-insulin.svg',
    'Administer subcutaneously once daily at the same time, strictly per endocrinologist dose chart.',
    'COLD CHAIN: Refrigerate unopened pens at 2–8°C. Do NOT freeze.',
    'Cold-chain item — bring insulated ice pack when collecting from store. Non-returnable.'],
  [16, 'Ibuprofen 400 mg Tablet', 'Ibuprofen IP 400 mg', 'Avadh Pharma', 'Fever & Pain', 'Strip of 15', 'AP2655', '2027-01', 120, 28, 16, 25, 12, 0,
    'Non-steroidal anti-inflammatory (NSAID) tablet for muscle pain, joint stiffness, dental pain, and fever.',
    'images/med-16-ibuprofen.jpg',
    '1 tablet every 8 hours with food or milk to protect the stomach.',
    'Store below 30°C in a dry place.',
    'Avoid on an empty stomach. Not advised for patients with gastric ulcers or kidney disease.'],
  [17, 'Dextromethorphan Cough Syrup 100 ml', 'Dextromethorphan HBr 10 mg + CPM 2 mg / 5 ml', 'Sarayu Health', 'Cold & Cough', 'Bottle 100 ml', 'SH0640', '2027-10', 85, 118, 72, 105, 12, 0,
    'Sugar-free soothing cough suppressant syrup for dry, irritating cough and allergic throat tickle.',
    'images/med-17-cough-syrup.jpg',
    'Shake well before use. Adults: 10 ml (using dosing cup) 2–3 times daily.',
    'Keep bottle tightly sealed at room temperature below 25°C.',
    'May cause mild sleepiness; avoid alcohol while taking this syrup.'],
  [18, 'Salbutamol 100 mcg Inhaler', 'Salbutamol Sulphate 100 mcg/actuation MDI', 'Ganga Lifesciences', 'Respiratory', '200 MD Inhaler', 'GL7955', '2027-09', 34, 165, 108, 148, 12, 1,
    'Fast-acting bronchodilator metered-dose inhaler (MDI) for rapid relief of bronchospasm, wheezing, and asthma.',
    'images/med-18-inhaler.svg',
    '1–2 puffs as needed for breathlessness, or as directed by your pulmonologist.',
    'Pressurised canister: store below 30°C away from heat, frost, and direct sunlight.',
    'Rinse mouth after use if prescribed alongside steroid inhalers. Prescription required.'],
  [19, 'Carboxymethylcellulose Eye Drops 10 ml', 'Carboxymethylcellulose Sodium 0.5% w/v', 'Kashi Remedies', 'Eye Care', 'Dropper 10 ml', 'KR1220', '2027-08', 64, 145, 86, 128, 12, 0,
    'Sterile lubricating artificial tear drops that soothe dry eyes, screen strain, burning, and dust irritation.',
    'images/med-19-eye-drops.svg',
    'Instill 1–2 drops in the affected eye(s) 3–4 times daily or whenever dryness occurs.',
    'Store below 25°C. Use within 30 days of opening the sterile dropper seal.',
    'Do not touch the dropper tip to any surface or eye to maintain sterility.'],
  [20, 'Diclofenac Pain Relief Gel 30 g', 'Diclofenac Diethylamine 1.16% + Menthol', 'Avadh Pharma', 'Fever & Pain', 'Tube 30 g', 'AP2788', '2027-11', 95, 110, 66, 96, 12, 0,
    'Fast-absorbing topical analgesic gel with cooling menthol for sprains, backache, knee pain, and neck stiffness.',
    'images/med-20-pain-gel.jpg',
    'Apply a thin layer gently over painful joints or muscles 3–4 times daily without vigorous rubbing.',
    'Keep tube tightly capped below 30°C; do not freeze.',
    'External use only. Do not apply on broken skin or open wounds.']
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
  ['Store', 'What are your opening hours?', 'Our OPD counter is open from 9:00 AM to 10:00 PM on all days, with emergency & IPD ward indent support coordinated for admitted patients.'],
  ['Store', 'Can I return a medicine?', 'Unopened medicines with the bill and at least 3 months of shelf life can be returned within 7 days. Cold-chain items, IV fluids and cut strips cannot be returned.'],
  ['Hospital Pharmacy', 'Do you supply medicines for admitted (IPD) and discharge patients?', 'Yes. As an affiliated Hospital Pharmacy, we dispense OPD prescriptions, IPD ward/ICU medicine requirements, surgical consumables, and complete discharge medication kits.'],
  ['Hospital Pharmacy', 'Do you provide GST bills for Mediclaim / TPA insurance reimbursement?', 'Yes. Every hospital pharmacy bill includes GSTIN, Drug Licence 20B/21B, medicine batch number, expiry date, MRP and PTC selling rate for smooth insurance reimbursement.'],
  ['Hospital Pharmacy', 'Why do you display both PTR and PTC on the rate list?', 'Hospital pharmacies follow strict price transparency norms. Showing PTR (Price to Retailer) alongside MRP and PTC (Price to Customer) ensures complete billing honesty for patients and families.']
];

const SEED_REVIEWS = [
  { id: 1, name: 'Rajesh Sharma', city: 'Gomti Nagar, Lucknow', rating: 5, days: 2, text: 'Genuine medicines and billing is always below printed MRP. I checked Paracetamol and BP tablet availability online before visiting—saved me a wasted trip.' },
  { id: 2, name: 'Priya Tiwari', city: 'Hazratganj, Lucknow', rating: 5, days: 4, text: 'Neha ma’am explained my father’s diabetes dosage and insulin storage very patiently. Their 2–8 °C cold-chain care gives complete peace of mind.' },
  { id: 3, name: 'Amitabh Verma', city: 'Aliganj, Lucknow', rating: 5, days: 7, text: 'Sent my prescription on WhatsApp in the morning and all medicines were packed and ready when I reached the counter. Very transparent PTC rate list.' },
  { id: 4, name: 'Sunita Mishra', city: 'Indira Nagar, Lucknow', rating: 5, days: 11, text: 'Every strip comes with a proper GST bill and long expiry dates. Never had to worry about duplicate packs or overcharging here.' },
  { id: 5, name: 'Ankit Srivastava', city: 'Mahanagar, Lucknow', rating: 4, days: 15, text: 'Very helpful staff and clean store. Got 10–12% discount on regular BP and acidity medicines compared to printed MRP.' },
  { id: 6, name: 'Meenakshi Gupta', city: 'Kaiserbagh, Lucknow', rating: 5, days: 19, text: 'Picked up ORS sachets, Vitamin D3, and cough syrup for my mother. The pharmacist checked every batch and explained when to take each dose.' },
  { id: 7, name: 'Vikram Singh', city: 'Aminabad, Lucknow', rating: 5, days: 24, text: 'Having their updated stock and rate list online is super convenient. You can check exact pack sizes, batch info, and prices from home.' },
  { id: 8, name: 'Kavita Pandey', city: 'Rajajipuram, Lucknow', rating: 5, days: 29, text: 'Best neighbourhood medical store in Hazratganj. A registered pharmacist is always present and politely verifies Schedule H prescriptions.' }
];

const SEED_BLOG = [
  { title: 'How to read a medicine label correctly', category: 'Medicine Safety', cover: 'images/med-01-paracetamol.jpg', days: 6,
    excerpt: 'Batch number, expiry, MRP and storage instructions: what each part of the label means and why it matters.',
    content: 'Every medicine pack carries important information. Reading it takes a minute and can prevent mistakes.\n\n## What to check every time\n- Name and strength: make sure it matches your prescription, for example 500 mg vs 650 mg.\n- Expiry date: never use a medicine after the expiry month printed on the pack.\n- Batch number: useful if there is ever a recall.\n- MRP: the maximum price you can be charged, including all taxes.\n\n## Storage instructions\nSome medicines like insulin need a refrigerator (2 to 8 °C). Others should be kept below 25 °C, away from sunlight and moisture.\n\nIf anything on the label is unclear, ask our pharmacist before using the medicine.' },
  { title: 'Monsoon health: preventing dehydration with ORS', category: 'Health Tips', cover: 'images/med-09-ors.jpg', days: 14,
    excerpt: 'Diarrhoea and fever are common in the rainy season. Here is how ORS helps and when to see a doctor.',
    content: 'During the monsoon, water-borne infections can cause diarrhoea and fluid loss, especially in children and the elderly.\n\n## How ORS helps\nOral rehydration salts replace both water and salts lost from the body. Mix one sachet in the exact amount of clean drinking water written on the pack.\n\n## See a doctor if\n- There is blood in the stool or high fever.\n- The person cannot keep fluids down.\n- There are signs of severe dehydration such as very little urine, drowsiness or sunken eyes.\n\nThis article is general information, not medical advice.' },
  { title: 'Why you should complete your antibiotic course', category: 'Medicine Safety', cover: 'images/med-02-azithromycin.jpg', days: 25,
    excerpt: 'Stopping antibiotics early can make infections come back stronger. Here is what to keep in mind.',
    content: 'Antibiotics work only against bacterial infections and only when taken exactly as prescribed.\n\n## Do\n- Take every dose at the prescribed time.\n- Complete the full course even if you feel better.\n\n## Do not\n- Share antibiotics or use leftover tablets.\n- Take antibiotics for a cold or flu without a doctor\'s advice.\n\nMisuse of antibiotics leads to antimicrobial resistance, which makes future infections harder to treat. Ask our pharmacist if you have questions about your prescription.' }
];

const DEFAULT_DATA = () => ({
  store: {
    name: 'Sanjeevani Medical Store',
    tagline: 'Affiliated hospital pharmacy serving OPD, IPD & emergency patients in Hazratganj, Lucknow',
    type: 'Hospital Pharmacy',
    lic20: 'UP32/20B/2024/0471',
    lic21: 'UP32/21B/2024/0472',
    holder: 'Ramesh Kumar Gupta',
    hospital: 'Example City Hospital, Lucknow',
    hospitalReg: 'HOSP-AFF/LKO/2024/889',
    address: 'Shop No. 12, Ground Floor, Example City Hospital Complex, Hazratganj, Lucknow, Uttar Pradesh 226001',
    pharmacist: 'Neha Verma',
    qualification: 'B.Pharm',
    regNo: 'UPPC/2019/12345',
    photo: 'images/pharmacist-neha.jpg',
    phone: '+91 98765 43210',
    whatsapp: '919876543210',
    email: 'care@sanjeevani-demo.in',
    website: 'https://sanjeevani-demo.pages.dev',
    hours: '9:00 AM - 10:00 PM (OPD) · IPD & Emergency Support',
    gstin: '09ABCDE1234F1Z5',
    showPtr: true
  },
  meds: SEED_MEDS.map(r => ({
    id: r[0], name: r[1], generic: r[2], company: r[3], category: r[4], pack: r[5], batch: r[6],
    expiry: r[7], stock: r[8], mrp: r[9], purchase: r[10], selling: r[11], gst: r[12], rx: !!r[13],
    desc: r[14], image: r[15], dosage: r[16], storage: r[17], caution: r[18]
  })),
  stockLog: [daysAgo(9), daysAgo(2)],
  nextId: 21,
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
  reviews: SEED_REVIEWS.map(r => ({ id: r.id, name: r.name, city: r.city, rating: r.rating, text: r.text, date: daysAgo(r.days), visible: true })),
  gallery: [
    { id: 1, type: 'store', title: 'Store front', desc: 'Our pharmacy at Hazratganj, Lucknow', img: 'images/gallery-store-front.svg', date: daysAgo(40) },
    { id: 2, type: 'store', title: 'Medicine counter & shelves', desc: 'Organised storage by category', img: 'images/hero-pharmacy-care.jpg', date: daysAgo(38) },
    { id: 3, type: 'store', title: 'Cold storage (2–8 °C)', desc: 'Refrigerator for insulin and biologics', img: 'images/hero-slide-coldchain.jpg', date: daysAgo(30) },
    { id: 4, type: 'certificate', title: 'Drug licence (20B / 21B)', desc: 'Retail drug licence issued by Drug Controller, U.P.', img: 'images/cert-drug-licence.svg', date: daysAgo(60) },
    { id: 5, type: 'certificate', title: 'Pharmacist registration', desc: 'State Pharmacy Council registration', img: 'images/cert-pharmacist-reg.svg', date: daysAgo(60) },
    { id: 6, type: 'affiliation', title: 'Hospital affiliation certificate', desc: 'Formal affiliation with Example City Hospital, Lucknow', img: 'images/hospital-affiliation-cert.jpg', date: daysAgo(20) },
    { id: 7, type: 'store', title: 'Hospital pharmacy & medical team', desc: 'Pharmacist and physician coordinating OPD/IPD prescriptions', img: 'images/hospital-pharmacy-team.jpg', date: daysAgo(12) }
  ],
  blog: SEED_BLOG.map((b, i) => ({ id: i + 1, title: b.title, category: b.category, date: daysAgo(b.days), author: 'Neha Verma, B.Pharm', cover: b.cover, excerpt: b.excerpt, content: b.content, published: true })),
  messages: []
});

const SEED_BY_ID = Object.fromEntries(DEFAULT_DATA().meds.map(m => [m.id, m]));

const DB = {
  load() {
    try {
      const d = JSON.parse(localStorage.getItem(DB_KEY));
      if (d && d.store && Array.isArray(d.meds)) {
        const def = DEFAULT_DATA();
        Object.keys(def).forEach(k => { if (d[k] === undefined) d[k] = def[k]; });
        d.meds = d.meds.map(m => {
          const seed = SEED_BY_ID[m.id];
          return seed ? { ...seed, ...m, image: m.image || seed.image, dosage: m.dosage || seed.dosage, storage: m.storage || seed.storage, caution: m.caution || seed.caution } : m;
        });
        if (Array.isArray(d.reviews)) d.reviews = d.reviews.filter(r => !r.sample);
        if (!Array.isArray(d.reviews) || !d.reviews.length) d.reviews = def.reviews;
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
  'Allergy': 'fa-head-side-cough', 'Skin Care': 'fa-hand-dots', 'First Aid': 'fa-kit-medical',
  'Cold & Cough': 'fa-lungs', 'Respiratory': 'fa-wind', 'Eye Care': 'fa-eye'
};
const catIcon = c => CAT_ICONS[c] || 'fa-pills';
const CAT_COLORS = {
  'Fever & Pain': '#ef4444', 'Antibiotic': '#7c3aed', 'Diabetes': '#0284c7', 'Heart & BP': '#e11d48',
  'Stomach Care': '#d97706', 'Vitamins': '#65a30d', 'Allergy': '#0891b2', 'Skin Care': '#db2777', 'First Aid': '#ea580c',
  'Cold & Cough': '#4338ca', 'Respiratory': '#0284c7', 'Eye Care': '#0891b2'
};
const catColor = c => CAT_COLORS[c] || '#4338ca';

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
