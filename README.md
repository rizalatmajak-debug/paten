# Aplikasi PATEN — Kantor Pertanahan Kabupaten Humbang Hasundutan

Kementerian ATR/BPN · Kanwil BPN Provinsi Sumatera Utara
Jl. Dolok Sanggul – Sidikalang No. 269, Sirisirisi, Kec. Doloksanggul, Kab. Humbang Hasundutan, Sumatera Utara 22457
WhatsApp 082273784505 · kab-humbanghasundutan@atrbpn.go.id · https://kab-humbanghasundutan.atrbpn.go.id

Aplikasi HP untuk pelaporan **PATEN**, yaitu pelayanan pertanahan di desa setiap hari Rabu.
Dalam bahasa Medan, *paten* berarti hebat, mantap, keren.

## Tautan

- **Formulir petugas:** https://rizalatmajak-debug.github.io/paten/
- **Dashboard pimpinan:** https://rizalatmajak-debug.github.io/paten/dashboard/

Pasang di HP: buka tautan di Chrome, lalu **⋮ › Tambahkan ke layar utama** (iPhone: Safari › Bagikan › Tambahkan ke Layar Utama).
Ikon oranye = formulir petugas, ikon teal = dashboard pimpinan.

## Fitur

**Formulir petugas (`index.html`)**
- Langkah 1: tanggal, kecamatan dan desa (154 desa/kelurahan Kab. Humbang Hasundutan), petugas, jumlah warga.
- Langkah 2: penghitung 9 jenis layanan, berkas, perkiraan PNBP, dan **identitas pemohon**
  (nama, jenis layanan, NIK, No. HP/WA, alamat, letak tanah/NIB/no. sertipikat, keterangan; satu kartu per pemohon).
- Langkah 3: temuan lapangan dan tindak lanjut, konfirmasi aparat desa, kepuasan warga, lokasi, foto kegiatan.
- Tetap bisa dibuka saat sinyal lemah; laporan yang gagal terkirim disimpan di HP dan bisa dikirim ulang.

**Jenis layanan**
Konsultasi · Informasi PTSL · Pengecekan Sertipikat · Peralihan Hak · Pemeliharaan Data · Roya ·
Surat Keterangan Pendaftaran Tanah · Pengaduan/Sengketa · Layanan Lainnya

**Dashboard pimpinan (`dashboard/`)**
- Angka utama, diagram layanan, warga, cakupan desa, status temuan, grafik per bulan, temuan yang belum selesai.
- Nama desa disembunyikan, tampil jika tombol "Lihat" diketuk.
- **Unduh PDF** (laporan A4 lewat jendela cetak) dan **Unduh Word** (.docx yang bisa diedit).
- Bisa dikunci dengan PIN.

## Data

Semua laporan tersimpan di Google Sheet **Sistem Pelaporan PATEN** milik kantor, lewat Google Apps Script (`Code.gs`):
- tab **Data**: satu baris per laporan kunjungan;
- tab **Pemohon**: satu baris per pemohon, berisi seluruh identitas yang diisi petugas;
- tab **Rekap Bulanan, Rekap Desa, Rekap Layanan, Tindak Lanjut**: terhitung otomatis.

Data pribadi pemohon (NIK, nomor HP) hanya ada di Google Sheet kantor. Dashboard dan laporan PDF/Word hanya memuat angka rekap.
Repositori ini tidak berisi data laporan.

## Isi repositori

| File | Fungsi |
|---|---|
| `index.html` | Formulir laporan petugas |
| `dashboard/index.html` | Dashboard kinerja pimpinan (alamat lama `dashboard.html` otomatis diarahkan ke sini) |
| `api.js` | Penghubung ke Google Apps Script |
| `laporan.js` | Pembuat laporan PDF dan Word dari dashboard |
| `vendor/docx.umd.js` | Pustaka pembuat file Word (docx, lisensi MIT — lihat `vendor/docx-LICENSE.txt`) |
| `manifest.json`, `manifest-dashboard.json`, `sw.js`, `icons/` | Pemasangan di layar utama HP dan mode tanpa sinyal |
| `Code.gs` | Salinan kode Apps Script (cadangan; yang berjalan ada di editor Apps Script) |

## Pengaturan di Google Sheet (menu PATEN)

- **1. Pasang sistem** — menyiapkan folder, tab, dan arsip bulanan otomatis.
- **2. Atur PIN dashboard** — mengunci dashboard dengan PIN.
- **3. Atur kode petugas** — membatasi siapa yang bisa mengirim laporan (saat ini tanpa kode).
- **Perbaiki rumus Rekap Desa** dan **Perbarui jenis layanan (Roya & SKPT)** — perawatan bila diperlukan.

## Memperbarui aplikasi

- Tampilan: unggah ulang file di repositori ini (Add file › Upload files); situs diperbarui sekitar 1 menit.
- Kode server: ubah di editor Apps Script, lalu **Terapkan › Kelola deployment › Edit › Versi baru** (tautan tetap sama).
