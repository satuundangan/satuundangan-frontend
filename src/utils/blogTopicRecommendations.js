// Contextual blog -> theme / demo / wedding planner recommendation mapping (SAT-121, SAT-159).
// Pure ESM so both Vue components and Cloudflare Pages Functions middleware can import it safely.

const TOPIC_RULES = [
  {
    re: /\b(jawa|solo|jogja|yogyakarta|suruh|kacar|kucur|siraman|midodareni|panggih|truntum|weton)\b/i,
    theme: {
      slug: 'undangan-digital-adat-jawa',
      label: 'Undangan Adat Jawa',
      description: 'Motif batik Truntum, iringan gamelan klasik, dan redaksi Serat Ulem formal.',
    },
    templates: [
      { slug: 'jawa-truntum', name: 'Jawa Truntum', tag: 'Adat Jawa' },
      { slug: 'royal-gold', name: 'Royal Gold', tag: 'Klasik Emas' },
      { slug: 'dark-elegant', name: 'Dark Elegant', tag: 'Elegan Gelap' },
    ],
    showWetonCallout: true,
  },
  {
    re: /\b(sunda|sawer|panganten|harupat|huap|siger|parahyangan|ngeuyeuk)\b/i,
    theme: {
      slug: 'undangan-digital-adat-sunda',
      label: 'Undangan Adat Sunda',
      description: 'Ornamen Sunda Parahyangan hijau sage dengan musik kacapi suling hangat.',
    },
    templates: [
      { slug: 'sunda-sabilulungan', name: 'Sunda Sabilulungan', tag: 'Adat Sunda' },
      { slug: 'botanical-watercolor', name: 'Botanical Watercolor', tag: 'Floral Lembut' },
      { slug: 'light-modern', name: 'Light Modern', tag: 'Minimalis Terang' },
    ],
    showWetonCallout: true,
  },
  {
    re: /\b(minang|minangkabau|padang|suntiang|marapulai|baralek|alek gadang)\b/i,
    theme: {
      slug: 'undangan-digital-adat-minang',
      label: 'Undangan Adat Minang',
      description: 'Nuansa marun dan emas khas Suntiang serta silsilah kaum dan gelar datuak.',
    },
    templates: [
      { slug: 'minang-suntiang-emas', name: 'Minang Suntiang Emas', tag: 'Adat Minang' },
      { slug: 'royal-gold', name: 'Royal Gold', tag: 'Klasik Emas' },
      { slug: 'dark-elegant', name: 'Dark Elegant', tag: 'Elegan Gelap' },
    ],
  },
  {
    re: /\b(bali|pawiwahan|mepamit|madengen|dengen|payas agung|hindu)\b/i,
    theme: {
      slug: 'undangan-digital-adat-bali',
      label: 'Undangan Adat Bali',
      description: 'Ukiran Prada emas, rindik bambu Bali, dan dukungan zona waktu WITA.',
    },
    templates: [
      { slug: 'bali-payas-agung', name: 'Bali Payas Agung', tag: 'Adat Bali' },
      { slug: 'royal-gold', name: 'Royal Gold', tag: 'Klasik Emas' },
      { slug: 'botanical-watercolor', name: 'Botanical Watercolor', tag: 'Floral Lembut' },
    ],
    showWetonCallout: true,
  },
  {
    re: /\b(batak|toba|marhusip|martumpol|unjuk|ulos|ragi hotang)\b/i,
    theme: {
      slug: 'undangan-digital-adat-batak',
      label: 'Undangan Adat Batak',
      description: 'Sentuhan motif ulos Ragi Hotang untuk pemberkatan dan pesta adat unjuk.',
    },
    templates: [
      { slug: 'batak-ragi-hotang', name: 'Batak Ragi Hotang', tag: 'Adat Batak' },
      { slug: 'royal-gold', name: 'Royal Gold', tag: 'Klasik Emas' },
      { slug: 'dark-elegant', name: 'Dark Elegant', tag: 'Elegan Gelap' },
    ],
  },
  {
    re: /\b(betawi|palang pintu|pantun|jakarta tradisional)\b/i,
    theme: {
      slug: 'undangan-digital-adat-betawi',
      label: 'Undangan Adat Betawi',
      description: 'Ornamen tradisi Betawi yang semarak untuk prosesi palang pintu dan resepsi.',
    },
    templates: [
      { slug: 'betawi-palang-pintu', name: 'Betawi Palang Pintu', tag: 'Adat Betawi' },
      { slug: 'royal-gold', name: 'Royal Gold', tag: 'Klasik Emas' },
      { slug: 'light-modern', name: 'Light Modern', tag: 'Minimalis Terang' },
    ],
  },
  {
    re: /\b(palembang|aesan gede|cacap|arak-arakan|songket)\b/i,
    theme: {
      slug: 'undangan-digital-adat-palembang',
      label: 'Undangan Adat Palembang',
      description: 'Keanggunan motif songket emas Palembang dengan tampilan rapi di ponsel.',
    },
    templates: [
      { slug: 'palembang-aesan-gede', name: 'Palembang Aesan Gede', tag: 'Adat Palembang' },
      { slug: 'royal-gold', name: 'Royal Gold', tag: 'Klasik Emas' },
      { slug: 'royal-emerald', name: 'Royal Emerald', tag: 'Hijau Zamrud' },
    ],
  },
  {
    re: /\b(bugis|makassar|uang panai|mappacci|saoraja)\b/i,
    theme: {
      slug: 'undangan-digital-adat-bugis',
      label: 'Undangan Adat Bugis',
      description: 'Desain kerajaan Bugis Makassar untuk rangkaian Mappacci hingga resepsi.',
    },
    templates: [
      { slug: 'bugis-saoraja', name: 'Bugis Saoraja', tag: 'Adat Bugis' },
      { slug: 'royal-gold', name: 'Royal Gold', tag: 'Klasik Emas' },
      { slug: 'royal-emerald', name: 'Royal Emerald', tag: 'Hijau Zamrud' },
    ],
  },
  {
    re: /\b(islami|akad nikah|ijab kabul|saksi nikah|walimatul|syari|muslim|ar-rum)\b/i,
    theme: {
      slug: 'undangan-digital-islami',
      label: 'Undangan Islami & Walimatul Ursy',
      description: 'Kaligrafi halus, kutipan QS. Ar-Rum: 21, dan opsi info sesi tamu ikhwan-akhwat.',
    },
    templates: [
      { slug: 'islami-emas', name: 'Islami Emas', tag: 'Islami' },
      { slug: 'moroccan-marrakech-gold', name: 'Moroccan Marrakech Gold', tag: 'Arsitektur Maroko' },
      { slug: 'royal-gold', name: 'Royal Gold', tag: 'Klasik Emas' },
    ],
    showWetonCallout: false,
  },
  {
    re: /\b(rustic|outdoor|garden|pelaminan|dekorasi|intimate wedding|sore hari)\b/i,
    theme: {
      slug: 'undangan-digital-rustic-floral',
      label: 'Undangan Rustic Floral & Garden',
      description: 'Palet bunga cat air, terracotta hangat, dan tata letak lega untuk pesta kebun.',
    },
    templates: [
      { slug: 'botanical-watercolor', name: 'Botanical Watercolor', tag: 'Floral Cat Air' },
      { slug: 'minimalist-terra', name: 'Minimalist Terra', tag: 'Rustic Terracotta' },
      { slug: 'doodle-sage-love', name: 'Doodle Sage Love', tag: 'Ilustrasi Sage' },
    ],
  },
  {
    re: /\b(anime|jepang|sakura|wibu|cosplay)\b/i,
    theme: {
      slug: 'undangan-digital-jepang-sakura',
      label: 'Undangan Jepang & Sakura',
      description: 'Ilustrasi bunga sakura, lentera wisteria, dan langit senja yang orisinal.',
    },
    templates: [
      { slug: 'sakura-blossom', name: 'Sakura Blossom', tag: 'Floral Jepang' },
      { slug: 'demon-slayer', name: 'Lentera Wisteria', tag: 'Ilustrasi Malam' },
      { slug: 'kimi-no-na-wa', name: 'Komet Senja', tag: 'Langit Senja' },
    ],
  },
  {
    re: /\b(game|pixel|retro|gamer|arcade)\b/i,
    theme: {
      slug: 'undangan-digital-game-pixel-retro',
      label: 'Undangan Game & Pixel Retro',
      description: 'Konsep 8-bit, neon futuristik, dan nuansa nostalgia bagi pasangan gamer.',
    },
    templates: [
      { slug: 'pixel-quest', name: 'Pixel Quest', tag: 'Retro 8-Bit' },
      { slug: 'cyberpunk-neon', name: 'Cyberpunk Neon', tag: 'Neon Modern' },
      { slug: 'retro-nostalgia', name: 'Retro Nostalgia', tag: 'Vintage' },
    ],
  },
]

