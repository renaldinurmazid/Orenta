# PRD Implementasi SewaRapi
**Versi:** 2.0  
**Tanggal:** 22 Oktober 2026  
**Status:** Draft implementasi  
**Produk:** SaaS manajemen rental kendaraan multi-tenant

---

## 1. Ringkasan Produk

SewaRapi adalah platform SaaS untuk membantu bisnis rental kendaraan mengelola armada, jadwal booking, pelanggan, serah terima unit, transaksi, pengeluaran, pengemudi, dan perawatan. Platform juga menyediakan portal booking publik untuk pelanggan serta Super Admin untuk mengelola tenant dan langganan.

**Keputusan arsitektur penting:** setiap merchant tidak mendapatkan subdomain khusus. Seluruh merchant menggunakan aplikasi dan domain utama SewaRapi, lalu dibedakan menggunakan **kode toko pada query parameter**.

Contoh URL portal publik:

- `https://sewarapi.com/booking?store=RENTALJAYA`
- `https://sewarapi.com/booking?store=MAKMUR01`
- `https://sewarapi.com/booking?store=AB123`

Kode toko menjadi identitas tenant yang terlihat pada URL publik. Backend tetap harus memvalidasi kode toko dan membatasi semua data berdasarkan `tenant_id`; query parameter **bukan** mekanisme otorisasi.

---

## 2. Tujuan Produk

1. Mencegah bentrok jadwal dan double-booking armada.
2. Memusatkan data unit, pelanggan, booking, inspeksi, pembayaran, dan pengeluaran.
3. Mempermudah pelanggan melihat kendaraan, mengajukan booking, mengirim dokumen, dan memeriksa status pesanan.
4. Menyediakan pencatatan transaksi serta laporan operasional yang mudah dipahami.
5. Memungkinkan pemilik platform mengelola tenant dan paket langganan dari satu Super Admin.
6. Menyediakan portal publik multi-tenant tanpa perlu membuat subdomain per merchant.

### 2.1 Indikator keberhasilan

- Tidak ada dua booking aktif yang mengalokasikan unit yang sama pada rentang waktu yang tumpang tindih.
- Setiap booking dan transaksi dapat ditelusuri melalui ID unik.
- Merchant hanya dapat mengakses data tenant miliknya.
- Pelanggan dapat membuka portal merchant melalui kode toko.
- Status booking dan pembayaran konsisten antara portal pelanggan dan dasbor merchant.

---

## 3. Pengguna dan Hak Akses

| Peran | Hak akses utama |
|---|---|
| Pengunjung | Melihat katalog dan detail unit untuk kode toko tertentu |
| Pelanggan | Membuat booking, mengunggah dokumen, membayar, melihat status booking |
| Merchant Owner | Mengelola pengaturan toko, staf, armada, jadwal, transaksi, laporan |
| Merchant Admin/Staff | Mengakses fitur sesuai izin yang diberikan pemilik |
| Driver | Melihat tugas dan jadwal penugasan yang diberikan |
| Super Admin | Mengelola tenant, paket, langganan, konfigurasi platform, dan audit |

### 3.1 Isolasi tenant

- Setiap data bisnis wajib memiliki `tenant_id`, kecuali data global yang memang milik platform.
- Backend mengambil tenant dari kode toko yang telah divalidasi atau dari konteks tenant pada sesi pengguna.
- Semua query dan operasi tulis tenant harus dibatasi dengan `tenant_id`.
- Jangan menganggap `store=KODE` sebagai bukti bahwa pengguna berhak mengakses dasbor merchant.
- ID objek yang dikirim klien tetap harus divalidasi terhadap tenant aktif untuk mencegah IDOR.
- Akses Super Admin dipisahkan dari peran merchant dan dicatat dalam audit log.

---

## 4. Ruang Lingkup Produk

Produk terdiri dari tiga area utama:

