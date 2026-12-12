import { describe, expect, it } from 'vitest'
import {
  guestHeadcount,
  guestHeadcountCell,
  guestHeadcountLabel,
  totalAttendingHeadcount,
} from './guestHeadcount'

describe('guestHeadcount', () => {
  it('uses pax for confirmed guests, with a minimum of one person', () => {
    expect(guestHeadcount({ rsvpStatus: 'hadir', pax: 3 })).toBe(3)
    expect(guestHeadcount({ rsvpStatus: 'hadir', pax: 0 })).toBe(1)
    expect(guestHeadcount({ rsvpStatus: 'hadir' })).toBe(1)
    expect(guestHeadcount({ rsvpStatus: 'HADIR', pax: '2' })).toBe(2)
  })

  it('is 0 for declined and null while unanswered', () => {
    expect(guestHeadcount({ rsvpStatus: 'tidak', pax: 4 })).toBe(0)
    expect(guestHeadcount({ rsvpStatus: 'belum', pax: 4 })).toBeNull()
    expect(guestHeadcount({})).toBeNull()
    expect(guestHeadcount(null)).toBeNull()
  })

  it('totals only confirmed guests (matches the "Hadir: N tamu (M orang)" summary)', () => {
    const guests = [
      { rsvpStatus: 'hadir', pax: 3 },
      { rsvpStatus: 'hadir', pax: 0 },
      { rsvpStatus: 'tidak', pax: 5 },
      { rsvpStatus: 'belum', pax: 2 },
    ]
    expect(totalAttendingHeadcount(guests)).toBe(4)
    expect(totalAttendingHeadcount([])).toBe(0)
    expect(totalAttendingHeadcount(undefined)).toBe(0)
  })

  it('formats Excel cells and the list badge', () => {
    expect(guestHeadcountCell({ rsvpStatus: 'hadir', pax: 2 })).toBe(2)
    expect(guestHeadcountCell({ rsvpStatus: 'tidak' })).toBe(0)
    expect(guestHeadcountCell({ rsvpStatus: 'belum' })).toBe('-')
    expect(guestHeadcountLabel({ rsvpStatus: 'hadir', pax: 3 })).toBe('3 orang')
    expect(guestHeadcountLabel({ rsvpStatus: 'tidak' })).toBe('')
    expect(guestHeadcountLabel({ rsvpStatus: 'belum' })).toBe('')
  })
})
