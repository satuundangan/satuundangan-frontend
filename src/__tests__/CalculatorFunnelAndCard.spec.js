import { describe, expect, it, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { readFileSync } from 'node:fs'
import CalculatorResultCta from '@/components/tools/CalculatorResultCta.vue'
import WetonCalculatorView from '@/views/tools/WetonCalculatorView.vue'
import FaqSection from '@/components/landing/FaqSection.vue'
import { buildCalculatorShareUrl } from '@/utils/calculatorCardGenerator'
import { analytics } from '@/api/analytics'

const RouterLinkStub = {
  template: '<a :href="typeof to === \'string\' ? to : to.path"><slot /></a>',
  props: ['to'],
}

describe('SAT-154, SAT-155, SAT-156, SAT-147, SAT-160: Calculator Funnel, Share Card, Weton & Audit Fixes', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('builds canonical www share URLs with UTM parameters (SAT-155)', () => {
    const wetonUrl = buildCalculatorShareUrl({ type: 'weton', channel: 'whatsapp' })
    expect(wetonUrl).toContain('https://www.satuundangan.id/tools/kalkulator-weton?')
    expect(wetonUrl).toContain('utm_source=calculator_share')
    expect(wetonUrl).toContain('utm_medium=social_organic')
    expect(wetonUrl).toContain('utm_campaign=calc_weton')
    expect(wetonUrl).toContain('utm_content=whatsapp')

    const nameUrl = buildCalculatorShareUrl({ type: 'name', channel: 'image_card' })
    expect(nameUrl).toContain('https://www.satuundangan.id/tools/love-calculator?')
    expect(nameUrl).toContain('utm_campaign=calc_name')
  })

  it('renders contextual template recommendations for weton, zodiac, and name and tracks CTA clicks (SAT-154)', async () => {
    const trackSpy = vi.spyOn(analytics, 'trackAction').mockImplementation(() => {})

    const wetonWrapper = mount(CalculatorResultCta, {
      props: { calculatorType: 'weton', coupleLabel: 'Arya & Sekar', resultContext: 'Jodoh' },
      global: { stubs: { 'router-link': RouterLinkStub } },
    })
    expect(wetonWrapper.text()).toContain('Jawa Truntum')
    expect(wetonWrapper.text()).toContain('Sunda Sabilulungan')
    expect(wetonWrapper.text()).toContain('Wedding Planner')

    const demoLink = wetonWrapper.find('a[href="/demo/jawa-truntum"]')
    expect(demoLink.exists()).toBe(true)
    await demoLink.trigger('click')
    expect(trackSpy).toHaveBeenCalledWith('Calculator CTA - Clicked', {
      source: 'love_calculator_result',
      calculator_type: 'weton',
      cta_target: 'demo',
      recommended_template: 'jawa-truntum',
      weton_category: 'Jodoh',
    })

    const zodiacWrapper = mount(CalculatorResultCta, {
      props: { calculatorType: 'zodiac' },
      global: { stubs: { 'router-link': RouterLinkStub } },
    })
    expect(zodiacWrapper.text()).toContain('Celestial Sparkle')

    const nameWrapper = mount(CalculatorResultCta, {
      props: { calculatorType: 'name' },
      global: { stubs: { 'router-link': RouterLinkStub } },
    })
    expect(nameWrapper.text()).toContain('Botanical Watercolor')
  })

  it('renders dedicated /tools/kalkulator-weton page with neptu tables, worked example, FAQ, and calculates weton (SAT-156)', async () => {
    const trackSpy = vi.spyOn(analytics, 'trackAction').mockImplementation(() => {})

    const wrapper = mount(WetonCalculatorView, {
      global: {
        stubs: {
          Navbar: true,
          Footer: true,
          'router-link': RouterLinkStub,
        },
      },
    })

    expect(wrapper.find('h1').text()).toContain('Kalkulator Weton Jodoh Primbon Jawa')
    expect(wrapper.text()).toContain('Contoh Hitungan Neptu Weton Jodoh')
    expect(wrapper.text()).toContain('Kamis Legi')
    expect(wrapper.text()).toContain('Tabel Nilai Neptu Hari')

    await wrapper.find('#weton-groom-name').setValue('Arya')
    await wrapper.find('#weton-groom-dob').setValue('1997-08-14')
    await wrapper.find('#weton-bride-name').setValue('Sekar')
    await wrapper.find('#weton-bride-dob').setValue('1999-05-02')
    await wrapper.find('form').trigger('submit')

    expect(wrapper.find('#weton-dedicated-result').exists()).toBe(true)
    expect(wrapper.text()).toContain('Arya & Sekar')
    expect(wrapper.find('[data-testid="calculator-result-cta"]').exists()).toBe(true)
    expect(trackSpy).toHaveBeenCalledWith(
      'Calculator - Calculated',
      expect.objectContaining({
        source: 'kalkulator_weton',
        calculator_type: 'weton',
      }),
    )
  })

  it('removes unsupported priority customer support claim from Eksklusif FAQ (SAT-147)', () => {
    const wrapper = mount(FaqSection)
    expect(wrapper.text()).not.toContain('prioritas customer support')
    expect(wrapper.text()).toContain('35 foto')
  })

  it('removes SearchAction from index.html JSON-LD (SAT-160)', () => {
    const html = readFileSync('index.html', 'utf8')
    expect(html).not.toContain('SearchAction')
    expect(html).not.toContain('search_term_string')
  })
})