1. **Portal Booking Publik** — etalase kendaraan dan alur booking pelanggan.
2. **Dasbor Operasional Merchant** — pengelolaan jadwal, armada, pesanan, inspeksi, keuangan, driver, dan perawatan.
3. **Super Admin SaaS** — pengelolaan tenant, paket langganan, status platform, dan pemantauan penggunaan.

Fitur GPS live, blacklist bersama, split payout, dan pembagian hasil investor dapat dirilis setelah MVP stabil.

---

## 5. Portal Booking Publik

### 5.1 Resolusi tenant menggunakan kode toko

Portal booking menggunakan satu rute publik dengan query parameter `store`.

Contoh:

`https://sewarapi.com/booking?store=RENTALJAYA`

Perilaku sistem:

1. Frontend membaca parameter `store`.
2. Frontend mengirim kode ke endpoint publik untuk mencari tenant.
3. Backend menormalisasi dan memvalidasi kode toko.
4. Backend hanya mengembalikan profil publik dan katalog tenant yang aktif.
5. Jika parameter kosong, tidak dikenal, atau tenant tidak aktif, tampilkan halaman yang menjelaskan masalah dan cara kembali ke halaman utama.
6. URL untuk halaman detail dan checkout harus mempertahankan konteks kode toko, atau menyimpan konteks tenant secara aman dalam state aplikasi.
7. Backend tetap memvalidasi tenant pada setiap permintaan; jangan hanya mengandalkan nilai tenant dari frontend.

Contoh URL yang disarankan:

- Beranda portal: `/booking?store=RENTALJAYA`
- Detail unit: `/booking/vehicle/UNIT-001?store=RENTALJAYA`
- Form booking: `/booking/checkout?store=RENTALJAYA`
- Status pesanan: `/booking/status?store=RENTALJAYA&code=SR-XXXXXX`

Parameter `code` status booking bukan rahasia autentikasi. Halaman status sebaiknya juga memerlukan token akses yang sulit ditebak atau verifikasi tambahan, dan tidak menampilkan dokumen identitas atau informasi sensitif secara terbuka.

### 5.2 Pencarian dan filter unit

- Rentang tanggal serta jam mulai dan selesai sewa.
- Lokasi pengambilan: pool, bandara, atau antar ke alamat.
- Transmisi manual/matic.
- Kapasitas penumpang.
- Bahan bakar: bensin, diesel, atau kendaraan listrik.
- Kelas kendaraan.
- Layanan lepas kunci atau dengan sopir.
- Hasil pencarian hanya menampilkan unit yang tersedia untuk seluruh rentang sewa, termasuk buffer time dan blokir perawatan.

### 5.3 Katalog dan detail kendaraan

- Galeri foto interior dan eksterior.
- Merek, model, tahun, kapasitas penumpang dan koper.
- Fitur kendaraan seperti audio, Bluetooth, dan ISOFIX jika relevan.
- Harga dasar dan biaya tambahan.
- Syarat sewa, kebijakan bahan bakar, batas wilayah, serta kebijakan pembatalan.
- Status ketersediaan berdasarkan tanggal dan jam yang dipilih.

### 5.4 Add-on

Merchant dapat mengatur add-on, antara lain:

- Kursi bayi.
- Proteksi tambahan.
- Paket makan sopir.
- Biaya antar-jemput di luar radius.
- Add-on lain dengan harga tetap atau berdasarkan durasi.

### 5.5 Verifikasi identitas (KYC)

- Formulir unggah KTP, SIM A, foto selfie dengan identitas, serta tautan akun sosial media jika diwajibkan merchant.
- Validasi format, ukuran file, dan tipe file di server.
- Berkas identitas disimpan pada penyimpanan privat dan tidak memiliki URL publik permanen.
- Akses berkas dibatasi untuk staf berwenang, menggunakan URL bertanda tangan dengan masa berlaku jika diperlukan.
- Catat persetujuan pemrosesan data dan tetapkan kebijakan retensi serta penghapusan dokumen.
- Status pemeriksaan: belum dikirim, menunggu review, disetujui, ditolak, perlu perbaikan.

