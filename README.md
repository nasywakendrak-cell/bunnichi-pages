# Bunnichi Collection

Website buku interaktif Bunnichi, diterbitkan melalui GitHub Pages.

Situs: https://nasywakendrak-cell.github.io/bunnichi-pages/

## Menyiapkan ulasan dan masukan bersama

1. Buat Google Spreadsheet baru, lalu buka **Extensions → Apps Script**.
2. Salin isi `Code.gs` ke editor Apps Script.
3. Pilih **Deploy → New deployment → Web app**. Atur **Execute as: Me** dan **Who has access: Anyone**, lalu deploy dan salin URL `/exec`.
4. Di `app.js`, isi `GOOGLE_SHEETS_API_URL` dengan URL deployment tadi. Commit dan push perubahan; pengunjung dapat mengirim serta melihat ulasan bersama.

Masukan dan ulasan yang dikirim melalui situs akan tersimpan dan dapat dilihat publik. Jangan gunakan Spreadsheet ini untuk data pribadi atau sensitif.

## Foto

Letakkan file foto di root repositori dengan nama persis seperti yang dipakai di `index.html`: `1001453512_2.jpg`, `watermarked_img_8987962907494623157.jpg`, `1001450260_2.jpg`, `1001449978_3.jpg`, `1001450091_3.jpg`, dan `3320ca49.jpeg`. Foto yang gagal dimuat akan menampilkan placeholder agar tidak menjadi ikon gambar rusak.

## Penerbitan

Workflow GitHub Actions di `.github/workflows/pages.yml` menerbitkan `main` ke GitHub Pages setiap kali ada push. Aktifkan **Settings → Pages → Build and deployment → Source: GitHub Actions** jika belum aktif.
