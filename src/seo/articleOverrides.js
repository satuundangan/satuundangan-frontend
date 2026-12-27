// Pure ESM blog redirect & CTR metadata override rules (SAT-157, SAT-159).
// Shared by Cloudflare Pages Functions middleware (`functions/_middleware.js`), `src/seo/seoRoutes.js`,
// and client API helpers (`src/api/article.js`). Zero DOM or Vue dependencies.

export const LEGACY_BLOG_REDIRECTS = {
  'urutan-prosesi-pernikahan-adat-jawa':
    '/blog/makna-filosofis-balangan-suruh-kacar-kucur-jawa-solo',
  'urutan-prosesi-pernikahan-adat-jawa-terbaru-2026':
    '/blog/makna-filosofis-balangan-suruh-kacar-kucur-jawa-solo',
  'urutan-prosesi-pernikahan-adat-jawa-2':
    '/blog/makna-filosofis-balangan-suruh-kacar-kucur-jawa-solo',
  'urutan-prosesi-pernikahan-adat-jawa-3':
    '/blog/makna-filosofis-balangan-suruh-kacar-kucur-jawa-solo',
  'urutan-prosesi-pernikahan-adat-jawa-4':
    '/blog/makna-filosofis-balangan-suruh-kacar-kucur-jawa-solo',
  'urutan-prosesi-pernikahan-adat-jawa-5':
    '/blog/makna-filosofis-balangan-suruh-kacar-kucur-jawa-solo',
}

export const ARTICLE_SEO_OVERRIDES = {
  'perbandingan-biaya-nikah-di-kua-vs-luar-kantor-penghulu': {
    title: 'Biaya Nikah di KUA vs Luar KUA 2026: Gratis Rp0 atau Rp600 Ribu? Ini Rinciannya',
    metaTitle: 'Biaya Nikah di KUA vs Luar KUA 2026 (Rp0 vs Rp600.000) & Syarat Lengkap',
    metaDescription:
      'Nikah di KUA hari kerja resmi gratis Rp0, sedangkan panggilan penghulu di luar KUA Rp600.000 (PP No. 59/2018). Cek syarat dokumen, daftar SIMKAH, dan simulasi budget akad.',
    excerpt:
      'Nikah di kantor KUA pada hari kerja resmi Rp0 alias gratis, sedangkan akad di luar KUA dikenakan tarif resmi PNBP Rp600.000. Simak rincian syarat dokumen, alur SIMKAH, dan pos anggaran tambahan yang perlu disiapkan.',
  },
  'contoh-susunan-acara-lamaran-dan-tunangan-keluarga-sederhana': {
    title: 'Susunan Acara Lamaran Sederhana di Rumah (Rundown 2 Jam & Contoh Teks MC)',
    metaTitle: 'Contoh Susunan Acara Lamaran Sederhana di Rumah: Rundown & Teks MC',
    metaDescription:
      'Contoh rundown lamaran dan tunangan keluarga sederhana di rumah durasi 90 hingga 120 menit: urutan juru bicara, seserahan, tukar cincin, doa, dan checklist persiapan.',
    excerpt:
      'Panduan praktis susunan acara lamaran keluarga sederhana di rumah berdurasi 90 hingga 120 menit, mulai dari sambutan wakil keluarga, penyerahan seserahan, tukar cincin, hingga checklist budget lamaran.',
  },
}

const DUPLICATE_SLUG_SUFFIX_RE = /-(?:terbaru-202\d|update-202\d|[2-9]|[1-9]\d)$/i

/** Strip trailing duplicate numbering or year tags (e.g. `-2`, `-3`, `-terbaru-2026`). */
export function stripDuplicateArticleSlugSuffix(slug) {
  const clean = String(slug || '').trim().toLowerCase()
  if (!clean) return null
  if (!DUPLICATE_SLUG_SUFFIX_RE.test(clean)) return null
  const base = clean.replace(DUPLICATE_SLUG_SUFFIX_RE, '').replace(/-+$/, '')
  return base && base !== clean ? base : null
}

/** Resolve explicit legacy blog redirect path, or `null` if none applies. */
export function resolveLegacyBlogRedirect(slug) {
  const clean = String(slug || '').trim().toLowerCase()
  return LEGACY_BLOG_REDIRECTS[clean] || null
}

/** Apply CTR title/description/excerpt overrides for targeted articles (SAT-159). */
export function applyArticleSeoOverrides(article) {
  if (!article || typeof article !== 'object') return article
  const slug = String(article.slug || '').trim().toLowerCase()
  const override = ARTICLE_SEO_OVERRIDES[slug]
  if (!override) return article
  return {
    ...article,
    title: override.title,
    metaTitle: override.metaTitle,
    metaDescription: override.metaDescription,
    excerpt: override.excerpt,
  }
}

export function applyArticleOverridesToResponse(payload) {
  if (!payload) return payload
  if (Array.isArray(payload)) return payload.map(applyArticleSeoOverrides)
  if (Array.isArray(payload.items)) {
    return { ...payload, items: payload.items.map(applyArticleSeoOverrides) }
  }
  if (Array.isArray(payload.data)) {
    return { ...payload, data: payload.data.map(applyArticleSeoOverrides) }
  }
  if (payload.slug) return applyArticleSeoOverrides(payload)
  return payload
}
