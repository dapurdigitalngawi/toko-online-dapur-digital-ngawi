# Dapur Digital Ngawi — GitHub ke Vercel

Kit ini membuat Vercel mengekstrak situs statis opsi 2 saat build. Setelah repository GitHub tersambung ke project Vercel, setiap commit/push baru akan memicu deployment otomatis.

## File yang diunggah ke repository GitHub

Unggah file-file di root kit ini ke **root repository**:

- `Dapur-Digital-Ngawi-Opsi-2.zip`
- `package.json`
- `build.mjs`
- `vercel.json`

Jangan ekstrak `Dapur-Digital-Ngawi-Opsi-2.zip` sebelum mengunggah; `build.mjs` mengekstraknya ke `dist/` saat deployment Vercel.

## Sambungkan ke project Vercel yang sudah memakai domain

1. Buat repository GitHub baru (atau gunakan repository yang memang khusus untuk situs ini) dan unggah keempat file di atas ke root-nya.
2. Di Vercel, buka project lama `vercel-import-dapur-digital-ngawi` milik team `dapurdigitalngawi`.
3. Buka **Settings → Git → Connect Git Repository**, pilih repository tadi, dan gunakan branch utama (`main` atau branch yang dipilih sebagai production).
4. Pastikan root directory adalah root repository dan commit pertama deployment berakhir dengan status **READY/PROMOTED**.
5. Vercel akan memakai `vercel.json`: `npm run build` mengekstrak website ke `dist/`, lalu Vercel menyajikan file statisnya.

Project yang sama mempertahankan domain Vercel yang sudah terpasang. Repository GitHub menjadi sumber perubahan; commit baru pada branch production akan memicu deployment otomatis.

## Catatan

- Jangan mengunggah ZIP ini ke `vercel.com/drop` jika tujuannya mempertahankan project/domain lama; Vercel Drop membuat project baru.
- Konektor GitHub tidak tersedia di sesi Arena ini, jadi pembuatan repository dan penyambungan Git pertama kali perlu dilakukan di situs GitHub/Vercel.
- Setelah repo terhubung, uji homepage, `/assets/site.css`, `/assets/og-cover.jpg`, `/robots.txt`, dan `/sitemap.xml` pada domain produksi.
