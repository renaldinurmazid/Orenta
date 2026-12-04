# PRD Design: Redesign Portal Booking Merchant

**Tanggal:** 15 November 2026
**Status:** Draft untuk review produk, desain, dan engineering
**Produk:** SewaRapi, portal booking publik per merchant (`/booking?store=KODETOKO`)
**Kode yang dibahas:** `resources/js/pages/booking/` (`index.tsx`, `vehicle.tsx`, `checkout.tsx`, `status.tsx`, `store-error.tsx`) beserta `layouts/portal-layout.tsx` dan `components/portal-ui.tsx`

---

## 1. Ringkasan

Portal booking adalah halaman yang dipakai pelanggan merchant untuk mencari unit, memesan, membayar, dan memantau pesanan. Redesign ini merapikan seluruh alur pelanggan agar lebih cepat diselesaikan di ponsel, dengan langkah berikutnya yang selalu jelas dan tampilan yang konsisten di semua halaman.

Fokus perubahan:

1. Pencarian dan katalog yang lebih cepat dipakai.
2. Detail unit yang langsung menjawab "apakah tersedia dan berapa totalnya".
3. Checkout yang dibagi per langkah, dengan rincian biaya dan waktu tahan unit yang selalu terlihat.
4. Halaman status pesanan yang menampilkan **satu tindakan berikutnya** di bagian atas (bayar, unggah dokumen, atau tunggu).
5. Sistem tampilan yang seragam, termasuk halaman error toko.

Tidak ada perubahan aturan bisnis (hold, harga, status booking, KYC, pembayaran). Redesign hanya menyentuh tampilan dan alur layar.

| Item | Keterangan |
| --- | --- |
| Pengguna utama | Pelanggan (penyewa) merchant |
| Perangkat | Ponsel lebih dulu. Layout sekarang satu kolom maksimal `max-w-md` (28 rem) dan dipertahankan |
| Stack | Laravel + Inertia + React 19, Tailwind 4, komponen Radix/shadcn |
| Cakupan halaman | Katalog, detail unit, checkout, status pesanan (cek + detail), error toko, layout portal |

---

## 2. Kondisi saat ini dan masalah

Alur sekarang (berdasarkan `routes/booking.php` dan controller):

```mermaid
flowchart LR
    A[Katalog<br/>/booking] --> B[Detail unit<br/>/booking/vehicle/id]
    B -- Pesan sekarang<br/>POST hold --> C[Checkout<br/>/booking/checkout]
    C -- Kirim pesanan<br/>POST /booking --> D[Status pesanan<br/>/booking/status]
    D --> E[Bayar + unggah bukti]
    D --> F[Unggah KTP/SIM/selfie<br/>bila KYC wajib]
    E --> G[Merchant konfirmasi]
    F --> G
    X[Error toko] -.kode toko salah.- A
```

Temuan per halaman, semuanya dibaca dari kode:

### 2.1 Katalog (`index.tsx`)

| # | Temuan | Dampak |
| --- | --- | --- |
| K1 | Tanggal diisi lewat dua `datetime-local` bawaan browser, lalu harus menekan "Cari unit". Kategori langsung menerapkan filter, tanggal tidak | Perilaku filter tidak konsisten, tanggal sulit diisi di ponsel |
| K2 | Filter lain (layanan, transmisi, bahan bakar, penumpang) tersembunyi di balik "Filter lainnya" | Pelanggan tidak tahu filter ada |
| K3 | Judul "Sewa mobil, cepat dan tanpa ribet." dan lencana "Stok dicek sesuai tanggal" tertulis tetap, tampil juga sebelum tanggal dipilih. Kata "mobil" tidak cocok bila merchant menyewakan jenis kendaraan lain | Pesan menyesatkan |
| K4 | Estimasi total hanya muncul setelah tanggal dipilih. Kartu unit hanya menampilkan satu foto | Perbandingan antar unit lemah |
| K5 | Tidak ada pengurutan (harga, kapasitas). PRD Implementasi (5.2) menyebut filter lokasi pengambilan, belum ada di UI | Pencarian kurang lengkap |
| K6 | Kondisi kosong hanya satu kalimat tanpa tombol bantuan (reset filter, geser tanggal, WhatsApp) | Pelanggan buntu |

### 2.2 Detail unit (`vehicle.tsx`)

