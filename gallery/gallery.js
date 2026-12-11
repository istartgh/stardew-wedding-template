// Every image under assets/gallery/ is picked up at build time, so adding
// photos only needs a push — no manifest to maintain.

const photoFiles = import.meta.glob(
  '../assets/gallery/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}',
  { eager: true, query: '?url', import: 'default' },
)

const photos = Object.entries(photoFiles)
  .map(([path, src]) => ({
    src,
    name: path.split('/').pop().replace(/\.[^.]+$/, ''),
  }))
  .sort((a, b) =>
    a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }),
  )

const book = document.querySelector('#album-book')
const counter = document.querySelector('#album-counter')
const progress = document.querySelector('#album-progress')
const hint = document.querySelector('#album-hint')
const emptyNote = document.querySelector('#album-empty')
const prevButton = document.querySelector('[data-prev]')
const nextButton = document.querySelector('[data-next]')

const pad = (value) => String(value).padStart(2, '0')
let current = 0

if (photos.length === 0) {
  emptyNote.hidden = false
  book.hidden = true
  progress.parentElement.hidden = true
  hint.hidden = true
  prevButton.hidden = true
  nextButton.hidden = true
} else {
  photos.forEach((photo, index) => {
    const page = document.createElement('figure')
    page.className = 'page'
    page.setAttribute('aria-label', `第 ${index + 1} 张，共 ${photos.length} 张`)

    const image = document.createElement('img')
    image.className = 'page__photo'
    image.src = photo.src
    image.alt = ''
    image.decoding = 'async'
    // Only the first page is eager; the rest load as they come into view.
    image.loading = index === 0 ? 'eager' : 'lazy'

    page.append(image)
    book.append(page)
  })

  render(0)

  // Keep the URL stable while tracking which page is on screen.
  let ticking = false
  book.addEventListener(
    'scroll',
    () => {
      if (ticking) return
      ticking = true
      window.requestAnimationFrame(() => {
        ticking = false
        const index = Math.round(book.scrollLeft / book.clientWidth)
        if (index !== current) render(index)
      })
    },
    { passive: true },
  )

  book.addEventListener('pointerdown', () => hint.classList.add('is-gone'), { once: true })
  book.addEventListener('touchstart', () => hint.classList.add('is-gone'), { once: true, passive: true })

  prevButton.addEventListener('click', () => go(current - 1))
  nextButton.addEventListener('click', () => go(current + 1))

  document.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      go(current - 1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      go(current + 1)
    }
  })

  // Rotating the phone reflows the pages; keep the reader on the same photo.
  window.addEventListener('resize', () => {
    book.scrollTo({ left: current * book.clientWidth, behavior: 'auto' })
  })
}

function go(index) {
  const target = Math.min(Math.max(index, 0), photos.length - 1)
  book.scrollTo({ left: target * book.clientWidth, behavior: 'smooth' })
}

function render(index) {
  current = index
  counter.textContent = `${pad(index + 1)} / ${pad(photos.length)}`
  progress.style.width = `${((index + 1) / photos.length) * 100}%`
  prevButton.disabled = index === 0
  nextButton.disabled = index === photos.length - 1
}
