# 📖 Kitab Wirid Serat Saptawikrama — Paket Aplikasi Android + PWA
**LESBUMI PBNU** · Dibuat 16 Desember 2026

Paket ini berisi **dua cara instalasi** aplikasi di HP Android, keduanya dibuat dari
file HTML yang Anda unggah:

| # | Berkas | Cara pakai | Butuh internet? |
|---|--------|------------|-----------------|
| 1 | `WiridSaptawikrama-v1.0.apk` | Kirim ke HP → ketuk → terinstal seperti aplikasi biasa | Tidak (APK membungkus semua aset; internet hanya untuk Al-Kahfi & sampul saat pertama kali) |
| 2 | `PWA-Saptawikrama.zip` | Unggah isi folder ke hosting HTTPS (GitHub Pages/Netlify), buka di Chrome → **Instal** | Sekali saja (setelah itu offline) |
| 3 | `Android-Proyek-WiridSaptawikrama.zip` | Sumber lengkap proyek Android Studio, bila ingin rebuild/ubah sendiri | — |

---

## 1️⃣ Instal lewat APK (paling mudah, tanpa hosting)

1. Salin berkas **`WiridSaptawikrama-v1.0.apk`** ke HP Android (WhatsApp/Telegram ke diri sendiri, Google Drive, atau kabel USB).
2. Di HP, ketuk berkas APK tersebut. Jika muncul peringatan *“Sumber tidak dikenal”*, izinkan:
   **Setelan → Izinkan instal aplikasi dari sumber ini**.
3. Ketuk **Instal**. Selesai — ikon *Wirid Saptawikrama* (kitab emas di latar hijau) muncul di layar utama.
4. Buka aplikasi: seluruh isi kitab, tasbih digital, mode gelap, dan pengaturan ukuran huruf berjalan **di dalam aplikasi**, layar penuh, tanpa bilah alamat browser.

> APK ini bertanda tangan digital (keystore `release-keystore.jks`, masa berlaku ±27 tahun) sehingga bisa dipasang langsung di semua HP Android 7.0+ (minSdk 24).
> Service Worker ikut aktif di dalam aplikasi, jadi setelah pemakaian pertama dengan internet, konten tetap bisa dibuka **offline**.

## 2️⃣ Instal lewat PWA (installable web app via Chrome)

PWA = aplikasi web yang “dipasang” di layar utama lewat browser, lengkap dengan ikon,
splash screen, dan mode offline. Folder **`PWA-Saptawikrama.zip`** sudah berisi semua
syarat PWA: `manifest.webmanifest`, `sw.js` (service worker), ikon 192/512/maskable,
tombol **“Instal Aplikasi di HP (PWA)”** di halaman sampul, dan panduan instal otomatis.

### Langkah hosting (wajib HTTPS agar bisa diinstal)
Pilih salah satu yang gratis:

- **GitHub Pages**: buat repo baru → unggah *isi* folder PWA (index.html, manifest.webmanifest, sw.js, pwa.js, icons/) → *Settings → Pages → Branch: main → Save*. Alamat: `https://USERNAME.github.io/REPO/`
- **Netlify Drop** (tanpa Git): buka `app.netlify.com/drop` → seret folder PWA → dapat alamat `https://nama-acak.netlify.app`
- **Vercel / Cloudflare Pages**: sama-sama bisa, pilih root folder PWA.

### Langkah instal di HP Android
1. Buka alamat HTTPS tadi di **Chrome**.
2. Salah satu dari ini akan muncul:
   - Banner/ikon instal otomatis dari Chrome, **atau**
   - Tombol emas-hijau **“Instal Aplikasi di HP (PWA)”** di halaman sampul aplikasi.
3. Ketuk → **Instal** → ikon aplikasi muncul di layar utama & laci aplikasi.
4. Bila prompt tidak muncul: menu **⋮ Chrome → “Instal aplikasi” / “Tambahkan ke layar utama”**.
   Tombol instal di aplikasi juga membuka panduan bergambar langkah ini.
5. **iPhone/iPad (Safari)**: tombol instal membuka panduan: *Bagikan → Tambahkan ke Layar Utama*.

### Uji offline
Setelah terinstal, matikan data/Wi-Fi lalu buka aplikasi dari ikon → kitab tetap terbaca
(service worker menyimpan halaman, ikon, font, dan Tailwind CDN di cache).
Teks Surat Al-Kahfi diambil dari API `api.alquran.cloud` dan ikut di-cache setelah pertama dimuat.

## 3️⃣ Rebuild / ubah sendiri di Android Studio

1. Ekstrak `Android-Proyek-WiridSaptawikrama.zip`.
2. Buka folder tersebut dengan **Android Studio** (Hedgehog atau lebih baru) → tunggu Gradle sync.
3. Build APK: menu **Build → Build Bundle(s)/APK(s) → Build APK(s)**, atau terminal:
   ```
   ./gradlew assembleRelease
   ```
   Hasil: `app/build/outputs/apk/release/app-release.apk`
4. **Ganti konten aplikasi**: timpa berkas di `app/src/main/assets/www/` dengan versi PWA terbaru
   (folder yang sama dengan isi `PWA-Saptawikrama.zip`), lalu build ulang.
5. **Ganti nama/ikon**: `app/src/main/res/values/strings.xml` dan folder `res/mipmap-*`.
6. **Keystore sendiri (untuk Play Store)**: buat keystore baru, lalu sunting `keystore.properties`.
   Keystore bawaan paket ini cukup untuk sideload/pembagian internal.

### Struktur proyek
```
android/
├─ build.gradle, settings.gradle, gradle.properties, keystore.properties
├─ release-keystore.jks                 ← penanda tangan APK
└─ app/
   ├─ build.gradle                      ← AGP 8.5.2, minSdk 24, targetSdk 34
   └─ src/main/
      ├─ AndroidManifest.xml            ← izin INTERNET, VIBRATE (tasbih), dsb.
      ├─ java/.../MainActivity.java     ← WebView + WebViewAssetLoader (origin HTTPS aman)
      ├─ res/                           ← ikon adaptive, tema hijau NU
      └─ assets/www/                    ← SELURUH PWA dibundel di sini (offline-ready)
```

## 🔧 Catatan teknis
- **WebViewAssetLoader** menyajikan aset lokal pada origin `https://appassets.androidplatform.net`
  sehingga service worker, localStorage, dan getaran (tasbih) berfungsi penuh di dalam APK —
  sesuatu yang tidak mungkin bila aset dimuat lewat `file://`.
- Tombol “Instal PWA” otomatis **disembunyikan** saat aplikasi berjalan di dalam APK
  (dideteksi lewat jembatan JavaScript `window.AndroidNative`) atau saat PWA sudah terinstal
  (`display-mode: standalone`) — tidak membingungkan pengguna.
- Tautan eksternal di dalam aplikasi dibuka di browser bawaan, bukan di dalam WebView.
- Versi cache service worker: `saptawikrama-v1` (naikkan angka di `sw.js` setiap rilis konten baru).

Selamat berkhidmah! 🌙