### 5.6 Checkout dan pembayaran

- Kalkulasi harga berdasarkan durasi, tarif unit, layanan sopir, add-on, biaya antar, deposit, diskon, dan biaya lain.
- Bedakan **deposit jaminan** dari pendapatan sewa.
- Opsi pembayaran penuh atau uang muka (DP), sesuai pengaturan merchant.
- Metode pembayaran pada MVP: transfer manual dan/atau QRIS yang dikonfirmasi manual sesuai kemampuan operasional.
- Fase berikutnya: payment gateway dengan QRIS, virtual account, e-wallet, dan kartu kredit.
- Verifikasi status pembayaran wajib dilakukan di backend. Untuk gateway, gunakan callback/webhook yang diverifikasi tanda tangannya dan idempotent.
- Jangan pernah menganggap pembayaran berhasil hanya karena pengguna kembali ke halaman sukses.

### 5.7 Tracking booking dan e-ticket

Status booking yang direkomendasikan:

`Draft → Menunggu Pembayaran → Menunggu Review Berkas → Terkonfirmasi → Sedang Berjalan → Selesai`

Status alternatif: `Dibatalkan`, `Ditolak`, `Kedaluwarsa`, `Menunggu Pengembalian Deposit`.

- Halaman status menggunakan kode booking dan verifikasi tambahan.
- E-ticket menampilkan ringkasan pesanan yang tidak memuat dokumen identitas.
- Tombol WhatsApp mengarah ke nomor CS merchant yang telah dikonfigurasi.
- Perubahan status dicatat pada riwayat aktivitas.

---

## 6. Dasbor Operasional Merchant

### 6.1 Manajemen kalender dan armada

Tampilan kalender harian, mingguan, dan bulanan serta timeline armada.

Status visual yang disarankan:
- Tersedia: hijau.
- Sedang disewa: biru.
- Menunggu review: kuning.
- Perawatan atau diblokir: merah.

Fungsi:
- Filter unit, kategori, status, dan rentang waktu.
- Membuka detail booking dari kalender.
- Memindahkan booking ke unit lain dengan validasi ketersediaan.
- Drag-and-drop hanya diperbolehkan setelah backend memvalidasi ulang konflik.
- Blokir unit untuk perawatan atau pemakaian internal.
- Atur buffer time untuk pencucian dan persiapan unit.

### 6.2 Pencegahan double-booking

Ini merupakan aturan bisnis kritis.

- Gunakan interval waktu yang konsisten, direkomendasikan `[start_at, end_at)` (waktu mulai inklusif, waktu selesai eksklusif).
- Tambahkan buffer sebelum unit dapat dipesan kembali.
- Ketika checkout dimulai, buat hold sementara dengan waktu kedaluwarsa yang dapat dikonfigurasi.
- Hold tidak boleh berlangsung tanpa batas; job terjadwal harus melepaskan hold yang kedaluwarsa.
- Saat booking dikonfirmasi, lakukan pemeriksaan konflik kembali di backend.
- Gunakan transaksi database dan mekanisme penguncian/constraint yang sesuai dengan DBMS agar dua permintaan serentak tidak berhasil mengalokasikan unit yang sama.
- Cek konflik terhadap booking aktif, hold aktif, dan blokir perawatan.
- Jika pemindahan unit gagal validasi, batalkan perubahan dan tampilkan alasan.
- Frontend boleh menampilkan ketersediaan, tetapi backend adalah sumber kebenaran.

Kondisi tumpang tindih untuk dua interval adalah:

`existing.start_at < requested.end_at AND existing.end_at > requested.start_at`

Perhitungan harus memasukkan buffer sesuai aturan merchant.

### 6.3 Serah terima dan inspeksi digital