| # | Temuan | Dampak |
| --- | --- | --- |
| D1 | Galeri foto hanya titik indikator. Tidak ada geser, thumbnail, atau perbesar | Foto sulit dinilai |
| D2 | Tombol bawah "Pilih tanggal/Ubah tanggal" hanya membuka form, tanpa menggulir ke kartu "Periode sewa" | Pelanggan tidak melihat apa yang berubah |
| D3 | Total hanya "tarif × hari". Add-on, biaya antar, dan deposit baru jelas di checkout atau tersebar di kartu "Informasi tarif" | Harga akhir mengejutkan |
| D4 | Status "Tersedia/Tidak tersedia" berupa lencana kecil di atas judul | Informasi terpenting kurang menonjol |
| D5 | Syarat sewa, tarif sopir, dan deposit tersebar di tiga blok terpisah di bagian bawah | Banyak gulir sebelum memesan |

### 2.3 Checkout (`checkout.tsx`)

| # | Temuan | Dampak |
| --- | --- | --- |
| C1 | Penunjuk "Langkah 1 dari 2" selalu 50%, tetapi langkah 2 (pembayaran) terjadi di halaman status dan tidak dijelaskan | Pelanggan tidak tahu apa yang menunggu setelah "Kirim pesanan" |
| C2 | Hitung mundur penahanan unit berada di badan form dan ikut tergulir hilang. Saat habis, hanya muncul teks "pilih ulang unit" tanpa tombol | Pelanggan bisa kehabisan waktu tanpa sadar, lalu buntu |
| C3 | Satu form panjang: data penyewa, layanan dan pengambilan, add-on, tiket syarat, rincian biaya | Banyak gulir, risiko meninggalkan form |
| C4 | Rincian biaya berada di bawah. Bilah bawah hanya memuat total | Pelanggan tidak melihat komponen biaya saat mengisi |
| C5 | Harga dihitung ulang lewat `router.get` setiap opsi berubah, termasuk saat halaman pertama dimuat | Permintaan berlebih dan kedipan angka |
| C6 | Placeholder nama "Sesuai KTP", tetapi KTP baru diminta nanti di halaman status | Pesan kurang konsisten |

### 2.4 Status pesanan (`status.tsx`)

| # | Temuan | Dampak |
| --- | --- | --- |
| S1 | Stepper berupa lima batang tanpa label. Label hanya di atribut `title` dan teks "Tahap n dari 5" | Tidak terbaca di ponsel |
| S2 | Daftar langkah tidak memuat `awaiting_deposit_refund`. Untuk status itu `stepIndex = -1`, sehingga stepper hilang | Bug tampilan nyata |
| S3 | Ringkasan pesanan (13 baris) muncul **sebelum** form pembayaran dan KYC. Tindakan yang perlu dilakukan pelanggan berada di bawah | Pelanggan melewatkan langkah berikutnya |
| S4 | Status akhir (Dibatalkan, Ditolak, Kedaluwarsa) hanya berupa lencana. Stepper disembunyikan dan tidak ada penjelasan atau tombol lanjut | Pelanggan bingung harus bagaimana |
| S5 | Tombol e-ticket/cetak dikomentari di kode. Tautan invoice (rute `booking.invoice` sudah ada) tidak tampil | Fitur PRD 5.7 belum terpenuhi |
| S6 | Tidak ada riwayat perubahan status yang bisa dilihat pelanggan | Sulit menelusuri apa yang sudah terjadi |
| S7 | Gaya berbeda dari halaman lain: tombol dan input memakai gaya default (bukan `h-11 rounded-xl` / `fieldClass`), blok memakai kelas manual alih-alih `PortalCard`, jarak label `gap-3` vs `gap-1.5` | Terasa seperti aplikasi lain |
| S8 | Form "Cek pesanan" tidak menjelaskan di mana kode booking ditemukan | Pelanggan salah isi |

### 2.5 Error toko (`store-error.tsx`)

| # | Temuan | Dampak |
| --- | --- | --- |
| E1 | Pesan memuat contoh URL teknis (`/booking?store=RENTALJAYA`) | Tidak bisa dipahami pelanggan awam |
| E2 | Satu-satunya tombol menuju halaman utama SewaRapi, bukan jalan keluar yang berguna. Untuk toko nonaktif tertulis "hubungi rental" tanpa kontak | Jalan buntu |
| E3 | Tidak ada kolom untuk mengetik kode toko | Pelanggan tidak bisa memperbaiki sendiri |