const DEFAULT_RULE = {
  theme: {
    slug: 'undangan-digital-modern-minimalis',
    label: 'Undangan Modern Minimalis',
    description: 'Desain bersih, mudah dibaca di ponsel, dengan amplop digital dan RSVP WhatsApp.',
  },
  templates: [
    { slug: 'light-modern', name: 'Light Modern', tag: 'Minimalis Terang' },
    { slug: 'editorial-magazine', name: 'Editorial Magazine', tag: 'Editorial' },
    { slug: 'old-money-monogram', name: 'Old Money Monogram', tag: 'Quiet Luxury' },
  ],
  showWetonCallout: false,
}

const PLANNER_INTENT_RE =
  /\b(kua|biaya|budget|anggaran|menabung|pengeluaran|lamaran|tunangan|susunan acara|rundown|gladi resik|panitia|emergency kit|wedding organizer|wo\b)\b/i

export function resolveBlogRecommendations(article = {}) {
  const safeArticle = article || {}
  const haystack = `${safeArticle.slug || ''} ${safeArticle.title || ''} ${safeArticle.category || ''} ${safeArticle.focusKeyword || ''}`
  const matched = TOPIC_RULES.find((rule) => rule.re.test(haystack)) || DEFAULT_RULE
  const slugLower = String(safeArticle.slug || '').toLowerCase()

  const isKua = /\bkua\b|penghulu/.test(haystack.toLowerCase())
  const isLamaran = /\blamaran\b|\btunangan\b/.test(haystack.toLowerCase())
  const showProminentTopBanner = PLANNER_INTENT_RE.test(haystack)

  let plannerCallout
  if (isKua) {
    plannerCallout = {
      showProminentTopBanner: true,
      heading: 'Hitung Simulasi Biaya Akad KUA vs Luar KUA & Resepsi',
      description:
        'Masukkan estimasi tarif penghulu, mahar, katering, dan undangan ke Kalkulator Budget Pernikahan gratis agar total biaya langsung terlihat.',
      buttonLabel: 'Buka Kalkulator Budget KUA',
    }
  } else if (isLamaran) {
    plannerCallout = {
      showProminentTopBanner: true,
      heading: 'Susun Rundown & Checklist Budget Lamaran Gratis',
      description:
        'Catat jadwal acara, daftar seserahan, dan estimasi konsumsi keluarga di Wedding Planner tanpa perlu membuat akun terlebih dahulu.',
      buttonLabel: 'Atur Rencana Lamaran',
    }
  } else {
    plannerCallout = {
      showProminentTopBanner,
      heading: showProminentTopBanner
        ? 'Kelola Budget, Checklist & Rundown di Satu Tempat'
        : 'Rencanakan Pernikahan Lebih Rapi dengan Wedding Planner Gratis',
      description:
        'Gunakan kalkulator anggaran dan checklist persiapan H-180 langsung di browser. Data awal tersimpan otomatis di perangkat Anda.',
      buttonLabel: 'Buka Wedding Planner Gratis',
    }
  }

  return {
    articleSlug: slugLower || 'blog-article',
    theme: matched.theme,
    templates: matched.templates,
    plannerCallout,
    showWetonCallout: Boolean(matched.showWetonCallout),
  }
}

export function buildBlogUtmQuery(articleSlug, content, medium = 'article_cta') {
  return {
    utm_source: 'blog',
    utm_medium: medium,
    utm_campaign: String(articleSlug || 'blog_article').slice(0, 80),
    utm_content: String(content || 'cta').slice(0, 80),
  }
}
