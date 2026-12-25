import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  accordionEnter,
  accordionLeave,
  animateFilteredItems,
  createLandingMotion,
  prefersReducedMotion,
} from './landingMotion'

describe('landingMotion', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('respects prefers-reduced-motion when evaluating reduced state', () => {
    vi.stubGlobal('matchMedia', (query) => ({
      matches: query.includes('reduce'),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
    }))

    expect(prefersReducedMotion()).toBe(true)
  })

  it('skips setup callback when prefers-reduced-motion is active', () => {
    vi.stubGlobal('matchMedia', (query) => ({
      matches: query.includes('reduce'),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
    }))

    const root = document.createElement('div')
    const setup = vi.fn()
    const cleanup = createLandingMotion(root, setup)

    expect(setup).not.toHaveBeenCalled()
    expect(typeof cleanup).toBe('function')
    cleanup()
  })

  it('invokes setup and runs teardown cleanup when motion is allowed', () => {
    vi.stubGlobal('matchMedia', (query) => ({
      matches: query.includes('no-preference') || query.includes('min-width: 1024px'),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
    }))

    const root = document.createElement('div')
    const customTeardown = vi.fn()
    const setup = vi.fn(({ addCleanup, isDesktop }) => {
      expect(isDesktop).toBe(true)
      addCleanup(customTeardown)
    })

    const cleanup = createLandingMotion(root, setup)
    expect(setup).toHaveBeenCalledTimes(1)

    cleanup()
    expect(customTeardown).toHaveBeenCalledTimes(1)
  })

  it('completes accordion hooks immediately under reduced motion', () => {
    vi.stubGlobal('matchMedia', (query) => ({
      matches: query.includes('reduce'),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }))

    const el = document.createElement('div')
    const enterDone = vi.fn()
    const leaveDone = vi.fn()

    accordionEnter(el, enterDone)
    accordionLeave(el, leaveDone)

    expect(enterDone).toHaveBeenCalledTimes(1)
    expect(leaveDone).toHaveBeenCalledTimes(1)
    expect(animateFilteredItems([el])).toBeNull()
  })
})
