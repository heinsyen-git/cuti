# Woori HR System – Cuti & Izin

Tampilan aplikasi (frontend). Data dan proses tetap di Google Apps Script (Code.gs).

## Struktur folder

```
index.html              Kerangka halaman + daftar file yang dimuat
css/style.css           Semua tampilan (warna, tombol, tabel, tampilan HP)
img/                    logo-woori.png, ikon.png (ikon tab)
js/
  config.js             Alamat Web App Apps Script (/exec)  ← ganti di sini bila link berubah
  bahasa.js             Terjemahan Indonesia ↔ Korea
  inti/                 Bagian dasar yang dipakai semua menu
    konstanta.js        Jenis cuti/izin, status, peran akun
    helper.js           Format tanggal & angka, hari kerja, urutan jabatan
    server.js           Komunikasi ke Apps Script, tampilan instan
    login.js            Login, keluar, ganti password, jendela konfirmasi
    tampilan.js         Menu atas, link dari email, kunci Pengaturan, pengingat
  fitur/                Satu file per menu
    pengajuan.js        Halaman karyawan & formulir cuti/izin
    persetujuan.js      Tracking, persetujuan Manager & Director
    saldo.js            Saldo cuti per divisi
    input-cuti.js       Input pengajuan oleh admin
    riwayat.js          Riwayat pengajuan & hapus massal
    data-karyawan.js    Data karyawan & impor Excel
    lampiran-ekspor.js  Foto bukti & ekspor Excel
    laporan.js          Laporan cuti
    penggajian.js       Penggajian (tersembunyi di Pengaturan)
    hari-libur.js       Hari libur & Google Kalender
    pengguna.js         Akun pengguna, detail karyawan, hapus data
  event.js              Reaksi klik tombol & isian
  mulai.js              Menjalankan aplikasi
alat/gabung.js          Menggabungkan semua file menjadi appscript/Index.html
appscript/Index.html    DIBUAT OTOMATIS – salin ke Index.html di Apps Script
```

## Saat update
1. Edit file yang perlu saja (misalnya `js/fitur/riwayat.js`).
2. Di `index.html`, naikkan angka `?v=` (misalnya `?v=2026.12.10-1`) agar browser karyawan mengambil file terbaru.
3. Commit. GitHub Actions akan membuat ulang `appscript/Index.html` dalam ±1 menit.
4. Jika perubahan juga perlu di Apps Script, salin isi `appscript/Index.html` ke Index.html di editor Apps Script.

Urutan `<script>` di `index.html` penting. Jangan diubah.
