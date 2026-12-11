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
| admin.html | Admin panel (nav ke shield icon se khulta hai, login nahi hai) |

## Admin panel
Dashboard, Medicines (add/edit/delete), Rate list (purchase / selling / MRP inline edit, bulk discount, CSV export),
Weekly stock update, Store & licence settings (pharmacist photo upload), Website QR (PNG download / print), Backup & reset.

## Cloudflare Pages par deploy
1. dash.cloudflare.com → Workers & Pages → Create → Pages → **Upload assets**.
2. Project name do (e.g. `sanjeevani-demo`), is folder ki saari files (ya zip) upload karo → Deploy.
3. URL milega: `https://<project>.pages.dev`. Admin → Store & licence mein **Website URL** wahi daalo, QR usi se banega.
4. Custom domain: Pages project → Custom domains → Add.

Ya GitHub repo mein push karke Pages se connect karo (Framework: None, Build command: blank, Output dir: `/`).

## Important (live karne se pehle)
- Demo data browser ke **localStorage** mein save hota hai: admin changes sirf usi browser mein dikhenge.
  Real store ke liye backend lagao (Cloudflare D1 + Pages Functions, ya Firebase).
- Admin panel public hai. **Cloudflare Zero Trust → Access** se `/admin.html` ko email OTP se protect karo.
- Licence numbers, naam, prices sab sample hain. Privacy / Terms lawyer se review karwao.
- UPFSDA ke official order se required fields match kar lo.
