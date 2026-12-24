import { getCurrentInstance, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'

// For themes whose navigation previously only changed on a button click.
export function useInvitationSectionSpy(items, active, isOpen) {
  const instance = getCurrentInstance()
  let root
  let frame = 0

  function update() {
    frame = 0
    if (!root || !isOpen()) return
    const sections = items.value
      .map(({ id }) => ({ id, element: root.querySelector(`[id="${id}"]`) }))
      .filter(({ element }) => element)
    const scroller = root.querySelector('#main-content')
    const bounds = scroller && getComputedStyle(scroller).overflowY.match(/auto|scroll/)
      ? scroller.getBoundingClientRect()
      : { top: 0, height: window.innerHeight }
    const marker = bounds.top + bounds.height * 0.4
    let current = sections[0]?.id
    for (const { id, element } of sections) {
      if (element.getBoundingClientRect().top <= marker) current = id
    }
    if (current) active.value = current
  }

  function schedule() {
    if (!frame) frame = window.requestAnimationFrame(update)
  }

  let stopWatch
  onMounted(() => {
    root = instance?.proxy?.$el
    if (!(root instanceof Element)) return
    root.addEventListener('scroll', schedule, { capture: true, passive: true })
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
    stopWatch = watch([isOpen, items], async () => {
      await nextTick()
      schedule()
    }, { immediate: true })
  })
  onBeforeUnmount(() => {
    stopWatch?.()
    root?.removeEventListener('scroll', schedule, true)
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
    if (frame) window.cancelAnimationFrame(frame)
  })
}