### 2.6 Layout portal (`portal-layout.tsx`)

| # | Temuan |
| --- | --- |
| L1 | Menu samping (Sheet) berisi Beranda, Cek pesanan, WhatsApp admin, sama persis dengan navigasi bawah |
| L2 | Subjudul header selalu "Rental kendaraan". Info toko (alamat, jam operasional) hanya muncul di footer atau menu |
| L3 | Footer: "Didukung oleh SewaRapi All rights reserved." (tanda baca dan tata bahasa) |

---

## 3. Tujuan dan metrik sukses

Belum ada baseline di repo. Semua target di bawah **usulan** dan harus divalidasi setelah event pelacakan terpasang (lihat 8).

**Tujuan**

1. Pelanggan menemukan unit yang tersedia untuk tanggalnya dengan lebih sedikit langkah.
2. Pelanggan tahu harga akhir dan waktu tahan unit sebelum menekan "Kirim pesanan".
3. Setelah memesan, pelanggan langsung tahu apa yang harus dilakukan berikutnya.
4. Seluruh portal terasa satu produk: satu gaya, satu bahasa tampilan.

| Metrik | Cara ukur | Target usulan |
| --- | --- | --- |
| Katalog ke detail unit | Klik "Lihat unit" / sesi katalog | Naik |
| Detail unit ke checkout | Hold dibuat / kunjungan detail dengan tanggal | Naik |
| Checkout selesai | Pesanan terkirim / hold dibuat | Naik |
| Hold kedaluwarsa tanpa pesanan | Hold expired / hold dibuat | Turun |
| Bukti bayar terkirim dalam 1 jam setelah pesanan | Pembayaran dibuat / pesanan awaiting_payment | Naik |
| Kelengkapan KYC (bila wajib) | Dokumen lengkap / pesanan | Naik |
| Pesanan kedaluwarsa karena tidak dibayar | Status Kedaluwarsa / pesanan | Turun |
| Pertanyaan WhatsApp soal "cara bayar/status" | Survei merchant percobaan | Turun |

---

## 4. Pengguna dan use case

**Pelanggan** membuka tautan dari merchant (WhatsApp, Instagram, atau kartu nama), biasanya di ponsel, kadang dengan koneksi lambat dan pertama kali memakai portal.

Use case utama:

1. Mencari unit untuk tanggal tertentu dan membandingkan beberapa unit.
2. Memeriksa detail satu unit: foto, spesifikasi, tarif, deposit, syarat.
3. Memesan: mengisi data, memilih layanan dan lokasi pengambilan, menambah add-on.
4. Membayar dan mengunggah bukti.
5. Mengunggah KTP, SIM, dan selfie bila merchant mewajibkan KYC.
6. Kembali nanti untuk melihat status, termasuk lewat tautan yang dikirim merchant.
7. Menghubungi merchant via WhatsApp bila ada kendala.

**Merchant** tidak mengubah halaman ini, tetapi mendapat manfaat: pesanan masuk lebih lengkap dan pembayaran lebih cepat.

---

## 5. Scope

| Masuk scope | Di luar scope |
| --- | --- |
| Redesign lima halaman di `resources/js/pages/booking/` | Dashboard merchant (`pages/bookings/*`, kalender, keuangan, dll.) |
| Penyesuaian `portal-layout.tsx` dan `portal-ui.tsx` (komponen bersama) | Aturan bisnis: hold, harga, status, KYC, deposit, pembayaran |
| Komponen baru khusus portal (stepper, sheet filter, date range, dll.) | Payment gateway dan notifikasi WhatsApp otomatis (fase 2) |
| Konsistensi gaya, copywriting, aksesibilitas, state kosong/error/loading | Redesign tampilan desktop lebar. Portal tetap kolom ponsel |
| Penambahan data kecil dari backend bila dibutuhkan UI (lihat 7.6) | Branding kustom per merchant (warna, font) |
| Event pelacakan untuk metrik | Super Admin, onboarding merchant, halaman login |

---

## 6. Prinsip desain

