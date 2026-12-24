import { describe, expect, it, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h, withDirectives } from 'vue'
import { templateComponentKeys } from './templateRegistry'
import { getInvitationMotionStyle, templateMotionStyles, vInvitationMotion } from './invitationMotion'

describe('invitation motion coverage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('assigns a valid motion profile to every registered template', () => {
    expect(Object.keys(templateMotionStyles).sort()).toEqual(templateComponentKeys)
    for (const key of templateComponentKeys) {
      const style = getInvitationMotionStyle(key)
      expect(style.duration).toBeGreaterThan(0)
      expect(style.duration).toBeLessThanOrEqual(1.2)
      expect(style.scale).toBeGreaterThan(0.9)
    }
  })

  it('leaves content available with reduced motion and cleans up on unmount', () => {
    const media = { matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }
    vi.stubGlobal('matchMedia', () => media)
    const observe = vi.fn()
    vi.stubGlobal('IntersectionObserver', class {
      observe = observe
      unobserve() {}
      disconnect() {}
    })
    const component = defineComponent({
      setup: () => () => withDirectives(h('div', [h('section', [h('h2', 'Acara')])]), [
        [vInvitationMotion, 'jawa-truntum'],
      ]),
    })
    const wrapper = mount(component)
    expect(wrapper.attributes('data-invitation-motion')).toBe('jawa-truntum')
    expect(wrapper.text()).toBe('Acara')
    expect(observe).not.toHaveBeenCalled()
    wrapper.unmount()
    expect(media.removeEventListener).toHaveBeenCalled()
  })
})
