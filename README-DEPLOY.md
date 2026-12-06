# Yasafi EduTrack — paket siap deploy

Isi folder ini adalah hasil akhir (sudah di-minify). Upload ISINYA (bukan folder pembungkusnya) ke GitHub, lalu hubungkan ke Vercel.

## Cara deploy (Vercel)
1. Buat repository GitHub baru, upload semua isi folder ini (index.html, assets/, icons/, sw.js, manifest.webmanifest, offline.html, vercel.json).
2. Vercel → Add New Project → pilih repository → Framework: **Other** → Build Command & Output kosongkan → Deploy.
3. Buka link .vercel.app di HP (Chrome) dan PC (Chrome/Edge). Banner "Pasang Yasafi EduTrack" muncul; ketukan pertama di layar langsung memunculkan dialog install.
   iPhone/iPad: Safari → Bagikan → Tambah ke Layar Utama (iOS tidak mengizinkan install otomatis).

## Setiap kali ada pembaruan
Ganti file di GitHub; Vercel otomatis deploy. Pengguna menerima versi baru saat membuka ulang aplikasi.

## Wajib dibaca: keamanan data (Supabase)
Menyembunyikan source TIDAK mengamankan data. Pengaman sejati ada di database:
- Login Guru saat ini mencocokkan username/password di browser dari daftar guru yang diunduh. Artinya data guru (termasuk password) terbaca oleh siapa pun yang memegang anon key. Pindahkan verifikasi login ke fungsi database (RPC) dan simpan password ter-hash.
- Pastikan RLS aktif di semua tabel dan role `anon` hanya boleh SELECT data yang memang publik (mis. transkrip santri), bukan INSERT/UPDATE/DELETE.
