import { mount, RouterLinkStub } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import InvitationsTable from '@/components/dashboard/InvitationsTable.vue'

vi.mock('vue-toastification', () => ({
  useToast: () => ({ success: vi.fn(), error: vi.fn() }),
}))

describe('InvitationsTable.vue (ADM-097)', () => {
  it('shows and copies one development-safe URL and passes the invitation to preview', async () => {
    const invitation = {
      id: 9,
      title: 'Pernikahan Rina & Budi',
      slug: 'rina-budi',
      subdomain: 'rina-budi',
      isPublished: true,
    }
    const writeText = vi.fn()
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })

    const wrapper = mount(InvitationsTable, {
      props: { invitations: [invitation] },
      global: {
        stubs: {
          RouterLink: RouterLinkStub,
        },
      },
    })
    const expectedUrl = new URL('/inv/rina-budi', window.location.origin).toString()

    expect(wrapper.text()).toContain(expectedUrl)

    await wrapper.find('button[title="Salin Link"]').trigger('click')
    expect(writeText).toHaveBeenCalledWith(expectedUrl)

    await wrapper.find('button[title="Preview Live"]').trigger('click')
    expect(wrapper.emitted('preview')[0][0]).toEqual(invitation)
  })

  it('renders active status with package tier, expiry date, and receipt link for published invitations', () => {
    const mockInvitations = [
      {
        id: 1,
        title: 'Pernikahan Rina & Budi',
        slug: 'rina-budi',
        isPublished: true,
        package: 'premium',
        expiresAt: '2027-10-30T00:00:00Z',
        latestOrderId: 'INV-1-PAID',
        templateDesign: { name: 'Elegance Classic' },
      },
    ]

    const wrapper = mount(InvitationsTable, {
      props: { invitations: mockInvitations },
      global: {
        stubs: {
          RouterLink: RouterLinkStub,
        },
      },
    })

    expect(wrapper.text()).toContain('Pernikahan Rina & Budi')
    expect(wrapper.text()).toContain('PREMIUM · AKTIF')
    expect(wrapper.text()).toContain('Aktif s.d.')
    expect(wrapper.text()).toContain('2027')

    const links = wrapper.findAllComponents(RouterLinkStub)
    const receiptLink = links.find((l) => l.props().to.includes('INV-1-PAID'))
    expect(receiptLink).toBeDefined()
  })

  it('words the event countdown as "Acara ..." so it is not read as the remaining Masa Aktif', () => {
    const inDays = (n) => new Date(Date.now() + n * 24 * 60 * 60 * 1000).toISOString()
    const mount1 = (dateTime) =>
      mount(InvitationsTable, {
        props: {
          invitations: [
            {
              id: 7,
              title: 'Pernikahan Nelson & Fransis',
              slug: 'our-wedding',
              isPublished: true,
              package: 'premium',
              expiresAt: '2027-10-30T00:00:00Z',
              dateTime,
            },
          ],
        },
        global: { stubs: { RouterLink: RouterLinkStub } },
      })

    const upcoming = mount1(inDays(21)).text()
    expect(upcoming).toContain('Acara 21 hari lagi')
    expect(upcoming).toContain('2027') // Masa Aktif date unchanged

    expect(mount1(inDays(-3)).text()).toContain('Acara selesai')
  })

  it('renders pending payment status and Lanjut Bayar button for unpaid invitation with pending order', () => {
    const mockInvitations = [
      {
        id: 2,
        title: 'Pernikahan Dimas & Sari',
        slug: 'dimas-sari',
        isPublished: false,
        package: 'basic',
        paymentStatus: 'pending',
        latestOrderId: 'INV-2-PENDING',
        templateDesign: { name: 'Minimalist' },
      },
    ]

    const wrapper = mount(InvitationsTable, {
      props: { invitations: mockInvitations },
      global: {
        stubs: {
          RouterLink: RouterLinkStub,
        },
      },
    })

    expect(wrapper.text()).toContain('MENUNGGU PEMBAYARAN')
    expect(wrapper.text()).toContain('Lanjut Bayar')

    const links = wrapper.findAllComponents(RouterLinkStub)
    const payLink = links.find((l) => l.props().to.includes('INV-2-PENDING'))
    expect(payLink).toBeDefined()
  })

  it('renders Draft status and Publish button for unsaved/unpaid draft invitation', () => {
    const mockInvitations = [
      {
        id: 3,
        title: 'Draft Baru',
        slug: 'draft-baru',
        isPublished: false,
        package: 'basic',
        paymentStatus: 'unpaid',
        latestOrderId: null,
      },
    ]

    const wrapper = mount(InvitationsTable, {
      props: { invitations: mockInvitations },
      global: {
        stubs: {
          RouterLink: RouterLinkStub,
        },
      },
    })

    expect(wrapper.text()).toContain('DRAFT (BELUM AKTIF)')
    expect(wrapper.text()).toContain('Publish')

    const links = wrapper.findAllComponents(RouterLinkStub)
    const publishLink = links.find((l) => l.props().to === '/checkout?slug=draft-baru')
    expect(publishLink).toBeDefined()
  })

  it('renders visual preview thumbnail, couple names, and active management shortcuts', () => {
    const mockInvitations = [
      {
        id: 42,
        title: 'The Wedding of Romeo & Juliet',
        slug: 'romeo-juliet',
        groomName: 'Romeo Montague',
        brideName: 'Juliet Capulet',
        isPublished: true,
        package: 'pro',
        templateDesign: {
          name: 'Royal Blossom',
          thumbnailUrl: 'https://cdn.satuundangan.id/blossom-thumb.webp',
        },
      },
    ]

    const wrapper = mount(InvitationsTable, {
      props: { invitations: mockInvitations },
      global: {
        stubs: {
          RouterLink: RouterLinkStub,
        },
      },
    })

    // Check thumbnail image
    const img = wrapper.find('img[src="https://cdn.satuundangan.id/blossom-thumb.webp"]')
    expect(img.exists()).toBe(true)

    // Check couple names
    expect(wrapper.text()).toContain('Romeo Montague & Juliet Capulet')

    // Check active management shortcuts
    const links = wrapper.findAllComponents(RouterLinkStub)
    const guestsLink = links.find((l) => l.props().to === '/guests?invitationId=42')
    const guestbookLink = links.find((l) => l.props().to === '/guestbook?invitationId=42')
    const liveScreenLink = links.find((l) => l.props().to === '/live-screen/romeo-juliet')

    expect(guestsLink).toBeDefined()
    expect(guestbookLink).toBeDefined()
    expect(liveScreenLink).toBeDefined()
  })
})
