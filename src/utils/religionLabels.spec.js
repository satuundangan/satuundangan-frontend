import { describe, it, expect } from 'vitest'
import {
  flattenInvitationData,
  extractInvitationReligion,
  formatCoupleDisplayName,
  getLiveScreenBadgeLabel,
  getCeremonyLabel,
  getDefaultSessions,
  getSessionSuggestions,
  getDefaultWhatsappPresetId,
} from './religionLabels'

describe('religionLabels utility', () => {
  const ourWeddingPayload = {
    id: 34,
    title: 'JanuaryWedding',
    slug: 'our-wedding',
    package: 'premium',
    show_branding: false,
    content: {
      coupleName: null,
      groomName: 'Nelson Pereira',
      brideName: 'Fransiska Tumbelaka',
      religion: 'katolik',
      photoCoupleUrl: 'https://cdn.satuundangan.id/couple.webp',
      resepsiLocation: {
        dateTime: '2027-01-02T06:00:00.000Z',
        description: 'Hotel Sol Marina Serpong',
      },
    },
  }

  it('merges nested invitation.content without dropping top-level metadata', () => {
    const flat = flattenInvitationData(ourWeddingPayload)
    expect(flat.id).toBe(34)
    expect(flat.slug).toBe('our-wedding')
    expect(flat.show_branding).toBe(false)
    expect(flat.groomName).toBe('Nelson Pereira')
    expect(flat.brideName).toBe('Fransiska Tumbelaka')
    expect(flat.religion).toBe('katolik')
    expect(flat.resepsiLocation.description).toBe('Hotel Sol Marina Serpong')
  })

  it('parses JSON-stringified content safely', () => {
    const flat = flattenInvitationData({
      title: 'MyWedding',
      content: JSON.stringify({ groomName: 'Andi', brideName: 'Sari', religion: 'kristen' }),
    })
    expect(flat.groomName).toBe('Andi')
    expect(flat.brideName).toBe('Sari')
    expect(extractInvitationReligion(flat)).toBe('kristen')
  })

  it('formats couple display name from groom + bride when coupleName is null', () => {
    expect(formatCoupleDisplayName(ourWeddingPayload)).toBe('Nelson Pereira & Fransiska Tumbelaka')
    expect(formatCoupleDisplayName({ coupleName: 'Nelson & Siska', title: 'JanuaryWedding' })).toBe(
      'Nelson & Siska'
    )
    expect(formatCoupleDisplayName({ title: 'JanuaryWedding' })).toBe('JanuaryWedding')
    expect(formatCoupleDisplayName(null, 'Pernikahan Kami')).toBe('Pernikahan Kami')
  })

  it('returns religion-appropriate Live Screen badge labels', () => {
    expect(getLiveScreenBadgeLabel('islam')).toBe("Walimatul 'Ursy")
    expect(getLiveScreenBadgeLabel('katolik')).toBe('Sakramen Perkawinan')
    expect(getLiveScreenBadgeLabel('kristen')).toBe('Pemberkatan Pernikahan')
    expect(getLiveScreenBadgeLabel('hindu')).toBe('Pawiwahan')
    expect(getLiveScreenBadgeLabel('budha')).toBe('Pemberkatan Pernikahan')
    expect(getLiveScreenBadgeLabel('buddha')).toBe('Pemberkatan Pernikahan')
    expect(getLiveScreenBadgeLabel('umum')).toBe('Resepsi Pernikahan')
    expect(getLiveScreenBadgeLabel(null)).toBe('Resepsi Pernikahan')
  })

  it('returns religion-appropriate ceremony labels, sessions, and WA presets', () => {
    expect(getCeremonyLabel('katolik')).toBe('Pemberkatan Nikah')
    expect(getCeremonyLabel('islam')).toBe('Akad Nikah')
    expect(getDefaultSessions('katolik')[0]).toBe('Pemberkatan Nikah')
    expect(getSessionSuggestions('katolik')).toContain('Pemberkatan')
    expect(getDefaultWhatsappPresetId('katolik')).toBe('adat-sopan')
    expect(getDefaultWhatsappPresetId('kristen')).toBe('adat-sopan')
    expect(getDefaultWhatsappPresetId('islam')).toBe('formal-islami')
    expect(getDefaultWhatsappPresetId('')).toBe('formal-islami')
  })
})
