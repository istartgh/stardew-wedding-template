// Entry cover show/hide. Kept separate from app.js so the invitation bundle
// stays untouched.

const gate = document.querySelector('#entry-gate')

if (gate) {
  const root = document.documentElement
  const enterButton = gate.querySelector('[data-gate-enter]')
  const returnButtons = document.querySelectorAll('[data-gate-return]')
  let hideTimer = 0

  const hide = () => {
    root.classList.remove('gate-open')
    gate.classList.add('is-leaving')
    window.clearTimeout(hideTimer)
    hideTimer = window.setTimeout(() => {
      gate.hidden = true
    }, 500)
  }

  const show = () => {
    window.clearTimeout(hideTimer)
    // Drop a section hash so a refresh lands on the cover again.
    if (location.hash) history.replaceState(null, '', location.pathname + location.search)
    gate.hidden = false
    // Force a reflow so the fade-in transition runs instead of snapping.
    void gate.offsetWidth
    gate.classList.remove('is-leaving')
    root.classList.add('gate-open')
    enterButton?.focus({ preventScroll: true })
  }

  root.classList.add('gate-open')
  enterButton?.addEventListener('click', hide)
  returnButtons.forEach((button) => button.addEventListener('click', show))

  // Deep links such as /#map should land straight on the section.
  if (location.hash) hide()
}