- Catat odometer awal dan akhir.
- Catat level bahan bakar atau baterai.
- Ambil foto kondisi unit saat keluar dan kembali.
- Tandai goresan/kerusakan pada diagram atau foto kendaraan.
- Catat aksesoris dan kelengkapan unit.
- E-sign untuk persetujuan syarat sewa, beserta waktu dan identitas penanda tangan.
- Simpan catatan inspeksi sebagai bagian dari riwayat booking.
- Jika ada kerusakan, catat estimasi biaya dan status tindak lanjut.

### 6.4 Transaksi, deposit, denda, dan laporan

- Catat tagihan, pembayaran, pengembalian dana, dan deposit secara terpisah.
- Hitung denda keterlambatan berdasarkan waktu kembali, toleransi, dan tarif per jam yang dikonfigurasi.
- Perhitungan akhir harus dapat ditinjau staf dan tidak mengubah transaksi lama tanpa jejak audit.
- Buat invoice dan kwitansi dengan identitas merchant; sediakan PDF dan opsi berbagi melalui WhatsApp.
- Catat pendapatan sewa dan pengeluaran seperti bahan bakar, tol, perawatan, komisi, dan biaya operasional.
- Sediakan ringkasan omzet, pembayaran tertunda, deposit yang masih ditahan, biaya, dan laba/rugi sederhana.
- Laporan harus membedakan omzet, arus kas, deposit jaminan, dan estimasi laba.

### 6.5 Unit titip dan bagi hasil investor

- Catat pemilik unit, kontrak kerja sama, periode berlaku, skema persentase, serta komponen biaya yang diperhitungkan.
- Hitung bagi hasil berdasarkan aturan yang disepakati, misalnya pendapatan bersih setelah komisi rental dan biaya yang memenuhi syarat.
- Tampilkan rincian perhitungan dan riwayat pembayaran.
- Fitur ini bukan prioritas MVP; perlu validasi aturan akuntansi dan kontrak masing-masing merchant.

### 6.6 Driver

- Profil driver dan dokumen yang relevan.
- Jadwal dan penugasan per booking.
- Pencegahan jadwal driver yang bentrok.
- Catatan uang makan, uang jalan, komisi, dan pembayaran.
- Informasi kontak driver hanya dibagikan kepada pelanggan yang berhak dan pada waktu yang sesuai.

### 6.7 Pemeliharaan dan dokumen kendaraan

- Jadwal servis berdasarkan tanggal atau odometer.
- Catatan bengkel, suku cadang, biaya, dan downtime unit.
- Pengingat masa berlaku STNK, pajak tahunan, dan uji KIR jika berlaku.
- Unit yang sedang menjalani perawatan tidak dapat dipesan pada rentang yang diblokir.

### 6.8 Blacklist pelanggan

- Catatan internal merchant untuk riwayat risiko dan kejadian yang dapat dibuktikan.
- Batasi akses berdasarkan peran, simpan alasan dan bukti, serta sediakan mekanisme koreksi.
- **Blacklist lintas-merchant bukan fitur MVP.** Jika kelak dibuat, wajib ada dasar pemrosesan yang sah, kebijakan tata kelola, kontrol akses, masa retensi, mekanisme sengketa/koreksi, dan perlindungan dari tuduhan yang tidak terverifikasi.

### 6.9 Integrasi GPS

- Integrasi melalui provider GPS yang mendukung API resmi.
- Simpan kredensial integrasi secara aman di backend, bukan di frontend.
- Tampilkan lokasi hanya kepada pengguna berwenang.
- Perhatikan persetujuan, kebutuhan operasional, kebijakan privasi, dan retensi data lokasi.
- Direncanakan untuk fase lanjutan.

---

## 7. Otomasi dan Komunikasi

### 7.1 Notifikasi WhatsApp

