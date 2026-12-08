# ResiFlow 2.0 — corrected local-first edition

## Instalasi paling mudah (hosting/cPanel)
1. Ekstrak ZIP ke folder baru, misalnya `/public_html/resiflow/`. Pertahankan struktur `js/` dan `vendor/`. Jangan menimpa versi lama sebelum membuat cadangan.
2. Buka `https://domain-anda/resiflow/`. Wajib HTTPS (kamera dan penyimpanan/crypto); tidak perlu PHP, database server, atau konfigurasi backend.
3. Versi default mencoba library lokal terlebih dahulu, kemudian jsDelivr dengan versi tetap. Akses internet dibutuhkan saat library tidak dipasang lokal. Jika hosting tidak melayani `.mjs` sebagai `text/javascript` atau `application/javascript`, gunakan `.htaccess` yang disertakan atau atur MIME type pada hosting.

## Jalankan di komputer (Windows/macOS/Linux)
Instal Node.js 22 atau lebih baru. Buka terminal pada folder hasil ekstraksi.

```
npm start
```

Buka http://localhost:8765. Jangan buka index.html melalui file://. Jika ingin menjalankan mesin PDF/barcode tanpa CDN saat runtime, jalankan pada komputer yang terkoneksi internet terlebih dahulu:

```
npm install
npm run vendor
npm start
```

Folder `vendor` kemudian dapat disalin bersama aplikasi ke hosting. Instalasi vendor ini belum bisa diuji di lingkungan pembuatan karena akses jaringan diblokir. Paket npm memakai versi langsung yang dipatok; lockfile belum dihasilkan. Ini bukan PWA/service worker: hosting jarak jauh masih membutuhkan akses ke hosting tersebut. Server lokal hanya mendengarkan 127.0.0.1.

## Cara penggunaan
1. Buat batch per sesi packing. Impor PDF thermal Shopee (satu label per halaman). PDF identik dalam satu batch dikenali dengan SHA-256.
2. Buka Periksa. Nomor yang cocok antara teks dan barcode serta layout thermal dapat otomatis terverifikasi. Nomor lain harus diperiksa manual. Jangan memilih resi berdasarkan SKU, nomor telepon, atau nomor order.
3. Jika satu resi punya beberapa halaman, gabungkan halaman yang benar-benar terkait; periksa ulang seluruh halaman. Untuk A4 dengan satu label, gunakan crop margin sesuai preview dan cek barcode/quiet zone. PDF berisi beberapa resi dalam satu halaman harus dipisahkan terlebih dahulu di sumber; aplikasi ini tidak melakukan split label multi-region. Nomor yang sama pada dua rekaman akan diblokir sampai konfliknya diselesaikan.
4. Scan label fisik, termasuk yang telah ditempel, melalui USB (suffix Enter), kamera atau ketik manual. Jangan selesaikan rekonsiliasi jika belum memeriksa label relevan. Tanda ditemukan adalah bukti operator; bukan bukti paket sudah dikirim. Untuk label multi-halaman, pastikan semua halaman fisik tersedia sebelum menandai/scan resi. Jika halaman lanjutan hilang, jangan tandai resi ditemukan; cetak ulang set lengkap setelah pemeriksaan.
5. Selesaikan rekonsiliasi. Siapkan PDF 100 × 150 mm. PDF asli disimpan dan halaman di-embed sebagai vektor jika sumbernya vektor; tidak ada rekonstruksi barcode. Buka/unduh PDF, cetak pada skala 100%, margin 0, portrait, ukuran 100 × 150 mm. Periksa hasil fisik, keterbacaan barcode, dan semua halaman. Browser tidak dapat mengetahui apakah printer benar-benar mencetak.
6. Centang hanya resi yang seluruh halamannya tercetak dengan benar. Konfirmasi parsial memungkinkan sisa resi dicetak ulang. Batalkan job jika tidak ada yang berhasil. Pekerjaan pending disimpan beserta PDF hingga dikonfirmasi atau dibatalkan.
7. Arsipkan batch lama agar tidak bercampur. Ekspor cadangan berkala. Data browser tidak dijamin permanen; jangan hapus data situs. Cadangan JSON berisi PDF dan data pribadi pelanggan tanpa enkripsi. Simpan pada media aman; jangan unggah sembarangan.

