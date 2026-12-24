import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, withDirectives } from 'vue'
import { mount } from '@vue/test-utils'
import { gsap } from 'gsap'
import { vInvitationMotion } from './invitationMotion'

vi.mock('gsap', () => ({ gsap: { fromTo: vi.fn() } }))

describe('invitation motion lifecycle', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('animates a visible section and reverts it when motion is reduced or unmounted', () => {
    let callback
    let change
    const disconnect = vi.fn()
    const revert = vi.fn()
    const media = {
      matches: false,
      addEventListener: (_, fn) => { change = fn },
      removeEventListener: vi.fn(),
    }
    vi.stubGlobal('matchMedia', () => media)
    vi.stubGlobal('IntersectionObserver', class {
      constructor(fn) { callback = fn }
      observe() {}
      unobserve() {}
      disconnect = disconnect
    })
    vi.spyOn(window, 'getComputedStyle').mockReturnValue({
      animationName: 'none', transform: 'none', position: 'static',
    })
    gsap.fromTo.mockReturnValue({ revert })
    const component = defineComponent({
      setup: () => () => withDirectives(h('div', [h('section', [h('h2', 'Acara')])]), [
        [vInvitationMotion, 'jawa-truntum'],
      ]),
    })
    const wrapper = mount(component)
    const heading = wrapper.find('h2').element
    callback([{ target: heading, isIntersecting: true }])
    expect(gsap.fromTo).toHaveBeenCalledWith(heading, expect.any(Object), expect.any(Object))
    media.matches = true
    change()
    expect(revert).toHaveBeenCalled()
    expect(disconnect).toHaveBeenCalled()
    expect(wrapper.text()).toBe('Acara')
    wrapper.unmount()
    expect(media.removeEventListener).toHaveBeenCalled()
  })
})