1. **Satu layar, satu tugas.** Setiap layar punya satu aksi utama yang jelas.
2. **Tindakan berikutnya di atas.** Pelanggan tidak perlu menggulir untuk tahu harus apa.
3. **Harga jujur sejak awal.** Total, DP, dan deposit terlihat sebelum komitmen.
4. **Waktu terlihat.** Batas hold dan batas bayar selalu tampil dan tidak ikut tergulir.
5. **Ibu jari dulu.** Aksi utama di bawah layar, target sentuh minimal 44 px.
6. **Konsisten.** Semua halaman memakai `PortalCard`, `fieldClass`, `Pill`, `BottomBar`, `SectionTitle`. Tidak ada gaya sendiri per halaman.
7. **Bahasa pelanggan.** Hindari istilah teknis. Jelaskan akibat setiap aksi.

---

## 7. Kebutuhan per halaman

P0 wajib rilis pertama, P1 menyusul dalam rilis yang sama bila waktu cukup, P2 setelah rilis.

### 7.1 Katalog

| ID | Kebutuhan | Prio |
| --- | --- | --- |
| K-1 | Satu kartu pencarian ringkas di atas: tanggal ambil dan kembali dalam satu bidang rentang (bottom sheet pemilih tanggal + jam), dengan teks ringkasan "Sab 21 Nov 09:00 → Sen 23 Nov 09:00 · 2 hari" | P0 |
| K-2 | Pencarian berjalan otomatis setelah tanggal terisi. Tidak ada tombol "Cari unit" yang membedakan perilaku dari kategori | P0 |
| K-3 | Filter lengkap di bottom sheet "Filter" (layanan, transmisi, bahan bakar, penumpang), dengan jumlah filter aktif di tombol dan chip filter yang bisa dihapus | P0 |
| K-4 | Pengurutan: harga terendah, harga tertinggi, kapasitas terbesar | P1 |
| K-5 | Judul dan lencana tidak lagi bernada tetap. Judul memakai nama toko; lencana "Stok dicek sesuai tanggal" hanya tampil setelah tanggal dipilih. Hilangkan kata "mobil" | P0 |
| K-6 | Kartu unit: foto geser (maks 3 gambar) atau satu foto, nama, kategori, tiga spesifikasi, harga per hari, dan bila tanggal dipilih **total estimasi** menonjol | P0 |
| K-7 | Chip kategori tetap, dengan jumlah unit tersedia per kategori bila murah dihitung | P2 |
| K-8 | Kondisi kosong: dua pesan berbeda ("belum ada unit" vs "tidak ada unit untuk tanggal ini") dengan tombol Reset filter, Ubah tanggal, dan Tanya admin via WhatsApp | P0 |
| K-9 | Skeleton saat memuat hasil, tanpa menghapus daftar lama | P1 |
| K-10 | Filter lokasi pengambilan (pool/bandara/antar) sesuai PRD Implementasi 5.2 | P2 |

### 7.2 Detail unit

| ID | Kebutuhan | Prio |
| --- | --- | --- |
| D-1 | Galeri bisa digeser, ada penghitung "2/6", ketuk untuk layar penuh | P0 |
| D-2 | Banner ketersediaan di bawah judul yang menonjol: Tersedia (hijau) atau Tidak tersedia (merah) beserta tanggal yang dicek | P0 |
| D-3 | Kartu "Periode sewa" menempel di dekat judul. Tombol "Ubah tanggal" membuka bottom sheet pemilih tanggal yang sama dengan katalog | P0 |
| D-4 | Kartu "Perkiraan biaya": sewa × hari, opsi dengan sopir, DP/wajib bayar, deposit (terpisah), dan catatan "add-on dihitung di langkah berikut" | P0 |
| D-5 | Tarif, deposit, dan syarat dikelompokkan dalam akordeon "Tarif & deposit" dan "Syarat sewa". Terbuka bila merchant mewajibkan | P1 |
| D-6 | Bilah bawah: harga/hari + total estimasi, tombol "Pesan sekarang". Bila tanggal belum dipilih, tombol "Pilih tanggal" membuka sheet tanggal (tidak hanya mengubah state) | P0 |
| D-7 | Bila tidak tersedia, tampilkan saran: geser tanggal atau lihat unit serupa yang tersedia | P2 |
| D-8 | Tombol bagikan dan WhatsApp tetap | P0 |

### 7.3 Checkout

