// Headcount ("jumlah orang") of one guest invitation, derived from RSVP status + pax.
//  - hadir -> pax, at least 1 (a confirmed guest is always at least one person)
//  - tidak -> 0
//  - anything else (belum / menunggu / empty) -> null (no answer yet)
export function guestHeadcount(guest) {
  const status = String(guest?.rsvpStatus || '').toLowerCase()
  if (status === 'hadir') return Math.max(1, Number(guest?.pax) || 1)
  if (status === 'tidak') return 0
  return null
}

// Sum of headcounts of guests who confirmed attendance.
export function totalAttendingHeadcount(guests) {
  return (guests || []).reduce((total, guest) => {
    const count = guestHeadcount(guest)
    return count && guest?.rsvpStatus === 'hadir' ? total + count : total
  }, 0)
}

// Value for an Excel cell: a number when answered (sortable/summable), '-' otherwise.
export function guestHeadcountCell(guest) {
  const count = guestHeadcount(guest)
  return count === null ? '-' : count
}

// Text for the badge in the guest list: "3 orang" for confirmed guests, '' otherwise.
export function guestHeadcountLabel(guest) {
  const count = guestHeadcount(guest)
  return count && String(guest?.rsvpStatus).toLowerCase() === 'hadir' ? `${count} orang` : ''
}
