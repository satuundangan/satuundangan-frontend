# Animasi template undangan

GSAP digunakan pada 38 template frontend. Profil dipilih berdasarkan karakter visual template. Template dinamis tetap memakai pengaturan arah, kecepatan, dan jeda dari tema. Sunda Sabilulungan mempertahankan animasi khususnya.

## Profil template

| Template | Profil |
| --- | --- |
| `azure-shores` | cinematic |
| `bali-payas-agung` | heritage |
| `batak-ragi-hotang` | heritage |
| `betawi-palang-pintu` | heritage |
| `botanical-watercolor` | floral |
| `bugis-saoraja` | heritage |
| `celestial-sparkle` | cinematic |
| `cyberpunk-neon` | digital |
| `dark-elegant` | luxury |
| `dayak-ngaju-benang-bintik` | heritage |
| `demon-slayer` | cinematic |
| `doodle-sage-love` | playful |
| `dynamic-theme` | minimal |
| `editorial-magazine` | editorial |
| `elysian-parallax` | cinematic |
| `jawa-truntum` | heritage |
| `kimi-no-na-wa` | cinematic |
| `light-modern` | minimal |
| `love-line` | editorial |
| `meowly-married` | playful |
| `minang-suntiang-emas` | heritage |
| `minimalist-terra` | minimal |
| `modern-noir` | luxury |
| `moroccan-marrakech-gold` | heritage |
| `naruto` | digital |
| `old-money-monogram` | luxury |
| `one-piece` | playful |
| `palembang-aesan-gede` | heritage |
| `pixel-quest` | digital |
| `purrfect-match` | playful |
| `refda-tiara-noir` | luxury |
| `retro-nostalgia` | editorial |
| `robby-tsabita-reference` | cinematic |
| `royal-emerald` | luxury |
| `royal-gold` | luxury |
| `sakura-blossom` | floral |
| `strawberry-matcha` | playful |
| `sunda-sabilulungan` | heritage |

## Perbandingan

[Video sebelum dan sesudah](./template-motion-sakura-pixel.mp4) memperlihatkan Sakura Blossom dan Pixel Quest dengan data contoh yang sama. Video berdurasi sekitar 19 detik dan tanpa audio.

## Verifikasi lokal

Jalankan dari direktori frontend dengan dependensi terpasang dan Chromium Playwright tersedia.

```bash
VITE_DISABLE_DEVTOOLS=true npm run dev -- --host 127.0.0.1 --port 5182 --strictPort
```

Di terminal lain

```bash
MOTION_AUDIT_LIVE=1 MOTION_AUDIT_SCREENSHOTS=0 node scripts/audit-template-motion.mjs
MOTION_AUDIT_REDUCED=1 MOTION_AUDIT_SCREENSHOTS=0 node scripts/audit-template-motion.mjs
node scripts/audit-template-integration.mjs
node scripts/benchmark-template-motion.mjs
CI=true npm run build
npx vitest run
```

Gunakan `MOTION_AUDIT_URL` untuk alamat server lain, `MOTION_AUDIT_KEYS` untuk daftar slug dipisahkan koma, dan `MOTION_AUDIT_OUTPUT` untuk direktori hasil audit. Benchmark menerima `MOTION_BENCHMARK_OUTPUT` sebagai lokasi JSON.

Audit mencakup viewport 390 × 844, pembukaan undangan, scroll, animasi, preferensi reduced motion, dan pembaruan pratinjau. Uji integrasi menggunakan respons API simulasi untuk rute publik dan Studio. Pengujian dilakukan di Chromium lokal, tanpa perangkat fisik atau perubahan deployment produksi.

## Hasil

Ringkasan per template tersedia di [verification.json](./verification.json). Audit animasi normal, reduced motion, dan integrasi masing-masing lulus untuk 38 dari 38 template. Build produksi dan 857 tes unit pada branch development juga lulus.

Benchmark delapan template perwakilan menggunakan Chromium headless dengan CPU diperlambat 4× dan aset lokal. P95 interval frame tercatat 17 ms pada sesi pengukuran ini. Hasil perangkat nyata dapat berbeda, terutama saat memuat media dari jaringan.
