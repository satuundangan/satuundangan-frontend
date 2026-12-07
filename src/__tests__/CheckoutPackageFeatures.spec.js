import { flushPromises, mount, RouterLinkStub } from '@vue/test-utils'
import { reactive } from 'vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import CheckoutPage from '@/views/CheckoutPage.vue'

const mocks = vi.hoisted(() => ({
  getMyInvitationBySlug: vi.fn(),
  getPackages: vi.fn(),
}))

const routeState = reactive({ query: { slug: 'rudi-anisa' }, name: 'checkout' })

vi.mock('vue-router', async (original) => ({
  ...(await original()),
  useRoute: () => routeState,
  useRouter: () => ({ push: vi.fn(), resolve: () => ({ fullPath: '/checkout' }) }),
}))
vi.mock('vue-toastification', () => ({
  useToast: () => ({ success: vi.fn(), error: vi.fn(), warning: vi.fn(), info: vi.fn() }),
}))
vi.mock('@/stores/auth', () => ({
  useAuthStore: () => ({
    user: { id: 1, email: 'a@b.c', emailVerifiedAt: '2026-01-01', provider: 'local' },
    logout: vi.fn(),
  }),
}))
vi.mock('@/api/invitation', () => ({
  getMyInvitationBySlug: mocks.getMyInvitationBySlug,
  updateInvitation: vi.fn(),
}))
vi.mock('@/api/payment', () => ({ createPayment: vi.fn(), getPackages: mocks.getPackages }))
vi.mock('@/api/promo', () => ({ validatePromoCode: vi.fn() }))
vi.mock('@/api/auth', () => ({ resendVerification: vi.fn() }))
vi.mock('@/api/analytics', () => ({
  analytics: { trackAction: vi.fn(), checkoutContext: vi.fn().mockResolvedValue({}) },
}))

const packages = [
  {
    id: 'basic',
    label: 'Basic',
    price: 49000,
    features: { gallery: true, galleryLimit: 8, customMusic: false, watermark: true, subdomain: false },
  },
  {
    id: 'premium',
    label: 'Premium',
    price: 79000,
    features: { gallery: true, galleryLimit: 20, customMusic: true, watermark: false, subdomain: true },
  },
  {
    id: 'eksklusif',
    label: 'Eksklusif',
    price: 99000,
    features: { gallery: true, galleryLimit: 35, customMusic: true, watermark: false, subdomain: true },
  },
]

const mountPage = () =>
  mount(CheckoutPage, {
    global: { stubs: { RouterLink: RouterLinkStub } },
  })

describe('Checkout package feature highlights', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    routeState.query = { slug: 'rudi-anisa' }
    mocks.getPackages.mockResolvedValue(packages)
    mocks.getMyInvitationBySlug.mockResolvedValue({
      id: 1,
      slug: 'rudi-anisa',
      package: 'premium',
      isPublished: false,
      subdomain: null,
      content: { galleryImages: Array(15).fill('x.jpg'), isCustomMusic: true },
    })
  })

  it('shows gallery limit and feature list under every package', async () => {
    const wrapper = mountPage()
    await flushPromises()
    const text = wrapper.text()
    expect(text).toContain('Galeri hingga 8 foto')
    expect(text).toContain('Galeri hingga 20 foto')
    expect(text).toContain('Galeri hingga 35 foto')
    expect(text).toContain('Upload musik MP3 sendiri')
    expect(text).toContain('Tanpa watermark SatuUndangan')
    expect(text).toContain('Subdomain custom')
  })

  it('shows no warning when the draft fits the selected package', async () => {
    const wrapper = mountPage()
    await flushPromises()
    expect(wrapper.text()).not.toContain('Isi undanganmu melebihi paket')
  })

  it('warns about photos and custom music when downgrading to Basic', async () => {
    const wrapper = mountPage()
    await flushPromises()
    const basic = wrapper.findAll('button').find((b) => b.text().startsWith('Basic'))
    await basic.trigger('click')
    const text = wrapper.text()
    expect(text).toContain('Isi undanganmu melebihi paket Basic')
    expect(text).toContain('15 foto')
    expect(text).toContain('hanya menampilkan 8 foto pertama')
    expect(text).toContain('Musik MP3 buatanmu tidak akan diputar')
    expect(text).toContain('Pindah ke Paket Premium')
  })

  it('switches immediately to the recommended tier when instant upgrade button is clicked', async () => {
    const wrapper = mountPage()
    await flushPromises()
    const basic = wrapper.findAll('button').find((b) => b.text().startsWith('Basic'))
    await basic.trigger('click')
    expect(wrapper.text()).toContain('Isi undanganmu melebihi paket Basic')

    const upgradeBtn = wrapper
      .findAll('button')
      .find((b) => b.text().includes('Pindah ke Paket Premium'))
    expect(upgradeBtn).toBeDefined()
    await upgradeBtn.trigger('click')
    await flushPromises()

    expect(wrapper.text()).not.toContain('Isi undanganmu melebihi paket')
  })

  it('uses valid local template fallback instead of missing /default-thumbnail.jpg and beginner-friendly labels', async () => {
    mocks.getMyInvitationBySlug.mockResolvedValue({
      id: 1,
      slug: 'rudi-anisa',
      template_slug: 'jawa-truntum',
      package: 'premium',
      isPublished: false,
      content: {},
    })
    const wrapper = mountPage()
    await flushPromises()

    const img = wrapper.find('img')
    expect(img.attributes('src')).toBe('/assets/templates/jawa-truntum.webp')
    expect(img.attributes('src')).not.toContain('/default-thumbnail.jpg')

    await img.trigger('error')
    expect(img.attributes('src')).toBe('/assets/templates/royal-emerald.webp')

    expect(wrapper.text()).toContain('Link Undangan')
    expect(wrapper.text()).not.toContain('Custom Slug')
    expect(wrapper.text()).toContain('Biaya Admin')
    expect(wrapper.text()).toContain('Gratis')
    expect(wrapper.html()).not.toContain('/create/form')
    expect(wrapper.html()).not.toContain('href="#"')
  })

  it('shows friendly empty state when ?slug query param is missing', async () => {
    routeState.query = {}
    const wrapper = mountPage()
    await flushPromises()

    expect(wrapper.text()).toContain('Undangan Belum Dipilih')
    expect(wrapper.text()).toContain('Lihat Undangan Saya')
  })
})