| ID | Kebutuhan | Prio |
| --- | --- | --- |
| C-1 | Checkout dibagi 3 langkah di satu halaman dengan stepper berlabel: **Data penyewa → Layanan & add-on → Tinjau & kirim**. Pindah langkah tanpa memuat ulang | P0 |
| C-2 | Stepper menjelaskan alur penuh: Data → Layanan → Tinjau → **Bayar** (dilakukan di halaman status setelah pesanan terkirim). Teks di langkah terakhir menyebut apa yang terjadi setelah "Kirim pesanan" | P0 |
| C-3 | Hitung mundur hold menempel di header (sticky) pada setiap langkah. Warna berubah saat tersisa kurang dari 2 menit | P0 |
| C-4 | Saat hold habis: tampil layar penuh dengan tombol "Pilih ulang unit" menuju detail unit dengan tanggal yang sama. Form tidak dihapus bila hold masih bisa dibuat ulang | P0 |
| C-5 | Ringkasan unit + periode menjadi kartu ringkas di atas. Rincian biaya dapat dibuka dari bilah bawah ("Lihat rincian") tanpa menggulir | P0 |
| C-6 | Bilah bawah: total, DP, tombol aksi langkah ("Lanjut" / "Kirim pesanan") | P0 |
| C-7 | Perhitungan ulang harga: tidak dipanggil saat mount, memakai debounce, dan menampilkan skeleton angka alih-alih nilai lama | P1 |
| C-8 | Validasi per langkah dengan pesan di bawah bidang. Fokus pindah ke bidang pertama yang salah | P0 |
| C-9 | Teks tombol syarat: tautkan "Baca syarat sewa" ke bottom sheet berisi `rental_terms` penuh, centang persetujuan tetap di bawah | P1 |
| C-10 | Perbaiki placeholder nama (tidak lagi "Sesuai KTP" bila KYC tidak diwajibkan) | P1 |

### 7.4 Status pesanan

**Cek pesanan (Lookup)**

| ID | Kebutuhan | Prio |
| --- | --- | --- |
| S-1 | Bidang kode dan telepon memakai `fieldClass`, dengan teks bantuan "Kode ada di pesan WhatsApp atau halaman setelah memesan" | P0 |
| S-2 | Pesan error spesifik tanpa membocorkan data (kode atau telepon tidak cocok) dan batas percobaan sesuai throttle yang ada | P1 |

**Detail pesanan**

| ID | Kebutuhan | Prio |
| --- | --- | --- |
| S-3 | Header: kode (dengan tombol salin), badge status, nama unit, periode | P0 |
| S-4 | Kartu **"Langkah berikutnya"** di bawah header, isinya mengikuti status (tabel 7.5). Berisi satu kalimat, satu tombol, dan batas waktu bila ada | P0 |
| S-5 | Stepper berlabel horizontal (Bayar, Review, Terkonfirmasi, Berjalan, Selesai) dengan langkah aktif disorot. Tambahkan langkah "Deposit" bila status `awaiting_deposit_refund` | P0 |
| S-6 | Status akhir (Dibatalkan, Ditolak, Kedaluwarsa) memakai tampilan sendiri: judul, penjelasan, alasan bila ada, tombol "Pesan lagi" dan "Hubungi merchant" | P0 |
| S-7 | Urutan konten: Langkah berikutnya → Pembayaran (bila perlu) → Verifikasi identitas (bila perlu) → Ringkasan pesanan → Riwayat → Kontak | P0 |
| S-8 | Ringkasan pesanan dalam akordeon: "Unit & jadwal" dan "Rincian biaya", masing-masing berisi baris yang sekarang ada | P1 |
| S-9 | Pembayaran: pilihan metode sebagai kartu (bukan chip), instruksi dan nomor rekening mudah disalin, nominal otomatis terisi sisa minimum, pratinjau bukti sebelum kirim, status "sedang diperiksa merchant" yang menonjol | P0 |
| S-10 | KYC: tiap dokumen satu kartu dengan status, catatan penolakan, dan pengambilan foto langsung dari kamera. Teks persetujuan data diringkas dengan tautan "Selengkapnya" | P1 |
| S-11 | Riwayat status untuk pelanggan: linimasa ringkas dari data yang aman ditampilkan (butuh backend, lihat 7.6) | P2 |
| S-12 | Tombol "Unduh invoice / e-ticket" bila invoice tersedia, memakai rute `booking.invoice` yang sudah ada | P1 |
| S-13 | Gunakan komponen portal yang sama (`PortalCard`, `fieldClass`, tombol `h-11 rounded-xl`) di seluruh halaman | P0 |

### 7.5 Isi kartu "Langkah berikutnya" menurut status

