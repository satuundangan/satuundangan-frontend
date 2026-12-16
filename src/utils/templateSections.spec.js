import { describe, expect, it } from 'vitest'
import {
  isBuiltInOrEnabled,
  isSectionEnabled,
  normalizeExtendedFamily,
  normalizeTemplateData,
} from './templateSections'

describe('templateSections', () => {
  it('resolves Studio Editor aliases and string arrays', () => {
    const data = { selectedSections: ['photoCouple', 'story', 'turut-mengundang', 'digital-envelope'] }
    expect(isSectionEnabled(data, 'couple')).toBe(true)
    expect(isSectionEnabled(data, 'love-story')).toBe(true)
    expect(isSectionEnabled(data, 'extended-family')).toBe(true)
    expect(isSectionEnabled(data, 'gift')).toBe(true)
    expect(isSectionEnabled(data, 'video')).toBe(false)
  })

  it('resolves object-array section metadata', () => {
    const data = {
      sections: [
        { key: 'couple', is_enabled: true },
        { key: 'gallery', is_enabled: false },
      ],
    }
    expect(isSectionEnabled(data, 'couple')).toBe(true)
    expect(isSectionEnabled(data, 'gallery')).toBe(false)
    expect(isBuiltInOrEnabled(data, 'countdown')).toBe(true)
    expect(isBuiltInOrEnabled(data, 'gallery')).toBe(false)
  })

  it('normalizes quote, liveStreaming, floorPlan, and extendedFamily aliases', () => {
    const out = normalizeTemplateData({
      quote: 'Sampai akhir waktu',
      liveStreamingLink: 'https://youtube.com/live/abc',
      denah: 'https://cdn.example/denah.png',
      extendedFamilyText: 'Keluarga A, Keluarga B\nKeluarga C',
    })
    expect(out.quoteText).toBe('Sampai akhir waktu')
    expect(out.liveStreamingUrl).toBe('https://youtube.com/live/abc')
    expect(out.floorPlanImageUrl).toBe('https://cdn.example/denah.png')
    expect(out.extendedFamily).toEqual(['Keluarga A', 'Keluarga B', 'Keluarga C'])
    expect(normalizeExtendedFamily({ extendedFamily: ['Satu'] })).toEqual(['Satu'])
  })
})
