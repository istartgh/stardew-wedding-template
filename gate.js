// Entry cover show/hide. Kept separate from app.js so the invitation bundle
// stays untouched.

const gate = document.querySelector('#entry-gate')

if (gate) {
  const root = document.documentElement
  const enterButton = gate.querySelector('[data-gate-enter]')
  const returnButtons = document.querySelectorAll('[data-gate-return]')
  const openState = { gate: true }
  const closedState = { gate: false }
  let hideTimer = 0

  const urlWithoutHash = () => location.pathname + location.search

  const hide = ({ remember = false } = {}) => {
    // Entering the invitation gets its own history entry, so the browser back
    // button returns to the cover instead of leaving the site.
    if (remember) history.pushState(closedState, '', location.href)
    root.classList.remove('gate-open')
    gate.classList.add('is-leaving')
    window.clearTimeout(hideTimer)
    hideTimer = window.setTimeout(() => {
      gate.hidden = true
    }, 500)
  }

  const show = ({ remember = false } = {}) => {
    window.clearTimeout(hideTimer)
    if (remember) {
      history.pushState(openState, '', urlWithoutHash())
    } else if (location.hash) {
      // Drop a section hash so a refresh lands on the cover again.
      history.replaceState(history.state, '', urlWithoutHash())
    }
    gate.hidden = false
    // Force a reflow so the fade-in transition runs instead of snapping.
    void gate.offsetWidth
    gate.classList.remove('is-leaving')
    root.classList.add('gate-open')
    enterButton?.focus({ preventScroll: true })
  }

  root.classList.add('gate-open')
  enterButton?.addEventListener('click', () => hide({ remember: true }))
  returnButtons.forEach((button) =>
    button.addEventListener('click', () => show({ remember: true })),
  )

  // Walking back and forward should move between the cover and the invitation.
  window.addEventListener('popstate', (event) => {
    if (event.state && event.state.gate === false) hide()
    else show()
  })

  // Deep links such as /#map should land straight on the section.
  if (location.hash) hide()
}