| Status | Pesan untuk pelanggan | Tombol utama |
| --- | --- | --- |
| Menunggu Pembayaran | "Bayar minimal Rp… sebelum {batas}. Setelah itu pesanan Anda diperiksa merchant." | Bayar sekarang |
| Menunggu Review Berkas | "Pembayaran diterima. Lengkapi atau tunggu pemeriksaan dokumen." | Unggah dokumen (bila kurang) |
| Terkonfirmasi | "Pesanan dikonfirmasi. Ambil unit pada {tanggal} di {lokasi}." | Hubungi merchant |
| Sedang Berjalan | "Unit sedang Anda sewa. Kembalikan paling lambat {tanggal}." | Hubungi merchant |
| Menunggu Pengembalian Deposit | "Unit sudah kembali. Merchant sedang memproses deposit Anda." | Hubungi merchant |
| Selesai | "Terima kasih telah menyewa." | Unduh invoice, Pesan lagi |
| Dibatalkan / Ditolak / Kedaluwarsa | Penjelasan sesuai status | Pesan lagi |

### 7.6 Dependensi backend (kecil)

Redesign dirancang agar bisa jalan **tanpa** perubahan backend untuk P0. Beberapa P1/P2 membutuhkan tambahan data:

| Kebutuhan | Data yang perlu ditambahkan |
| --- | --- |
| S-6 alasan pembatalan/penolakan | `cancellation_reason` pada props `booking/status` (sudah ada di model merchant) |
| S-11 riwayat | Daftar peristiwa status aman-publik (tanpa data internal, tanpa nama staf) |
| S-12 invoice | Tautan invoice bertanda tangan dan status invoice |
| K-7 / K-10 | Hitungan per kategori dan data lokasi pengambilan |
| Event pelacakan | Endpoint ringan atau pengiriman event dari frontend |

### 7.7 Error toko

| ID | Kebutuhan | Prio |
| --- | --- | --- |
| E-1 | Pesan dalam bahasa pelanggan, tanpa contoh URL teknis. Contoh: "Kami tidak menemukan toko dengan kode ini. Cek tautan dari rental Anda atau ketik kode tokonya di bawah." | P0 |
| E-2 | Kolom "Kode toko" dengan tombol "Buka" yang mengarah ke `/booking?store=KODE` | P0 |
| E-3 | Untuk toko nonaktif: tampilkan kontak merchant bila tersedia secara publik, jika tidak, saran menghubungi lewat kanal asal tautan | P1 |
| E-4 | Tampilan memakai komponen dan tipografi portal, bukan halaman polos | P1 |

### 7.8 Layout bersama

| ID | Kebutuhan | Prio |
| --- | --- | --- |
| L-1 | Header menampilkan logo + nama toko, dan baris kecil berisi kota/alamat atau status "Buka hingga …" bila datanya ada. Jangan menulis tetap "Rental kendaraan" | P1 |
| L-2 | Hapus duplikasi: menu samping hanya memuat info toko (alamat, kontak, jam) dan tautan bantuan. Navigasi utama hanya di bar bawah | P1 |
| L-3 | Perbaiki footer: "Didukung oleh SewaRapi." | P0 |
| L-4 | `BottomBar` dan navigasi bawah tidak saling menutupi. Pada halaman yang punya `BottomBar` (detail, checkout), navigasi bawah tidak tampil (perilaku `chrome=false` dipertahankan) | P0 |
| L-5 | Dukungan mode gelap tetap, dengan kontras AA | P0 |

---

## 8. Wireframe

Wireframe teks di bawah menunjukkan **struktur**, bukan tampilan akhir. Desain visual final dibuat di Figma berdasarkan sistem komponen portal yang ada.

### 8.1 Status pesanan (perubahan terbesar)

```
┌──────────────────────────────┐
│ ‹  Pesanan SR-8K2M4P  [salin]│
│ [ Menunggu Pembayaran ]      │
│ Avanza 1.3 G · 21–23 Nov     │
├──────────────────────────────┤
│ ● Bayar ─ ○ Review ─ ○ Konf. │
│ ─ ○ Berjalan ─ ○ Selesai     │
├──────────────────────────────┤
│ LANGKAH BERIKUTNYA           │
│ Bayar minimal Rp 400.000     │
│ sebelum 21 Nov, 14:30        │
│ ⏱ sisa 02:14:09              │
│ [      Bayar sekarang      ] │
├──────────────────────────────┤
│ Pembayaran                   │
│ (•) BCA 123…  ( ) QRIS       │
│ Nominal  [ Rp 400.000 ]      │
│ Bukti    [ Unggah foto ]     │
│ [     Kirim bukti bayar    ] │
├──────────────────────────────┤
│ ▸ Unit & jadwal              │
│ ▸ Rincian biaya              │
│ ▸ Riwayat                    │
├──────────────────────────────┤
│ [ WhatsApp merchant ]        │
└──────────────────────────────┘
```