Notifikasi yang direncanakan:
- Booking dibuat dan instruksi pembayaran.
- Pembayaran diterima.
- Pengingat H-1 sebelum mulai sewa.
- Pengingat menjelang batas waktu pengembalian.
- Pengingat pelunasan.
- Perubahan status booking.

Implementasi:
- Gunakan WhatsApp Business Platform atau provider resmi.
- Simpan template pesan dan status pengiriman.
- Gunakan antrean pekerjaan, retry dengan batas, dan idempotency agar pesan tidak terkirim berulang.
- Jangan menyertakan KTP, SIM, atau data sensitif dalam isi pesan.
- Sediakan fallback jika pengiriman gagal.
- Otomasi WhatsApp masuk fase 2.

---

## 8. Super Admin SaaS

### 8.1 Manajemen tenant

- Membuat, mengaktifkan, menangguhkan, dan menonaktifkan tenant.
- Mengatur nama bisnis, kode toko unik, kontak, logo, dan konfigurasi publik.
- Melihat ringkasan penggunaan, status langganan, dan aktivitas tenant.
- Kode toko harus unik, mudah dibaca, tidak peka huruf besar-kecil, dan menggunakan karakter yang diizinkan.

Contoh kode: `RENTALJAYA`, `MAKMUR01`.

Aturan kode toko:
- Disimpan dalam bentuk normalisasi, misalnya uppercase.
- Pola yang disarankan: `^[A-Z0-9-]{3,30}$`.
- Tidak boleh sama dengan kode tenant lain.
- Perubahan kode memerlukan validasi keunikan dan dapat memengaruhi tautan yang telah dibagikan; tampilkan peringatan dan sediakan redirect/alias bila dibutuhkan.
- Hindari karakter yang memerlukan URL encoding atau berpotensi membingungkan.

### 8.2 Langganan

- Paket Starter, Pro, dan Enterprise.
- Masa trial, tanggal mulai dan berakhir, status langganan, batas pengguna/unit/booking sesuai paket.
- Riwayat invoice dan status pembayaran langganan.
- Pengingat perpanjangan dan kebijakan grace period.
- Akses fitur dikontrol oleh entitlement paket di backend.

### 8.3 Pembayaran dan biaya platform

- Pantau transaksi yang diproses melalui payment gateway.
- Catat biaya platform dan aturan komisi secara eksplisit.
- Jika kelak mendukung split payout, verifikasi bahwa gateway dan model bisnis mendukungnya.
- Jangan menyimpan data kartu pembayaran sensitif; serahkan pemrosesan kartu ke provider yang sesuai.

### 8.4 Pengumuman sistem

- Buat pengumuman, changelog, dan pemberitahuan pemeliharaan.
- Tentukan target tenant dan jadwal tayang.
- Simpan riwayat publikasi.

### 8.5 Domain

Pada desain ini, **subdomain dan custom domain per merchant tidak termasuk scope**. Seluruh portal menggunakan domain SewaRapi dengan query parameter kode toko. Domain kustom dapat dipertimbangkan sebagai fitur terpisah pada roadmap jika kebutuhan pasar mengharuskannya.

---

## 9. Model Data Awal

Nama tabel dapat disesuaikan dengan stack yang digunakan.

