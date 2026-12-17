# Dapur Digital Ngawi — Opsi 2 (static production source)

Folder ini berisi desain opsi 2 lengkap beserta aset, metadata SEO, `robots.txt`, dan `sitemap.xml`. Tidak memerlukan build step atau framework. `index.html` berada di root sehingga dilayani sebagai homepage.

## Status

Paket ini sudah disiapkan dan divalidasi secara lokal, tetapi **belum dipublikasikan ke domain produksi**. Sumber live Vercel saat ini masih versi lama. Jangan menimpa sumber live sebelum deployment folder ini siap.

## Deploy ke project Vercel yang sudah ada

1. Ekstrak folder ini di komputer yang memiliki Vercel CLI dan akses ke akun/team Vercel.
2. Dari folder `VERCEL-OPTION2-STATIC-SOURCE`, jalankan:

   ```bash
   vercel link --scope dapurdigitalngawi --project vercel-import-dapur-digital-ngawi
   vercel --prod
   ```

3. Pastikan pilihan project adalah `vercel-import-dapur-digital-ngawi` dan scope/team `dapurdigitalngawi`. Periksa URL preview/deployment sebelum mengonfirmasi target production bila CLI meminta konfirmasi.
4. Setelah deployment berstatus `READY` dan `PROMOTED`, verifikasi homepage, seluruh path aset `/assets/` dan `/images/`, `/robots.txt`, serta `/sitemap.xml` di `https://dapurdigitalngawi.my.id`.

## Catatan isi

- Mempertahankan desain responsif opsi 2 dan aset lokal aslinya.
- Metadata canonical, Open Graph/Twitter, dan JSON-LD berada di `index.html`.
- Pembayaran yang ditampilkan tetap QRIS dan Transfer BCA; pembayaran tunai di booth tidak diaktifkan.
- Sitemap hanya berisi homepage. Perbarui `lastmod` hanya ketika konten halaman benar-benar berubah secara signifikan.