## Migrasi versi lama
Ekspor backup JSON dari aplikasi lama sebelum mengganti file. Pada versi 2 pilih **Impor cadangan** untuk backup lama, atau **Pulihkan PDF dari versi lama** jika masih pada origin (scheme, hostname, port) yang sama. Data lama tetap utuh dalam database `resi-app`; versi baru memakai `resiflow-v2`. PDF dipulihkan ke batch baru dan nomor/status dicari kembali, bukan menyalin status lama yang mungkin keliru. Lakukan rekonsiliasi ulang. Cadangan v2 dipulihkan sebagai batch salinan, bukan menimpa data lokal. Job aktif dari backup menjadi terputus dan harus dibuat ulang setelah rekonsiliasi; PDF job aktif tidak disertakan di backup.

## Perbaikan utama
- Kecocokan nomor tepat dan unik; tanpa substring/alias token generik.
- Verifikasi identitas berdasarkan dua sumber atau operator; halaman tidak diketahui tidak hilang.
- Konflik, multipage, crop dan pengecualian melalui review eksplisit.
- Batch terisolasi; duplikat dokumen berbasis SHA-256.
- Transaksi IndexedDB lintas metadata/PDF, pemeriksaan revisi untuk konflik tab, kesalahan terlihat dan riwayat disimpan.
- Manifest cetak, gagal tertutup pada sumber hilang, checksum sumber/job, konfirmasi parsial dan validasi dimensi keluaran.
- PDF.js 6.5.438 dipatok (menggantikan 3.11.174 yang rentan CVE-2024-4367), evaluasi/scripting dinonaktifkan dan CSP membatasi pemuatan script. PDF-lib 1.17.1 dan ZXing 0.21.3 dipatok. Jangan menganggap semua dependensi bebas kerentanan; lakukan audit npm berkala. CDN tetap merupakan batas kepercayaan; vendor lokal lebih disarankan untuk penggunaan dokumen pelanggan.
- Kamera berhenti saat tab tidak aktif, pembatalan permintaan kamera, deteksi dengan ROI, fallback ZXing.
- Batas 50 MB/file, 500 halaman/file, 1.500 halaman/batch, 200 MB backup. Metadata dimuat bersama, PDF secara lazy. Backup tetap JSON Base64 untuk kompatibilitas dan kesederhanaan; tidak terenkripsi, bukan ZIP binary archive.

## Testing dan batasan
`npm test` tidak perlu dependency eksternal. 18 tes Node menguji domain, crop geometry dan mock print engine; lihat TEST-RESULTS.txt. Sintaks modul juga diperiksa. Pengujian browser penuh diblokir oleh kebijakan lingkungan (ERR_BLOCKED_BY_ADMINISTRATOR). Tidak tersedia file PDF Shopee riil, kamera, USB scanner, printer, atau akses npm/CDN. Mesin PDF sebenarnya dan dukungan API versi yang dipatok belum dijalankan end-to-end. Review manual adalah fallback yang disengaja; deteksi carrier/layout belum disertifikasi. Ukuran fisik dan barcode keluaran perlu diuji dengan printer target. Jangan gunakan untuk pengiriman massal sebelum pilot kecil dan membandingkan seluruh hasil dengan sumber asli.

### Pilot penerimaan
- Gunakan 5–10 label uji anonymized, termasuk satu multipage, satu gambar barcode, dan satu duplikat.
- Periksa semua nomor dan halaman. Scan separuh, refresh browser, pastikan status tetap benar. Impor PDF identik kembali, pastikan tidak menambah rekaman.
- Cetak sisanya; ukur 100 × 150 mm dan uji ulang barcode dengan scanner. Simulasikan printer berhenti di tengah dan konfirmasi hanya yang lengkap.
- Ekspor cadangan, pulihkan sebagai batch salinan, periksa data dan status. Jangan hapus batch asli sampai selesai.

## Referensi teknis
- https://github.com/advisories/GHSA-wgrm-67xf-hhpq
- https://www.npmjs.com/package/pdfjs-dist
- https://pdf-lib.js.org/docs/api/classes/pdfdocument
- https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API