| Entitas | Field penting |
|---|---|
| `tenants` | `id`, `name`, `store_code`, `status`, `logo`, `contact`, `timezone` |
| `users` | `id`, `name`, `phone`,`email`, `password_hash`/identity provider |
| `tenant_members` | `tenant_id`, `user_id`, `role`, `permissions` |
| `subscription_plans` | `id`, `name`, `limits`, `features`, `price` |
| `subscriptions` | `tenant_id`, `plan_id`, `status`, `trial_ends_at`, `current_period_end` |
| `vehicles` | `id`, `tenant_id`, `name`, `registration_number`, `specs`, `status`, `buffer_minutes` |
| `vehicle_photos` | `id`, `tenant_id`, `vehicle_id`, `storage_key`, `sort_order` |
| `customers` | `id`, `tenant_id`, `name`, `phone`, `email` |
| `customer_documents` | `id`, `tenant_id`, `customer_id`, `document_type`, `storage_key`, `review_status` |
| `bookings` | `id`, `tenant_id`, `booking_code`, `customer_id`, `vehicle_id`, `start_at`, `end_at`, `status`, `expires_at` |
| `booking_holds` | `id`, `tenant_id`, `vehicle_id`, `start_at`, `end_at`, `expires_at`, `status` |
| `booking_addons` | `id`, `tenant_id`, `booking_id`, `addon_id`, `quantity`, `price` |
| `addons` | `id`, `tenant_id`, `name`, `price`, `pricing_type`, `is_active` |
| `payments` | `id`, `tenant_id`, `booking_id`, `amount`, `method`, `status`, `provider_reference` |
| `deposits` | `id`, `tenant_id`, `booking_id`, `amount`, `status`, `returned_at` |
| `expenses` | `id`, `tenant_id`, `category`, `amount`, `occurred_at`, `vehicle_id` |
| `inspections` | `id`, `tenant_id`, `booking_id`, `phase`, `odometer`, `fuel_level`, `notes`, `signed_at` |
| `inspection_photos` | `id`, `tenant_id`, `inspection_id`, `storage_key`, `damage_annotations` |
| `drivers` | `id`, `tenant_id`, `name`, `phone`, `status` |
| `driver_assignments` | `id`, `tenant_id`, `driver_id`, `booking_id`, `start_at`, `end_at` |
| `maintenance_records` | `id`, `tenant_id`, `vehicle_id`, `maintenance_type`, `scheduled_at`, `odometer`, `status` |
| `vehicle_documents` | `id`, `tenant_id`, `vehicle_id`, `document_type`, `expires_at`, `storage_key` |
| `invoices` | `id`, `tenant_id`, `booking_id`, `invoice_number`, `total`, `status` |
| `audit_logs` | `id`, `tenant_id`, `actor_user_id`, `action`, `entity_type`, `entity_id`, `created_at` |
| `notifications` | `id`, `tenant_id`, `recipient`, `channel`, `template`, `status`, `sent_at` |

Gunakan foreign key, indeks, constraint unik, dan soft-delete hanya jika sesuai kebutuhan audit. Tambahkan `tenant_id` pada seluruh tabel tenant-scoped dan gunakan indeks gabungan seperti `(tenant_id, status)` serta `(tenant_id, vehicle_id, start_at, end_at)` sesuai pola query.

---

## 10. Rancangan API Awal

Contoh endpoint REST; prefix dan konvensi dapat disesuaikan.

### 10.1 Endpoint publik

- `GET /api/public/stores/{store_code}` — profil publik tenant.
- `GET /api/public/stores/{store_code}/vehicles` — katalog dan filter ketersediaan.
- `GET /api/public/stores/{store_code}/vehicles/{vehicle_id}` — detail unit.
- `POST /api/public/stores/{store_code}/booking-holds` — membuat hold sementara.
- `POST /api/public/stores/{store_code}/bookings` — membuat booking.
- `POST /api/public/stores/{store_code}/bookings/{booking_code}/documents` — unggah dokumen dengan validasi akses.
- `GET /api/public/stores/{store_code}/booking-status` — status setelah verifikasi kode/token.
- `POST /api/webhooks/payments/{provider}` — callback payment gateway.

Walaupun frontend memakai `?store=RENTALJAYA`, backend boleh menggunakan route API dengan `store_code` di path agar resolusi tenant jelas. Pilih satu konvensi konsisten. Jika query parameter juga digunakan pada API, tetap validasi dan normalisasi di server.

### 10.2 Endpoint merchant

