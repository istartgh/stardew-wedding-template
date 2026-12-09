// Dismisses the entry cover. Kept separate from app.js so the invitation
// bundle stays untouched.

const gate = document.querySelector('#entry-gate')

if (gate) {
  const root = document.documentElement
  const enterButton = gate.querySelector('[data-gate-enter]')

  const dismiss = () => {
    root.classList.remove('gate-open')
    gate.classList.add('is-leaving')
    const remove = () => gate.remove()
    gate.addEventListener('transitionend', remove, { once: true })
    window.setTimeout(remove, 700)
  }

  root.classList.add('gate-open')
  enterButton?.addEventListener('click', dismiss)

  // Deep links such as /#map should land straight on the section.
  if (location.hash) dismiss()
}
