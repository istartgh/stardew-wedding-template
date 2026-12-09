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

const grid = document.querySelector('#album-grid')
const emptyNote = document.querySelector('#album-empty')
const hint = document.querySelector('#album-hint')
const count = document.querySelector('#album-count')

count.textContent = photos.length ? `共 ${photos.length} 张` : ''
emptyNote.hidden = photos.length > 0
hint.hidden = photos.length === 0

const lightbox = document.querySelector('#lightbox')
const lightboxImage = lightbox.querySelector('.lightbox__img')
const lightboxCount = lightbox.querySelector('.lightbox__count')
const prevButton = lightbox.querySelector('[data-prev]')
const nextButton = lightbox.querySelector('[data-next]')

let current = 0

function renderLightbox() {
  const photo = photos[current]
  lightboxImage.src = photo.src
  lightboxImage.alt = `照片 ${current + 1} / ${photos.length}`
  lightboxCount.textContent = `${current + 1} / ${photos.length}`

  const single = photos.length < 2
  prevButton.hidden = single
  nextButton.hidden = single
}

function openLightbox(index) {
  current = index
  renderLightbox()
  lightbox.hidden = false
  document.documentElement.style.overflow = 'hidden'
  lightbox.querySelector('[data-close]').focus()
}

function closeLightbox() {
  lightbox.hidden = true
  document.documentElement.style.overflow = ''
}

function step(delta) {
  if (photos.length < 2) return
  current = (current + delta + photos.length) % photos.length
  renderLightbox()
}

photos.forEach((photo, index) => {
  const tile = document.createElement('button')
  tile.type = 'button'
  tile.className = 'tile'
  tile.setAttribute('aria-label', `查看第 ${index + 1} 张照片`)

  const image = document.createElement('img')
  image.src = photo.src
  image.alt = ''
  image.loading = 'lazy'
  image.decoding = 'async'
  tile.append(image)

  tile.addEventListener('click', () => openLightbox(index))
  grid.append(tile)
})

lightbox.querySelector('[data-close]').addEventListener('click', closeLightbox)
prevButton.addEventListener('click', () => step(-1))
nextButton.addEventListener('click', () => step(1))
lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox) closeLightbox()
})

document.addEventListener('keydown', (event) => {
  if (lightbox.hidden) return
  if (event.key === 'Escape') closeLightbox()
  else if (event.key === 'ArrowLeft') step(-1)
  else if (event.key === 'ArrowRight') step(1)
})

let touchStartX = 0
let touchStartY = 0
let tracking = false

lightbox.addEventListener('touchstart', (event) => {
  touchStartX = event.touches[0].clientX
  touchStartY = event.touches[0].clientY
  tracking = true
}, { passive: true })

lightbox.addEventListener('touchmove', (event) => {
  if (Math.abs(event.touches[0].clientY - touchStartY) > 60) tracking = false
}, { passive: true })

lightbox.addEventListener('touchend', (event) => {
  if (!tracking) return
  tracking = false
  const delta = event.changedTouches[0].clientX - touchStartX
  if (Math.abs(delta) > 50) step(delta < 0 ? 1 : -1)
})