- `GET /api/merchant/dashboard`
- `GET /api/merchant/calendar?from=...&to=...`
- `GET /api/merchant/vehicles`
- `POST /api/merchant/vehicles`
- `PATCH /api/merchant/vehicles/{id}`
- `GET /api/merchant/bookings`
- `POST /api/merchant/bookings`
- `PATCH /api/merchant/bookings/{id}/status`
- `POST /api/merchant/bookings/{id}/assign-vehicle`
- `POST /api/merchant/bookings/{id}/inspections`
- `GET /api/merchant/finance/summary`
- `GET /api/merchant/expenses`
- `GET /api/merchant/maintenance`

Konteks tenant untuk endpoint merchant ditentukan dari sesi/autentikasi pengguna dan membership, bukan query parameter publik.

### 10.3 Endpoint Super Admin

- `GET /api/super-admin/tenants`
- `POST /api/super-admin/tenants`
- `PATCH /api/super-admin/tenants/{id}`
- `GET /api/super-admin/subscriptions`
- `POST /api/super-admin/plans`
- `PATCH /api/super-admin/plans/{id}`
- `GET /api/super-admin/transactions`
- `POST /api/super-admin/announcements`

Semua endpoint wajib memiliki autentikasi, otorisasi berbasis peran, validasi input, rate limiting yang sesuai, dan pencatatan aktivitas penting.

---

## 11. Persyaratan Nonfungsional

### Keamanan dan privasi
- HTTPS wajib di semua lingkungan publik.
- Hash password menggunakan algoritme yang sesuai; jangan menyimpan password dalam teks biasa.
- Terapkan MFA untuk Super Admin jika memungkinkan.
- Batasi rate request, terutama endpoint login, kode booking, dan upload.
- Validasi file upload dan simpan di private object storage.
- Lindungi dari CSRF/XSS/SQL injection sesuai arsitektur aplikasi.
- Gunakan secret manager atau environment secrets untuk kredensial.
- Jangan mencatat dokumen identitas, token, atau rahasia ke log.
- Terapkan backup dan uji pemulihan data.
- Sediakan kebijakan retensi dan penghapusan data.

### Keandalan
- Operasi booking dan pembayaran harus idempotent pada titik yang relevan.
- Gunakan antrean untuk notifikasi dan pekerjaan latar belakang.
- Pantau error, waktu respons, kapasitas, dan kegagalan job.
- Semua waktu disimpan dengan zona waktu yang konsisten, disarankan UTC di database dan timezone tenant untuk tampilan/perhitungan operasional.

### Kinerja
- Gunakan pagination pada katalog, transaksi, dan daftar booking.
- Indeks database mengikuti pola query aktual.
- Cache hanya data publik yang aman dan sertakan tenant pada cache key.
- Hindari kebocoran data melalui cache lintas tenant.

---

## 12. Roadmap Implementasi

### Fase 1 — MVP

Fokus pada alur operasional inti dan pencegahan bentrok.

1. Autentikasi dan role dasar.
2. Registrasi tenant.
3. Kode toko unik dan portal publik berbasis `?store=KODETOKO`.
4. CRUD armada dan foto kendaraan.
5. Tarif dasar dan aturan buffer time.
6. Kalender/timeline armada.
7. Pencarian ketersediaan.
8. Booking manual dan booking publik.
9. Hold sementara saat checkout serta kedaluwarsa otomatis.
10. Validasi anti-double-booking pada backend.
11. Status booking dan halaman cek status dengan verifikasi aman.
12. Upload dokumen dasar dengan penyimpanan privat dan review manual.
13. Form inspeksi serah terima dasar.
14. Pencatatan pembayaran transfer/QRIS manual, deposit, dan invoice sederhana.
15. Audit log untuk perubahan booking dan transaksi.
16. Dasbor ringkasan merchant dan konfigurasi kontak WhatsApp.

