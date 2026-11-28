const year = document.getElementById('year')
if (year) year.textContent = String(new Date().getFullYear())

const revealItems = document.querySelectorAll('[data-reveal]')
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible')
        io.unobserve(entry.target)
      }
    })
  }, { threshold: 0.08 })
  revealItems.forEach(el => io.observe(el))
} else {
  revealItems.forEach(el => el.classList.add('is-visible'))
}

const navLinks = [...document.querySelectorAll('.rail-nav a[href^="#"]')]
const sections = navLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean)
if ('IntersectionObserver' in window && sections.length) {
  const navObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return
      navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + entry.target.id))
    })
  }, { rootMargin: '-20% 0px -65% 0px' })
  sections.forEach(section => navObserver.observe(section))
}

// On mobile, prefer the QQ app deep link; desktop keeps the web QQ fallback.
const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
document.querySelectorAll('a[data-qq]').forEach(link => {
  if (isMobile) {
    link.href = `mqqwpa://im/chat?chat_type=wpa&uin=${link.dataset.qq}&version=1&src_type=web&web_src=xupy6.github.io`
    link.removeAttribute('target')
  }
})