### 8.2 Checkout, langkah 2 dari 3

```
┌──────────────────────────────┐
│ ‹  Form pemesanan            │
│ Data ─ ● Layanan ─ Tinjau ─  │
│ Bayar (setelah pesan dikirim)│
│ ⏱ Unit ditahan 09:12 lagi    │
├──────────────────────────────┤
│ Avanza · 21–23 Nov           │
├──────────────────────────────┤
│ Jenis sewa                   │
│ [ Lepas kunci | Dengan sopir]│
│ Lokasi pengambilan           │
│ [ Ambil di pool          ▾ ] │
│ Add-on                       │
│ [✓] Kursi bayi   Rp 50.000   │
├──────────────────────────────┤
│ Total Rp 1.200.000           │
│ DP Rp 400.000 · Lihat rincian│
│ [ ‹ Kembali ] [   Lanjut   ] │
└──────────────────────────────┘
```

### 8.3 Katalog

```
┌──────────────────────────────┐
│ [logo] Rental Jaya      [☰]  │
├──────────────────────────────┤
│ 📅 Sab 21 Nov 09:00 →        │
│    Sen 23 Nov 09:00 · 2 hari │
│ [ Filter (2) ]  [ Urutkan ▾ ]│
│ (Semua)(SUV)(MPV)(City car)  │
├──────────────────────────────┤
│ ┌──────────────────────────┐ │
│ │ [foto]        ● Tersedia │ │
│ │ Avanza 1.3 G        2022 │ │
│ │ 7 kursi · Matic · Bensin │ │
│ │ Rp 400.000/hari          │ │
│ │ 2 hari ≈ Rp 800.000      │ │
│ │ [       Lihat unit     ] │ │
│ └──────────────────────────┘ │
└──────────────────────────────┘
```

---

## 9. Edge case

| Kondisi | Perilaku yang diharapkan |
| --- | --- |
| Hold habis saat mengisi checkout | Layar penuh dengan "Pilih ulang unit". Data yang sudah diisi disimpan di perangkat sampai pesanan terkirim atau ditinggalkan |
| Unit diambil pelanggan lain saat hold dibuat | Pesan jelas di detail unit, dengan saran tanggal atau unit lain |
| Tanggal selesai lebih awal dari mulai | Pemilih tanggal mencegah, pesan di bawah bidang |
| Koneksi putus saat kirim pesanan atau bukti | Tombol kembali aktif, pesan "Belum terkirim", tidak ada pengiriman ganda (idempotent di backend tetap berlaku) |
| Berkas bukti terlalu besar atau format salah | Pesan sebelum unggah (maks 5 MB, JPG/PNG/PDF) |
| Tautan status tanpa token atau token tidak valid | Tampilkan form "Cek pesanan" dengan pesan bantuan, bukan halaman kosong |
| Merchant mengubah status saat pelanggan membuka halaman | Halaman memuat ulang data saat fokus kembali ke tab |
| Tenant tanpa KYC wajib | Seluruh blok KYC tidak tampil |
| Tidak ada metode pembayaran terdaftar | Tampil instruksi pembayaran teks dan pilihan Transfer/QRIS seperti sekarang |
| Toko tanpa nomor WhatsApp | Tombol WhatsApp disembunyikan, bukan dinonaktifkan |
| Foto unit tidak ada | Placeholder ikon mobil seperti sekarang |
| Banyak foto atau koneksi lambat | Gambar `loading="lazy"`, dimensi tetap agar tidak menggeser layout |

---

## 10. Persyaratan non-fungsional