**Kriteria penerimaan MVP:**
- Tenant dengan kode toko valid dapat membuka portal publik yang benar.
- Kode toko tidak valid atau tenant nonaktif menghasilkan halaman error yang jelas.
- Merchant A tidak dapat membaca atau mengubah data Merchant B.
- Dua permintaan booking bersamaan untuk unit dan waktu yang bentrok tidak dapat sama-sama dikonfirmasi.
- Hold yang kedaluwarsa tidak lagi memblokir kalender.
- Booking, invoice, dan pembayaran memiliki riwayat perubahan.
- Dokumen KYC tidak dapat diakses tanpa izin.
- Semua halaman booking publik mempertahankan konteks kode toko.
- Deposit tercatat terpisah dari pendapatan sewa.

### Fase 2 — Otomasi

1. Integrasi payment gateway dan webhook.
2. Notifikasi WhatsApp otomatis.
3. Penjadwalan dan penugasan driver.
4. Denda overtime otomatis dengan persetujuan/peninjauan staf.
5. Ekspor laporan dan invoice PDF yang lebih lengkap.
6. Pengingat perawatan dan dokumen kendaraan.
7. Manajemen paket berlangganan dan batas fitur.

### Fase 3 — Ekspansi

1. GPS tracking melalui provider resmi.
2. Modul unit titip dan bagi hasil investor.
3. Blacklist internal yang lebih lengkap; evaluasi terpisah sebelum fitur lintas-merchant.
4. Split payout jika didukung provider dan kebutuhan bisnis.
5. Domain kustom per merchant sebagai opsi terpisah, bukan kebutuhan dasar.
6. Analitik penggunaan dan laporan lanjutan.

---

## 13. Rekomendasi Urutan Pengerjaan Teknis

1. Finalisasi model tenant, `store_code`, role, dan aturan isolasi data.
2. Implementasikan autentikasi dan middleware tenant.
3. Buat CRUD kendaraan dan pengaturan tarif.
4. Buat layanan availability dan conflict checker terpusat.
5. Implementasikan kalender merchant menggunakan layanan availability yang sama.
6. Implementasikan booking publik dan hold sementara.
7. Implementasikan transisi status booking dan audit log.
8. Tambahkan pembayaran manual, deposit, dan invoice.
9. Tambahkan inspeksi dan upload dokumen aman.
10. Tambahkan portal status booking dan notifikasi dasar.
11. Buat Super Admin untuk tenant dan paket.
12. Tambahkan integrasi gateway dan WhatsApp setelah alur dasar teruji.

Jangan membuat validasi bentrok secara terpisah di kalender dan checkout. Keduanya harus memakai layanan domain yang sama.

---

## 14. Keputusan Produk yang Harus Dikonfirmasi

Sebelum implementasi produksi, tentukan:
- Apakah kode toko dapat diubah merchant atau hanya Super Admin.
- Apakah booking publik langsung terkonfirmasi setelah pembayaran atau perlu review berkas.
- Durasi hold checkout dan aturan pelepasannya.
- Aturan DP, deposit jaminan, pembatalan, refund, dan overtime.
- Apakah harga dihitung per 24 jam, per hari kalender, atau per jam.
- Provider payment gateway dan WhatsApp yang digunakan.
- Zona waktu default dan dukungan lokasi lebih dari satu.
- Masa retensi dokumen KYC serta siapa yang boleh mengaksesnya.

---

## 15. Ringkasan Keputusan Arsitektur

- Satu domain utama: `sewarapi.com`.
- Tidak ada subdomain otomatis per merchant.
- Tidak ada kebutuhan domain kustom pada MVP.
- Identitas portal merchant ditentukan dengan query parameter `store`, contoh `?store=RENTALJAYA`.
- Kode toko unik dipetakan ke `tenant_id` di backend.
- Query parameter hanya untuk menemukan toko publik, bukan untuk otorisasi.
- Semua data, file, cache, job, dan endpoint tenant-scoped wajib menjaga isolasi tenant.
- Pencegahan double-booking dilakukan secara atomik di backend/database.
- Data KYC dan informasi sensitif harus disimpan dan disajikan secara privat.

