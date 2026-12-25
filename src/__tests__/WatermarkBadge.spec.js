import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import WatermarkBadge from '@/components/invitation/WatermarkBadge.vue'
import { analytics } from '@/api/analytics'

describe('WatermarkBadge Component (SAT-120)', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('renders correctly with default dark variant and canonical www viral UTM params', () => {
    const wrapper = mount(WatermarkBadge)
    expect(wrapper.text()).toContain('Dibuat dengan')
    expect(wrapper.text()).toContain('SatuUndangan.id')
    expect(wrapper.text()).toContain('Buat undangan seperti ini, gratis')

    const link = wrapper.find('a')
    expect(link.exists()).toBe(true)
    expect(link.attributes('target')).toBe('_blank')
    const href = link.attributes('href')
    expect(href).toContain('https://www.satuundangan.id/')
    expect(href).toContain('utm_source=invitation_watermark')
    expect(href).toContain('utm_medium=viral_footer')
    expect(href).toContain('utm_campaign=guest_referral')
  })

  it('routes guests directly to the current template demo and tracks Watermark - Clicked on click', async () => {
    const trackSpy = vi.spyOn(analytics, 'trackAction').mockImplementation(() => {})
    const wrapper = mount(WatermarkBadge, {
      global: {
        provide: {
          showBranding: true,
          templateSlug: 'jawa-truntum',
          invitationPackage: 'basic',
        },
      },
    })

    const link = wrapper.find('a.watermark-link')
    const href = link.attributes('href')
    expect(href).toContain('https://www.satuundangan.id/demo/jawa-truntum?')
    expect(href).toContain('utm_source=invitation_watermark')
    expect(href).toContain('utm_medium=viral_footer')
    expect(href).toContain('utm_campaign=guest_referral')
    expect(href).toContain('utm_content=jawa-truntum')

    await link.trigger('click')
    expect(trackSpy).toHaveBeenCalledWith('Watermark - Clicked', {
      source: 'invitation_watermark',
      cta_target: 'demo_template',
      recommended_template: 'jawa-truntum',
      package: 'basic',
      utm_source: 'invitation_watermark',
      utm_medium: 'viral_footer',
      utm_campaign: 'guest_referral',
    })
  })

  it('renders with light variant classes', () => {
    const wrapper = mount(WatermarkBadge, {
      props: { variant: 'light' },
    })
    expect(wrapper.find('.watermark-link').classes()).toContain('text-slate-500')
  })

  it('renders with gold variant classes', () => {
    const wrapper = mount(WatermarkBadge, {
      props: { variant: 'gold' },
    })
    expect(wrapper.find('.watermark-link').classes()).toContain('text-[#d6b18a]/75')
  })

  it('renders with neon variant classes', () => {
    const wrapper = mount(WatermarkBadge, {
      props: { variant: 'neon' },
    })
    expect(wrapper.find('.watermark-link').classes()).toContain('text-cyan-400/80')
  })

  it('appends referral code when provided in props', () => {
    const wrapper = mount(WatermarkBadge, {
      props: { referralCode: 'partner123' },
    })
    const href = wrapper.find('a').attributes('href')
    expect(href).toContain('ref=partner123')
  })

  it('hides watermark when showBranding injection is false (Premium / Eksklusif)', () => {
    const wrapper = mount(WatermarkBadge, {
      global: {
        provide: {
          showBranding: false,
        },
      },
    })
    expect(wrapper.find('.watermark-footer-wrapper').exists()).toBe(false)
  })

  it('renders watermark when showBranding injection is true (Basic)', () => {
    const wrapper = mount(WatermarkBadge, {
      global: {
        provide: {
          showBranding: true,
        },
      },
    })
    expect(wrapper.find('.watermark-footer-wrapper').exists()).toBe(true)
  })

  it('renders watermark when forceShow is true even if showBranding is false', () => {
    const wrapper = mount(WatermarkBadge, {
      props: {
        forceShow: true,
      },
      global: {
        provide: {
          showBranding: false,
        },
      },
    })
    expect(wrapper.find('.watermark-footer-wrapper').exists()).toBe(true)
  })
})
