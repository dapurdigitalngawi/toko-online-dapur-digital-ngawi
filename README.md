# Patch build untuk upload GitHub dari Android

Repo saat ini sudah berisi file situs opsi 2 dalam kondisi folder asetnya diratakan di root. Patch ini membuat Vercel menyalin ulang aset ke struktur `dist/assets/` dan `dist/images/` saat build.

## Cara pakai

1. Ekstrak ZIP patch ini di Android.
2. Di repo GitHub, buka file `build.mjs`, pilih **Edit**, ganti seluruh isinya dengan `build.mjs` dari patch, lalu commit.
3. Ulangi untuk `vercel.json`.
4. Pastikan repo juga memiliki `package.json` dan `package-lock.json` yang memakai `fflate` 0.8.4.
5. Di project Vercel lama, sambungkan repo ini melalui **Settings → Git → Connect Git Repository**.

Setelah tersambung, Vercel menjalankan `npm run build` dan menyajikan folder `dist/`. Patch diuji lokal: 41 file statis dihasilkan, 31 rujukan lokal lolos, dan audit dependensi bersih.

Jangan mengunggah ZIP patch ini sebagai file tunggal ke repo; ekstrak dahulu dan ganti isi kedua file tersebut.
