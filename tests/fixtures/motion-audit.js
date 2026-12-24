import { createApp, h, reactive } from 'vue'
import { gsap } from 'gsap'
import { createRouter, createMemoryHistory } from 'vue-router'
import Toast from 'vue-toastification'
import 'vue-toastification/dist/index.css'
import '../../src/assets/main.css'
import { templateLoaders, templateComponentKeys } from '../../src/utils/templateRegistry'
import { getDemoPreset } from '../../src/api/templateDemoPresets'

const key = new URLSearchParams(location.search).get('template') || 'sunda-sabilulungan'
window.motionAuditKeys = templateComponentKeys
if (!templateLoaders[key]) throw new Error('Unknown template: ' + key)

window.motionAuditAnimations = []
const originalFromTo = gsap.fromTo
gsap.fromTo = function (target, ...args) {
  if (target instanceof Element) {
    window.motionAuditAnimations.push({ tag: target.tagName, section: target.hasAttribute('data-section-motion') || target.tagName === 'SECTION', text: target.textContent?.trim().slice(0, 50) })
  }
  return originalFromTo.call(this, target, ...args)
}
const originalTo = gsap.to
gsap.to = function (target, ...args) {
  if (target instanceof Element && target.hasAttribute('data-section-motion')) {
    window.motionAuditAnimations.push({ tag: target.tagName, section: true, text: target.textContent?.trim().slice(0, 50) })
  }
  return originalTo.call(this, target, ...args)
}
const component = (await templateLoaders[key]()).default
const image = '/assets/images/robby-tsabita-reference/couple-portrait.webp'
const data = reactive({
  ...getDemoPreset(key),
  id: 0,
  groomName: 'Farhan Fauzan',
  brideName: 'Nissa Salsabila',
  groomNickname: 'Farhan',
  brideNickname: 'Nissa',
  guestName: 'Tamu Undangan',
  photoCoupleUrl: image,
  groomPhotoUrl: image,
  bridePhotoUrl: image,
  galleryImages: [image],
  musicChoice: '',
  dateTime: '2027-06-12T08:00:00.000Z',
  loveStory: [{ title: 'Pertemuan', year: '2024', description: 'Awal perjalanan kami.' }],
})
window.motionAuditUpdate = () => {
  data.id = 'live-preview'
  data.groomName = 'Raka Pratama'
  data.groomNickname = 'Raka'
  data.selectedSections = ['hero', 'couple', 'event', 'rsvp']
}
const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/', component: { render: () => null } }] })
await router.push('/')
createApp({ render: () => h(component, { data }) }).use(router).use(Toast).mount('#app')
window.motionAuditReady = true
