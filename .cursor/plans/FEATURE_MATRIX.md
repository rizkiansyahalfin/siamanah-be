# FEATURE MATRIX – Fundraising FE & BE

Dokumen ini memetakan fitur yang ada di **backend** (`fundraising-be`) dan **frontend** (`fundraising-fe`), lalu menandai mana yang:

- Sudah diimplementasi di **keduanya**
- Hanya ada di **backend**
- Hanya ada / belum lengkap di **frontend**

Sumber:

- Backend routes: `src/app.ts`, `src/modules/**.route(s).ts`
- Frontend API calls: `src/features/**`, `src/services/**`, `src/lib/axios.ts`, `src/lib/api.ts`

---

## 1. Matriks Fitur FE–BE

| Domain         | Endpoint Backend (utama)                                                                                                          | Pemakaian di Frontend (file utama)                                                                                         | Status                              |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| Health        | `GET /api/v1/health` (`health.routes.ts`)                                                                                          | `features/health/api.ts` → `getHealth()`                                                                                   | Implemented di FE & BE              |
| Auth (v1)     | `/api/v1/auth/login`, `/register`, `/verify-otp`, `/resend-otp`, `/forgot-password`, `/reset-password`, `/refresh-token`, `/me`, `/logout`, `/google-login` (`auth.routes.ts`) | `features/auth/api.ts` + hooks/pages (login, register, OTP, forgot/reset, refresh, me, logout)                            | Implemented di FE & BE (Google: gap URL) |
| Campaigns     | `GET /api/v1/campaigns`, `GET /:id`, `GET /stats`, `POST /`, `PUT /:id`, `DELETE /:id`, `PATCH /:id/archive`, SEO/schema routes    | `services/campaign.public.ts` + `CampaignListPage`, `CampaignDetailPage` (hanya list & detail public)                     | List & detail implemented; advanced only BE |
| Donations     | `GET /api/v1/donations`, `GET /my-donations`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id` (`donation.route.ts`)               | `services/donation.service.ts` → `createDonation()` (with mock fallback); tidak pakai list/my-donations di FE             | Create dipakai FE; list/my-donations only BE |
| Payment       | `POST /api/v1/payment`, `POST /api/v1/payment/webhook`, `GET /api/v1/payment/status/:orderId` (`payment.route.ts`)                | Tidak ada pemanggilan `/api/v1/payment/*` di FE                                                                            | Hanya di BE                          |
| PaymentMethods| (Belum terlihat route `/api/v1/donations/payment-methods` di `donation.route.ts`)                                                 | `services/donation.service.ts` → `getPaymentMethods()` memanggil `GET /api/v1/donations/payment-methods`                  | Endpoint di FE belum ada di BE (gap) |
| Categories    | `GET /api/v1/categories`, `GET /stats`, `POST /`, `PUT /:id`, `DELETE /:id` (`category.route.ts`)                                 | `CampaignListPage` memakai array kategori hardcoded (bukan dari API)                                                      | Hanya di BE                         |
| Profile       | `GET /api/v1/profile`, `PUT /api/v1/profile` + upload avatar (`profile.routes.ts`)                                                | `features/dashboard/pages/ProfilePage.tsx` hanya state lokal/dummy, tanpa call API                                        | Hanya di BE                         |
| Admin         | `/api/v1/admin/fundraisers` (GET), `/fundraiser` (POST), `/campaign/:id/approve`, `/campaign/:id/reject` (`admin.route.ts`)       | `features/admin/pages/AdminReviewPage.tsx` adalah UI statis tanpa API                                                     | Hanya di BE                         |
| Users         | `GET /api/v1/users/` → daftar fundraisers (`user.routes.ts`)                                                                      | Tidak ada konsumsi `/api/v1/users` di FE                                                                                   | Hanya di BE                         |
| SEO/Schema    | `GET /api/v1/health/seo/organization`, `GET /api/v1/campaigns/seo/organization`, `/campaigns/:id/schema`, `/campaigns/:id/quality-score` | FE generate JSON-LD sendiri di `utils/schemaHelper.ts` dan `CampaignDetailPage`                                           | Hanya di BE (FE pakai versi sendiri) |
| Subscription  | Model Prisma: `subscription.prisma`, `subscriptionPlan.prisma` (belum ada route publik)                                           | `features/subscription/pages/SubscriptionPage.tsx` adalah UI statis tanpa API                                             | Praktis hanya di FE (UI)           |
| Dashboard     | Beberapa endpoint stats sudah ada (mis. `/campaigns/stats`, `/categories/stats`)                                                  | Dashboard/admin (`features/dashboard`, `features/admin`) memakai angka statis/dummy                                       | BE sebagian ada; FE belum pakai    |
| Auth legacy   | (Tidak ada route `/api/auth/*` di BE saat ini)                                                                                    | `modules/auth/api/auth.api.ts` memanggil `/api/auth/login`, `/register`, `/me`, `/logout`, `/refresh`                    | Hanya di FE (legacy, tidak cocok BE) |

---

## 2. Fitur BE yang Belum Dipakai FE + Rencana Integrasi

Bagian ini menjawab: **“fitur apa saja yang belum diimplementasi di FE tapi diimplementasi di backend”** dan bagaimana rencana integrasinya.

### 2.1 Category

- **Backend**  
  - `GET /api/v1/categories` → list kategori.  
  - `GET /api/v1/categories/stats` → statistik kategori.  
- **Frontend saat ini**  
  - `CampaignListPage` menggunakan array kategori hardcoded.
- **Rencana integrasi FE**  
  - Buat client API: `getCategories()` dan opsional `getCategoryStats()` (mis. di `src/services/category.service.ts`).  
  - Ubah `CampaignListPage` agar:
    - Mengambil daftar kategori dari API (React Query atau custom hook).  
    - Menggunakan hasil API untuk dropdown filter kategori, bukan array statis.  
  - (Opsional) Tambahkan halaman/section admin untuk CRUD kategori, memakai `POST/PUT/DELETE` di `/api/v1/categories`.

### 2.2 Profile

- **Backend**  
  - `GET /api/v1/profile` → ambil profil user login.  
  - `PUT /api/v1/profile` + `upload.single("avatar")` → update profil & avatar.  
- **Frontend saat ini**  
  - `ProfilePage` menampilkan data dummy, input hanya mengubah state lokal.
- **Rencana integrasi FE**  
  - Tambah API client `getProfile()` dan `updateProfile(formData: FormData)` (dengan `multipart/form-data`) yang memanggil endpoint profile.  
  - Ubah `ProfilePage`:
    - Saat mount, fetch profil user dan isi state dari respons BE.  
    - `Simpan Profil` memanggil `updateProfile` dan menampilkan notifikasi sukses/error.  
    - Tombol ganti avatar membuka file picker lalu mengirim `FormData` ke BE.

### 2.3 Admin (fundraiser & campaign approval)

- **Backend**  
  - `GET /api/v1/admin/fundraisers`  
  - `POST /api/v1/admin/fundraiser`  
  - `PATCH /api/v1/admin/campaign/:id/approve`  
  - `PATCH /api/v1/admin/campaign/:id/reject`
- **Frontend saat ini**  
  - `AdminReviewPage` hanya menampilkan angka-angka statis.
- **Rencana integrasi FE**  
  - Tambah client API admin (mis. `src/services/admin.service.ts`):
    - `getFundraisers()`, `createFundraiser()`, `approveCampaign(id)`, `rejectCampaign(id)`.  
  - Ubah `AdminReviewPage` untuk:
    - Menarik data real (jumlah campaign menunggu review, total fundraisers, dsb.) dari API (bisa lewat endpoint stats admin atau komposisi data dari beberapa API).  
    - Menyediakan aksi approve/reject yang memanggil endpoint terkait.

### 2.4 Campaign Advanced (stats, archive, quality, schema)

- **Backend**  
  - `GET /api/v1/campaigns/stats`  
  - `PATCH /api/v1/campaigns/:id/archive`  
  - `GET /api/v1/campaigns/:id/schema`  
  - `GET /api/v1/campaigns/:id/quality-score`
- **Frontend saat ini**  
  - Hanya pakai list & detail kampanye, status archived/complete dibaca dari field data (bukan lewat endpoint archive).
- **Rencana integrasi FE**  
  - Tambah API:
    - `getCampaignStats()` untuk dashboard.  
    - `archiveCampaign(id)` untuk aksi admin/fundraiser.  
    - (Opsional) `getCampaignSchema(id)` dan `getCampaignQualityScore(id)` jika ingin menampilkan score kualitas atau preview schema.
  - Integrasikan di:
    - Halaman dashboard/admin (menampilkan metrik `stats`).  
    - Halaman detail kampanye/fundraiser untuk tombol “arsipkan campaign”.

### 2.5 Donations – listing & my-donations

- **Backend**  
  - `GET /api/v1/donations`  
  - `GET /api/v1/donations/my-donations`  
  - CRUD lainnya.
- **Frontend saat ini**  
  - Hanya `createDonation()` yang digunakan; tidak ada halaman riwayat donasi.
- **Rencana integrasi FE**  
  - Buat halaman riwayat donasi (mis. `MyDonationsPage`) yang:
    - Memanggil `GET /api/v1/donations/my-donations` untuk menampilkan list donasi user.  
  - (Opsional) Halaman admin untuk melihat semua donasi menggunakan `GET /api/v1/donations`.

### 2.6 Payment (gateway)

- **Backend**  
  - `POST /api/v1/payment` → inisiasi pembayaran.  
  - `POST /api/v1/payment/webhook` → callback dari gateway.  
  - `GET /api/v1/payment/status/:orderId` → cek status pembayaran.
- **Frontend saat ini**  
  - Flow pembayaran masih “mocked” di `services/donation.service.ts` dan fitur donasi.
- **Rencana integrasi FE**  
  - Saat `createDonation()` berhasil, gunakan informasi yang dikembalikan BE untuk:
    - Mengarahkan user ke halaman/URL pembayaran (mis. Midtrans snap URL).  
  - Tambah API `getPaymentStatus(orderId)` dan gunakan di:
    - Halaman konfirmasi/monitoring pembayaran untuk polling status hingga `settlement/failed`.

### 2.7 SEO Organization Schema BE

- **Backend**  
  - `GET /api/v1/health/seo/organization`  
  - `GET /api/v1/campaigns/seo/organization`
- **Frontend saat ini**  
  - Menggunakan helper lokal untuk generate JSON-LD.
- **Rencana integrasi FE (opsional)**  
  - Tambah API `getOrganizationSchema()` dan gunakan data BE untuk menanam JSON-LD di halaman landing/home.  
  - Keuntungan: konsistensi schema di semua channel (FE dan mungkin halaman lain).

---

## 3. Fitur FE yang Belum Punya Dukungan Penuh di BE + Desain Endpoint

Bagian ini menjawab: **“fitur apa saja yang belum diimplementasi di backend tapi diimplementasi di frontend / UI masih dummy”** dan desain endpoint yang disarankan.

### 3.1 Subscription (SubscriptionPage)

- **Frontend saat ini**  
  - `SubscriptionPage` menampilkan paket **Basic / Pro / Premium** dengan harga & fitur, semuanya statis tanpa API.
- **Backend saat ini**  
  - Sudah ada model Prisma `subscription` dan `subscriptionPlan`, tapi belum terlihat route publik.
- **Desain endpoint BE yang disarankan**  
  - `GET /api/v1/subscription-plans`  
    - Mengembalikan list paket (nama, harga, fitur, limit, dsb.) dari tabel `subscriptionPlan`.  
  - `POST /api/v1/subscriptions`  
    - Body: `{ planId: string }` (opsional data pembayaran).  
    - Meng-create subscription user ke plan terkait.  
  - `GET /api/v1/subscriptions/me`  
    - Mengembalikan subscription aktif user (plan, masa berlaku, status).  
- **Integrasi FE**  
  - Ubah `SubscriptionPage` untuk:
    - Menarik list plan dari `GET /subscription-plans` (bukan hardcoded).  
    - Tombol `Pilih <Plan>` memanggil `POST /subscriptions` dan mengarahkan user ke flow pembayaran/subscription detail.

### 3.2 Dashboard / Admin Metrics (angka statis)

- **Frontend saat ini**  
  - `AdminReviewPage` dan beberapa komponen dashboard menggunakan angka dummy (total campaign, menunggu review, pengguna, dana tersalur, donatur aktif, dsb.).
- **Backend saat ini**  
  - Sudah ada beberapa endpoint agregasi seperti `/api/v1/campaigns/stats`, `/api/v1/categories/stats`, tapi belum ada satu endpoint terpadu untuk semua metrik admin.
- **Desain endpoint BE yang disarankan**  
  - `GET /api/v1/admin/stats` (protected, role ADMIN/SUPERADMIN)  
    - Contoh bentuk respons:
      ```json
      {
        "totalCampaigns": 248,
        "pendingReviewCampaigns": 15,
        "activeCampaigns": 89,
        "totalUsers": 12500,
        "distributedAmount": 8200000000,
        "activeDonors": 4200
      }
      ```
    - Diimplementasi dengan menggabungkan query dari tabel campaign, donation, user, dsb.  
  - (Opsional) `GET /api/v1/dashboard/fundraiser-stats` untuk metrik khusus fundraiser.
- **Integrasi FE**  
  - `AdminReviewPage` dan halaman dashboard lain memanggil endpoint stats ini via React Query dan menampilkan angka real.

### 3.3 Auth Legacy API (`/api/auth/*`)

- **Frontend saat ini**  
  - File `modules/auth/api/auth.api.ts` memakai endpoint legacy `/api/auth/login`, `/register`, `/me`, `/logout`, `/refresh`.
- **Backend saat ini**  
  - Menggunakan namespace baru `/api/v1/auth/*`, tidak ada `/api/auth/*`.
- **Desain/perubahan yang disarankan**  
  - Pilihan A (disarankan):  
    - Hapus atau deprecated seluruh penggunaan `modules/auth/api/auth.api.ts` jika FE sudah sepenuhnya migrasi ke `features/auth/api.ts`.  
  - Pilihan B (jika masih ingin kompatibilitas):  
    - Tambah route aliased di BE agar `/api/auth/*` mengarah ke handler yang sama dengan `/api/v1/auth/*`.  
    - Namun ini menambah kompleksitas dan sebaiknya hanya dilakukan jika memang masih ada klien lain bergantung pada path lama.

### 3.4 Payment Methods Endpoint

- **Frontend saat ini**  
  - `services/donation.service.ts` memanggil `GET /api/v1/donations/payment-methods`.  
  - Jika gagal, FE fallback ke mock `MOCK_PAYMENT_METHODS`.
- **Backend saat ini**  
  - `donation.route.ts` belum memiliki route `/payment-methods`.  
- **Desain endpoint BE yang disarankan**  
  - `GET /api/v1/donations/payment-methods`  
    - Mengembalikan list metode pembayaran yang valid, dengan struktur mirip mock di FE:
      ```json
      [
        { "id": "pm-qris", "name": "QRIS", "type": "QR", "provider": "Midtrans" },
        { "id": "pm-va-bca", "name": "BCA Virtual Account", "type": "VA", "provider": "Midtrans" }
      ]
      ```
    - Data bisa di-hardcode di BE atau diambil dari konfigurasi/payment gateway.  
- **Integrasi FE**  
  - Setelah endpoint tersedia, hapus fallback mock secara bertahap atau hanya gunakan mock di mode pengembangan.

### 3.5 SEO JSON-LD (opsional konsolidasi BE)

- **Frontend saat ini**  
  - `utils/schemaHelper.ts` dan `CampaignDetailPage` membuat JSON-LD (`BreadcrumbList`, `Campaign` schema) langsung di FE.
- **Backend saat ini**  
  - Sudah ada endpoint schema (`/campaigns/seo/organization`, `/campaigns/:id/schema`, `/campaigns/:id/quality-score`).
- **Desain konsolidasi (opsional)**  
  - Tetapkan satu sumber kebenaran:  
    - Jika BE menjadi source of truth, FE cukup memanggil endpoint schema dan me-render JSON-LD apa adanya.  
    - Jika FE tetap generate sendiri, endpoint schema BE dapat dipakai untuk tools lain (mis. pre-rendering, sitemap generator).

---

Dokumen ini melengkapi:

- **To-do 1**: Matriks fitur FE–BE dengan status implementasi.  
- **To-do 2**: Rencana integrasi untuk fitur yang sudah ada di backend tapi belum dipakai di frontend.  
- **To-do 3**: Identifikasi dan desain endpoint backend untuk fitur UI di frontend yang masih dummy atau belum punya dukungan penuh di backend.

