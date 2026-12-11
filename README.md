# Sanjeevani Medical Store – Demo Website

Pure HTML + CSS + vanilla JS + Font Awesome. No build step.

## Pages
| File | Page |
|---|---|
| index.html | Home: hero, licence card, pharmacist, QR, categories, medicines |
| medicines.html | All medicines: search, category, filter, sort, detail popup |
| rate-list.html | Rate list: MRP, PTR, PTC (selling), discount, availability, print |
| privacy-policy.html | Privacy policy |
| terms.html | Terms and conditions |
| about.html | About us: story, mission, vision, stats, pharmacist, licence |
| contact.html | Contact details, map, enquiry form (Admin → Messages mein aata hai) |
| reviews.html | Rating summary, customer review form (turant add hota hai), all reviews |
| faq.html | Searchable FAQ accordion with categories |
| gallery.html | Store photos, certificates, hospital affiliation + lightbox |
| blog.html | Blog list; `blog.html?id=N` se article page |
| admin.html | Admin panel (nav ke shield icon se khulta hai, login nahi hai) |

## Responsive
- 320px se 1440px+ tak tested (320, 360, 390, 412, 600, 768, 820, 1024, 1180, 1280, 1440) — koi horizontal scroll nahi.
- Website: 1100px se chhoti screen par hamburger button se **left side drawer** khulta hai (search, saare pages, Call/WhatsApp). Overlay tap, ✕, Esc ya swipe-left se band hota hai.
- Admin: 980px se neeche sidebar side drawer ban jaata hai; tables mobile par cards ban jaati hain; popups mobile par bottom sheet.

## Admin panel
Dashboard, Medicines (add/edit/delete), Rate list (purchase / selling / MRP inline edit, bulk discount, CSV export),
Weekly stock update, Store & licence settings (pharmacist photo upload), Website QR (PNG download / print), Backup & reset.
Website content: About page edit, Blog (cover image upload, draft/publish), Gallery & certificates (multi image upload / drag-drop),
Reviews (hide / show / delete / add), FAQ (add / edit / reorder / delete), Messages (contact form inbox, WhatsApp reply).

## Cloudflare Pages par deploy
1. dash.cloudflare.com → Workers & Pages → Create → Pages → **Upload assets**.
2. Project name do (e.g. `sanjeevani-demo`), is folder ki saari files (ya zip) upload karo → Deploy.
3. URL milega: `https://<project>.pages.dev`. Admin → Store & licence mein **Website URL** wahi daalo, QR usi se banega.
4. Custom domain: Pages project → Custom domains → Add.

Ya GitHub repo mein push karke Pages se connect karo (Framework: None, Build command: blank, Output dir: `/`).

## Important (live karne se pehle)
- Demo data browser ke **localStorage** mein save hota hai: admin changes sirf usi browser mein dikhenge.
  Real store ke liye backend lagao (Cloudflare D1 + Pages Functions, ya Firebase).
- Customer reviews aur contact messages bhi abhi sirf usi browser mein save hote hain jahan se submit hue. Sabko dikhane ke liye backend zaroori hai.
- Images localStorage mein ~5 MB limit tak hi save ho sakti hain; live version mein Cloudflare R2 / storage use karo.
- Website par koi fake review nahi hai — reviews sirf customers ya admin add karte hain. Certificates ki images placeholder hain (SAMPLE likha hai); apne asli documents Admin → Gallery se upload karo.
- Licence numbers, pharmacist, address, prices starter values hain — Admin → Store & licence mein client ki asli details daalo (dashboard par reminder dikhta hai jab tak save nahi karte).
- Admin panel public hai. **Cloudflare Zero Trust → Access** se `/admin.html` ko email OTP se protect karo.
- Licence numbers, naam, prices sab sample hain. Privacy / Terms lawyer se review karwao.
- UPFSDA ke official order se required fields match kar lo.
