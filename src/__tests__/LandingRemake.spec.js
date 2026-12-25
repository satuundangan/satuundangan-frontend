import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import HeroSection from '@/components/layout/HeroSection.vue'
import MissionShowcaseSection from '@/components/landing/MissionShowcaseSection.vue'
import ApproachBentoSection from '@/components/landing/ApproachBentoSection.vue'
import MetricsMilestoneSection from '@/components/landing/MetricsMilestoneSection.vue'
import EditorialBlogSection from '@/components/landing/EditorialBlogSection.vue'
import HomeView from '@/views/HomeView.vue'

const mockPush = vi.fn()
const mockReplace = vi.fn()

vi.mock('vue-router', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
  useRoute: () => ({ query: {}, path: '/' }),
}))

vi.mock('@/api/templateDesign', () => ({
  getTemplateDesigns: vi.fn().mockResolvedValue([
    {
      id: 42,
      name: 'Minimalis Architectural',
      slug: 'minimalis-architectural',
      description: 'Desain editorial modern minimalis dengan tipografi bersih.',
      category: 'premium',
      sections: [{ key: 'hero' }, { key: 'rsvp' }],
      paletteColors: ['#FFFFFF', '#111315', '#2563EB'],
    },
  ]),
}))

vi.mock('@/api/payment', () => ({
  getPackages: vi.fn().mockResolvedValue([
    { id: 'basic', price: 49000 },
    { id: 'premium', price: 79000 },
    { id: 'eksklusif', price: 99000 },
  ]),
}))

vi.mock('@/api/article', () => ({
  fetchArticles: vi.fn().mockResolvedValue({
    items: [
      {
        id: 1,
        slug: 'tips-undangan-digital-minimalis',
        title: 'Cara Memilih Desain Undangan Minimalis',
        excerpt: 'Panduan lengkap memilih tata letak bersih untuk pernikahan modern.',
        category: 'Desain',
      },
    ],
  }),
}))

const trackActionMock = vi.fn()
vi.mock('@/api/analytics', () => ({
  analytics: { trackAction: (...args) => trackActionMock(...args) },
}))

describe('Outcrowd Light Architectural Landing Remake', () => {
  let pinia

  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
    pinia = createPinia()
    setActivePinia(pinia)
  })

  it('HeroSection updates live invitation preview & monogram and submits couple name pill cleanly without banned copy', async () => {
    const wrapper = mount(HeroSection)
    expect(wrapper.text()).toContain('Rayakan hari bahagiamu')
    expect(wrapper.text()).toContain('Raka & Nadya')
    expect(wrapper.text()).toContain('R&N')
    expect(wrapper.text()).not.toContain('WhatsApp Otomatis')
    expect(wrapper.text()).not.toContain('WhatsApp otomatis')

    const input = wrapper.find('input[type="text"]')
    await input.setValue('Damar & Alya')
    expect(wrapper.text()).toContain('Damar & Alya')
    expect(wrapper.text()).toContain('D&A')

    await wrapper.find('form').trigger('submit.prevent')

    const emitted = wrapper.emitted('create-invitation')
    expect(emitted).toBeTruthy()
    expect(emitted[0][0]).toEqual({ coupleHint: 'Damar & Alya' })
  })

  it('MissionShowcaseSection renders expressive architectural layout without unverified counts', () => {
    const wrapper = mount(MissionShowcaseSection)
    expect(wrapper.text()).toContain('Misi kami membantu pasangan merayakan')
    expect(wrapper.text()).not.toContain('rb+')
    expect(wrapper.text()).toContain('RSVP Terkonfirmasi')
    expect(wrapper.text()).not.toContain('5rb+')
  })

  it('ApproachBentoSection handles interactive chart, card deck swap, QR check-in, and module switches', async () => {
    const wrapper = mount(ApproachBentoSection)
    expect(wrapper.text()).toContain('342 Tamu')

    const dayBtn = wrapper.findAll('button').find((b) => b.text().trim() === 'Total')
    await dayBtn.trigger('click')
    expect(wrapper.text()).toContain('486 Tamu')

    const simBtn = wrapper.findAll('button').find((b) => b.text().trim() === 'Simulasi')
    await simBtn.trigger('click')
    expect(wrapper.text()).toContain('Sarah & Rizky')

    const switches = wrapper.findAll('button[role="switch"]')
    expect(switches.length).toBe(3)
    expect(switches[0].attributes('aria-checked')).toBe('true')
    await switches[0].trigger('click')
    expect(switches[0].attributes('aria-checked')).toBe('false')
  })

  it('MetricsMilestoneSection displays KPIs without unverified ratings', () => {
    const wrapper = mount(MetricsMilestoneSection)
    expect(wrapper.text()).toContain('Merayakan momen bahagiamu')
    expect(wrapper.text()).not.toMatch(/98%|4\.9|Kepuasan/)
    expect(wrapper.text()).toContain('<5 Menit')
    expect(wrapper.text()).toContain('365+1 Hari')
    expect(wrapper.text()).not.toContain('98%')
  })

  it('EditorialBlogSection renders indexed 01 articles row with link', () => {
    const wrapper = mount(EditorialBlogSection, {
      props: {
        articles: [
          {
            id: 9,
            slug: 'checklist-akad',
            title: 'Checklist Persiapan Akad Nikah',
            excerpt: 'Ringkasan kebutuhan wajib sebelum hari H.',
            category: 'Panduan',
          },
        ],
      },
      global: {
        stubs: {
          'router-link': {
            props: ['to'],
            template: '<a :href="to"><slot /></a>',
          },
        },
      },
    })

    expect(wrapper.text()).toContain('01')
    expect(wrapper.text()).toContain('Checklist Persiapan Akad Nikah')
    const hrefs = wrapper.findAll('a').map((a) => a.attributes('href'))
    expect(hrefs).toContain('/blog/checklist-akad')
  })

  it('HomeView carries Hero couple prefill, selects template, fires Mixpanel, and routes to /create', async () => {
    const wrapper = mount(HomeView, {
      global: {
        plugins: [pinia],
        stubs: {
          'router-link': { props: ['to'], template: '<a :href="to"><slot /></a>' },
          AuthModal: true,
          ExitIntentPromo: true,
        },
      },
    })

    await flushPromises()

    expect(wrapper.text()).toContain('Minimalis Architectural')
    expect(wrapper.text()).toContain('Cara Memilih Desain Undangan Minimalis')

    // Submit couple name inside Hero CTA pill
    const heroForm = wrapper.find('form')
    await heroForm.find('input[type="text"]').setValue('Dimas & Tiara')
    await heroForm.trigger('submit.prevent')

    expect(localStorage.getItem('hero_couple_prefill')).toBe('Dimas & Tiara')
    expect(wrapper.text()).toContain('Pilih Template')

    // Pick template inside modal grid and proceed to Studio
    const modalCardTitle = wrapper
      .findAll('h4')
      .find((h) => h.text().includes('Minimalis Architectural'))
    await modalCardTitle.trigger('click')

    const nextBtn = wrapper.findAll('button').find((b) => b.text().includes('Lanjut Buat'))
    await nextBtn.trigger('click')

    expect(trackActionMock).toHaveBeenCalledWith(
      'Template - Selected',
      expect.objectContaining({
        template_id: 42,
        package: 'premium',
        source: 'home_modal',
      }),
    )
    expect(localStorage.getItem('selectedPackage')).toBe('premium')
    expect(mockPush).toHaveBeenCalledWith('/create')
  })
})