- **Keamanan dan privasi:** tidak ada perubahan pada token akses, verifikasi telepon, throttle, dan penyimpanan KYC privat. Redesign tidak boleh menampilkan dokumen identitas atau data internal merchant. Kode booking dan token tidak ditulis ke log atau event pelacakan.
- **Isolasi tenant:** konteks toko tetap lewat `?store=KODE` pada seluruh tautan (`portalUrl`). Tidak ada tautan yang kehilangan kode toko.
- **Kinerja:** halaman pertama di jaringan 4G menengah terasa responsif. Gambar malas dimuat, pemanggilan harga dengan debounce, tidak ada permintaan saat mount yang tidak perlu.
- **Aksesibilitas:** target sentuh minimal 44 px; kontras WCAG AA di mode terang dan gelap; stepper dan status bisa dibaca pembaca layar (teks, bukan hanya warna); dialog dan sheet mengunci fokus dan bisa ditutup dengan Esc; semua bidang berlabel.
- **Bahasa:** seluruh teks Bahasa Indonesia, nominal dalam Rupiah, waktu mengikuti zona waktu tenant.
- **Kompatibilitas:** Safari iOS dan Chrome Android dua versi terakhir; `env(safe-area-inset-bottom)` dipertahankan.

---

## 11. Rencana rilis

Rilis bertahap di balik feature flag per toko, mulai dari beberapa merchant percobaan.

1. **Tahap 1, fondasi dan status pesanan:** perbaikan bug S2, kartu "Langkah berikutnya", stepper berlabel, urutan konten, status akhir, konsistensi komponen, error toko, perbaikan footer dan layout (S-1 sampai S-9, S-13, E-1, E-2, L-3, L-4).
2. **Tahap 2, checkout dan detail unit:** checkout bertahap, hold sticky, bottom sheet tanggal, kartu perkiraan biaya, galeri (C-1 sampai C-8, D-1 sampai D-4, D-6, D-8).
3. **Tahap 3, katalog dan penyempurnaan:** filter sheet, pengurutan, kartu unit baru, kondisi kosong, KYC dan riwayat, invoice (K-1 sampai K-9, S-10 sampai S-12, sisa P1/P2).

Alasan urutan: status pesanan adalah tempat pelanggan kembali berkali-kali dan memuat tindakan yang berpengaruh langsung pada pendapatan merchant (pembayaran, KYC).

Tanggal belum ditetapkan, perlu estimasi engineering.

---

## 12. Risiko

| Risiko | Dampak | Mitigasi |
| --- | --- | --- |
| Pelanggan terbiasa dengan alur lama | Kebingungan sementara | Feature flag, uji di merchant percobaan, pembaruan bertahap |
| Checkout bertahap menambah klik | Penyelesaian turun | Ukur "checkout selesai" sebelum dan sesudah, siap menggabungkan langkah |
| Bottom sheet tanggal sulit dipakai di sebagian perangkat | Pelanggan tidak bisa memilih tanggal | Pertahankan input bawaan sebagai cadangan, uji perangkat |
| Kartu "Langkah berikutnya" tidak sesuai kebijakan tiap merchant | Pesan keliru (misalnya lokasi, batas waktu) | Teks hanya memakai data yang sudah ada, tanpa janji kebijakan |
| Data tambahan backend terlambat | P1/P2 tertunda | P0 dirancang tanpa dependensi backend |
| Komponen bersama berubah dan memengaruhi halaman lain | Regresi | Perubahan `portal-ui.tsx` dicakup uji visual semua halaman portal |

---

## 13. Pertanyaan terbuka

- [ ] Apakah merchant hanya menyewakan mobil, atau juga motor/jenis lain? Menentukan copy judul katalog dan ikon placeholder.
- [ ] Dasar urutan label "Unit populer" di katalog saat tanggal belum dipilih. Apakah memang berdasarkan popularitas?
- [ ] Apakah checkout boleh 3 langkah, atau pemilik produk ingin tetap satu halaman dengan bagian yang bisa dilipat?
- [ ] Apa saja info toko publik yang boleh ditampilkan di header (alamat, jam operasional, kontak)?
- [ ] Apakah pelanggan boleh melihat riwayat status dan alasan pembatalan?
- [ ] Apakah e-ticket/cetak akan diaktifkan di rilis ini? Kodenya sekarang dikomentari.
- [ ] Siapa merchant percobaan tahap 1, dan kapan jadwalnya?
- [ ] Alat pelacakan event apa yang dipakai (belum terlihat di repo)?
- [ ] Apakah ada panduan merek SewaRapi untuk portal (warna, tipografi) selain token Tailwind yang ada?
