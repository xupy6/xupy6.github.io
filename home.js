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

/* ---------- live GitHub repositories ---------- */
const repoGrid = document.getElementById('repoGrid')
const repoStatus = document.getElementById('repoStatus')

const repoMeta = {
  'anxun-video-security': {
    icon: 'i-shield', title: '安巡', sub: 'Anxun', kicker: 'VIDEO SECURITY / EDGE AI',
    desc: '视频安防监控智能预警系统。Vue 3 运营台 + 手机端 MediaPipe 端侧目标检测 + WebSocket 实时预警，本地优先，视频不出设备。',
    tags: ['Vue 3', 'MediaPipe', 'WebSocket', 'Node']
  },
  vela: {
    icon: 'i-browser', title: 'Vela', sub: '轻量浏览器', kicker: 'ANDROID / BROWSER',
    desc: '轻量极简的 Android 浏览器：无痕浏览、用户脚本、广告拦截与 B 站解析脚本，单 APK 交付。',
    tags: ['Android', 'WebView', 'UserScript']
  },
  'wumiao-werewolf': {
    icon: 'i-users', title: '雾灯村', sub: '狼人杀', kicker: 'GAME / AGENT',
    desc: '单 APK 狼人杀：自建 DeepSeek Agent 对局、Qwen3-TTS 语音与用户自填双 Key，探索可交互的 AI 游戏体验。',
    tags: ['Android', 'DeepSeek', 'TTS', 'Agent']
  },
  'relation-slice': {
    icon: 'i-network', title: 'Relation Slice', sub: '关系切片', kicker: 'LANGGRAPH / RAG',
    desc: '基于 LangGraph 的聊天记录分析 Web 应用：多源导入、截图 OCR、关系量化评估与赛博人物克隆对话。',
    tags: ['LangGraph', 'RAG', 'OCR', 'FastAPI']
  },
  AutoFin: {
    icon: 'i-chart', title: 'AutoFin', sub: '金融分析', kicker: 'MULTI-AGENT / FINANCE',
    desc: '面向金融与行业研究的多 Agent 分析平台：统一 LLM 编排、RAG、协作分析、结构化可视化与报告 / PPT 生成。',
    tags: ['Multi-Agent', 'RAG', 'Finance', 'Report']
  },
  'xupy6.github.io': {
    icon: 'i-terminal', title: 'This Site', sub: '个人主页', kicker: 'PERSONAL SITE / STATIC',
    desc: '纯静态个人主页与博客：记录项目、文章和实验，保持无构建、可读、可持续维护。',
    tags: ['HTML', 'CSS', 'JavaScript']
  }
}

const priorityRepos = ['anxun-video-security', 'vela', 'wumiao-werewolf', 'relation-slice', 'AutoFin', 'xupy6.github.io']

function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;')
}

function repoCard(repo, index) {
  const meta = repoMeta[repo.name] || {}
  const year = (repo.pushed_at || '').slice(0, 4)
  const kicker = meta.kicker || ((repo.language || 'PUBLIC REPO') + ' / GITHUB')
  const description = meta.desc || repo.description || '公开仓库，点击进入 GitHub 查看代码与说明。'
  const tags = (meta.tags || [repo.language, 'GitHub']).filter(Boolean).slice(0, 4)
  const stars = Number(repo.stargazers_count || 0)
  const starText = stars > 0 ? ' · ' + stars + ' stars' : ''
  return `
    <a class="project${index === 0 ? ' project-featured' : ''}" href="${escapeHtml(repo.html_url)}" target="_blank" rel="noreferrer">
      <div class="project-top">
        <span class="project-icon"><svg class="icon"><use href="#${meta.icon || 'i-terminal'}"></use></svg></span>
        <span class="project-arrow"><svg class="icon"><use href="#i-arrow"></use></svg></span>
      </div>
      <p class="project-kicker">${escapeHtml(kicker)} · ${escapeHtml(year)}</p>
      <h3>${escapeHtml(meta.title || repo.name)}${meta.sub ? ' <span>' + escapeHtml(meta.sub) + '</span>' : ''}</h3>
      <p class="project-desc">${escapeHtml(description)}</p>
      <div class="tags">${tags.map(tag => '<span>' + escapeHtml(tag) + '</span>').join('')}</div>
      <span class="project-repo"><svg class="icon"><use href="#i-github"></use></svg> ${escapeHtml(repo.full_name)}${starText}</span>
    </a>`
}

async function loadRepos() {
  if (!repoGrid || !repoStatus) return
  try {
    const cacheKey = 'xupy6-repos-v1'
    const raw = sessionStorage.getItem(cacheKey)
    if (raw) {
      const cached = JSON.parse(raw)
      if (cached.at && Date.now() - cached.at < 30 * 60 * 1000 && Array.isArray(cached.repos)) {
        renderRepos(cached.repos)
        return
      }
    }
    const response = await fetch('https://api.github.com/users/xupy6/repos?per_page=100&sort=pushed', {
      headers: { Accept: 'application/vnd.github+json' }
    })
    if (!response.ok) throw new Error('GitHub API ' + response.status)
    const repos = await response.json()
    if (!Array.isArray(repos)) throw new Error('Unexpected response')
    sessionStorage.setItem(cacheKey, JSON.stringify({ at: Date.now(), repos }))
    renderRepos(repos)
  } catch (error) {
    try {
      const fallback = await fetch('./data/repos.json', { cache: 'no-cache' })
      if (!fallback.ok) throw new Error('snapshot ' + fallback.status)
      const repos = await fallback.json()
      if (!Array.isArray(repos) || !repos.length) throw new Error('empty snapshot')
      renderRepos(repos)
      repoStatus.textContent = 'CACHED · GITHUB SNAPSHOT'
    } catch (fallbackError) {
      repoStatus.textContent = 'CURATED · API UNAVAILABLE'
      console.warn('GitHub repositories fallback:', error, fallbackError)
    }
  }
}

function renderRepos(repos) {
  const publicRepos = repos.filter(repo => !repo.fork && !repo.archived && repo.name !== 'xupy6')
  const byName = new Map(publicRepos.map(repo => [repo.name, repo]))
  const picked = priorityRepos.map(name => byName.get(name)).filter(Boolean)
  const rest = publicRepos
    .filter(repo => !priorityRepos.includes(repo.name))
    .sort((a, b) => String(b.pushed_at).localeCompare(String(a.pushed_at)))
  for (const repo of rest) {
    if (picked.length >= 6) break
    picked.push(repo)
  }
  if (!picked.length) throw new Error('No public repositories')
  repoGrid.innerHTML = picked.slice(0, 6).map(repoCard).join('')
  repoStatus.textContent = 'LIVE · GITHUB API · ' + picked.length + ' REPOS'
}

loadRepos()

/* ---------- daily frame ---------- */
const dailyImage = document.getElementById('dailyImage')
const dailyTitle = document.getElementById('dailyTitle')
const dailyDate = document.getElementById('dailyDate')
const dailyFallback = './assets/daily-fallback.svg'

if (dailyImage) {
  dailyImage.addEventListener('error', () => { dailyImage.src = dailyFallback })
  fetch('https://api.xygeng.cn/bing/', { headers: { Accept: 'application/json' } })
    .then(response => response.ok ? response.json() : Promise.reject(new Error('daily API ' + response.status)))
    .then(payload => {
      const data = payload && payload.data
      if (!data || !data.url) return
      dailyImage.src = data.url
      if (dailyTitle && data.title) dailyTitle.textContent = data.title
      if (dailyDate && data.time) dailyDate.textContent = 'BING / ' + data.time.slice(0, 4) + '.' + data.time.slice(4, 6) + '.' + data.time.slice(6, 8)
      dailyImage.alt = '每日一图：' + (data.title || 'Bing wallpaper')
    })
    .catch(() => {
      if (dailyTitle) dailyTitle.textContent = '每日一图 · Daily Frame'
      if (dailyDate) dailyDate.textContent = 'BING / OFFLINE FALLBACK'
    })
}

/* ---------- local music player ---------- */
const musicAudio = document.getElementById('musicAudio')
const musicToggle = document.getElementById('musicToggle')
const musicIcon = document.getElementById('musicIcon')
const musicTitle = document.getElementById('musicTitle')
const musicMeta = document.getElementById('musicMeta')
const musicIndex = document.getElementById('musicIndex')
const musicSource = document.getElementById('musicSource')
const musicProgress = document.getElementById('musicProgress')
const musicSeek = document.getElementById('musicSeek')
const musicTime = document.getElementById('musicTime')
const musicDisc = document.getElementById('musicDisc')
const musicPrev = document.getElementById('musicPrev')
const musicNext = document.getElementById('musicNext')

const fallbackTracks = [
  { title: '晴天', src: './music/1.mp3' },
  { title: '告白气球', src: './music/2.mp3' },
  { title: '凉城', src: './music/3.mp3' }
]
let tracks = fallbackTracks
let trackIndex = 0

function pad(n) { return String(Math.floor(n)).padStart(2, '0') }
function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return '00:00'
  return pad(seconds / 60) + ':' + pad(seconds % 60)
}
function setTrack(index, autoplay = false) {
  if (!tracks.length || !musicAudio) return
  trackIndex = (index + tracks.length) % tracks.length
  const track = tracks[trackIndex]
  musicAudio.src = track.src
  musicAudio.load()
  if (musicTitle) musicTitle.textContent = track.title
  if (musicMeta) musicMeta.textContent = (track.source === 'online' ? 'ONLINE / METING' : 'LOCAL / MP3') + ' · ' + pad(trackIndex + 1)
  if (musicIndex) musicIndex.textContent = pad(trackIndex + 1) + ' / ' + pad(tracks.length)
  if (musicProgress) musicProgress.style.width = '0%'
  if (musicTime) musicTime.textContent = '00:00'
  if (autoplay) playMusic()
}
function setPlaying(playing) {
  if (musicIcon) musicIcon.querySelector('use').setAttribute('href', playing ? '#i-pause' : '#i-play')
  if (musicToggle) musicToggle.setAttribute('aria-label', playing ? '暂停' : '播放')
  if (musicDisc) musicDisc.classList.toggle('is-playing', playing)
}
async function playMusic() {
  if (!musicAudio) return
  try {
    await musicAudio.play()
    setPlaying(true)
  } catch (error) {
    setPlaying(false)
    if (musicMeta) musicMeta.textContent = '音频不可用，请检查文件'
  }
}
function toggleMusic() {
  if (!musicAudio) return
  if (musicAudio.paused) playMusic()
  else { musicAudio.pause(); setPlaying(false) }
}
if (musicAudio) {
  musicAudio.volume = 0.7
  setTrack(0, false)
  async function loadTracks() {
    try {
      const response = await fetch('https://api.injahow.cn/meting/?type=playlist&id=3778678', { cache: 'no-cache' })
      if (!response.ok) throw new Error('meting ' + response.status)
      const data = await response.json()
      const online = (Array.isArray(data) ? data : [])
        .filter(track => track && track.name && track.url)
        .slice(0, 6)
        .map(track => ({ title: track.name, artist: track.artist || '', src: track.url, source: 'online', cover: track.pic || '' }))
      if (online.length) {
        tracks = online
        if (musicSource) musicSource.textContent = 'ONLINE / METING'
        setTrack(0, false)
        return
      }
    } catch (error) {
      // local archive remains the fallback
    }
    try {
      const response = await fetch('./music/tracks.json', { cache: 'no-cache' })
      if (!response.ok) throw new Error('tracks')
      const data = await response.json()
      if (Array.isArray(data) && data.length) {
        tracks = data.filter(track => track && track.title && track.src)
        if (musicSource) musicSource.textContent = 'LOCAL ARCHIVE'
        setTrack(0, false)
      }
    } catch (error) {}
  }
  loadTracks()
  musicAudio.addEventListener('timeupdate', () => {
    if (!musicAudio.duration) return
    const ratio = Math.min(100, (musicAudio.currentTime / musicAudio.duration) * 100)
    if (musicProgress) musicProgress.style.width = ratio + '%'
    if (musicTime) musicTime.textContent = formatTime(musicAudio.currentTime)
  })
  musicAudio.addEventListener('ended', () => setTrack(trackIndex + 1, true))
  musicAudio.addEventListener('pause', () => setPlaying(false))
  musicAudio.addEventListener('play', () => setPlaying(true))
}
if (musicToggle) musicToggle.addEventListener('click', toggleMusic)
if (musicPrev) musicPrev.addEventListener('click', () => setTrack(trackIndex - 1, true))
if (musicNext) musicNext.addEventListener('click', () => setTrack(trackIndex + 1, true))
if (musicSeek) musicSeek.addEventListener('click', event => {
  if (!musicAudio || !musicAudio.duration) return
  const rect = musicSeek.getBoundingClientRect()
  musicAudio.currentTime = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)) * musicAudio.duration
})

/* ---------- minimal GitHub contribution frame ---------- */
const contributionMap = document.getElementById('contributionMap')
async function loadContributions() {
  if (!contributionMap) return
  let payload = null
  try {
    const response = await fetch('https://github-contributions-api.jogruber.de/v4/xupy6?y=last')
    if (!response.ok) throw new Error('contributions ' + response.status)
    payload = await response.json()
  } catch (error) {
    try {
      const fallback = await fetch('./data/contributions.json', { cache: 'no-cache' })
      if (fallback.ok) payload = await fallback.json()
    } catch {}
  }
  const rows = payload && Array.isArray(payload.contributions) ? payload.contributions : []
  if (!rows.length) { return }
  contributionMap.innerHTML = rows.map(day => {
    const level = Math.max(0, Math.min(4, Number(day.level) || 0))
    return `<span class="heat-cell level-${level}" title="${escapeHtml(day.date)} · ${Number(day.count) || 0} contributions"></span>`
  }).join('')
  const total = payload.total?.lastYear ?? rows.reduce((sum, day) => sum + (Number(day.count) || 0), 0)
  contributionMap.setAttribute('aria-label', `xupy6 最近一年 GitHub 贡献 ${total} 次`)
}
loadContributions()

/* ---------- palette switcher ---------- */
const themeDots = [...document.querySelectorAll('.theme-dot')]
const savedTheme = (() => { try { return localStorage.getItem('xupy-theme') } catch { return null } })()
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme
  themeDots.forEach(dot => {
    const active = dot.dataset.theme === theme
    dot.classList.toggle('is-active', active)
    dot.setAttribute('aria-pressed', String(active))
  })
  try { localStorage.setItem('xupy-theme', theme) } catch {}
}
applyTheme(savedTheme || document.documentElement.dataset.theme || 'paper')
themeDots.forEach(dot => dot.addEventListener('click', () => applyTheme(dot.dataset.theme)))

/* ---------- typewriter code demo: type, then click RUN ---------- */
const lab = document.getElementById('lab')
const codeType = document.getElementById('codeType')
const codeOutput = document.getElementById('codeOutput')
const runDemoBtn = document.getElementById('runDemo')
const runLabel = document.getElementById('runLabel')
const codeCaret = document.querySelector('.code-caret')
const terminal = document.querySelector('.terminal')
const demoCode = `import { createAgent } from "./core/agent";

const agent = createAgent({
  tools: ["search", "read", "write"],
  memory: "local-first"
});

const result = await agent.run(
  "ship something useful"
);`
const demoOutput = `> run build
✓ 3 tools registered
✓ local memory attached
→ result: shipped
  0 bytes leave the device.`
let demoTimer = null
let typingStarted = false
let typingDone = false
let outputRun = false
let outputRunning = false

function setRunButton(label, disabled, ready = false) {
  if (!runDemoBtn) return
  if (runLabel) runLabel.textContent = label
  runDemoBtn.disabled = disabled
  runDemoBtn.classList.toggle('is-ready', ready)
}

function finishTyping() {
  if (!codeType) return
  codeType.textContent = demoCode
  typingDone = true
  if (codeCaret) codeCaret.style.display = 'none'
  setRunButton('RUN', false, true)
}

function startTyping(force = false) {
  if (!codeType || !codeOutput) return
  if (typingStarted && !force) return
  typingStarted = true
  typingDone = false
  outputRun = false
  outputRunning = false
  if (demoTimer) clearTimeout(demoTimer)
  codeOutput.innerHTML = ''
  codeOutput.classList.remove('is-run')
  terminal?.classList.remove('is-running')
  if (runDemoBtn) runDemoBtn.disabled = true
  setRunButton('TYPING…', true)
  if (codeCaret) codeCaret.style.display = 'inline-block'
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    finishTyping()
    return
  }
  let index = 0
  codeType.textContent = ''
  const type = () => {
    index += 1
    codeType.textContent = demoCode.slice(0, index)
    if (index < demoCode.length) {
      demoTimer = setTimeout(type, 12)
    } else {
      demoTimer = setTimeout(finishTyping, 260)
    }
  }
  demoTimer = setTimeout(type, 120)
}

function runOutput() {
  if (!typingDone || !codeOutput || outputRunning) return
  outputRunning = true
  outputRun = true
  codeOutput.innerHTML = ''
  codeOutput.classList.add('is-run')
  terminal?.classList.add('is-running')
  setRunButton('RUNNING…', true)
  const lines = demoOutput.split('\n')
  lines.forEach((line, i) => {
    setTimeout(() => {
      const span = document.createElement('span')
      let cls = 'output-line'
      if (line.startsWith('✓')) cls += ' is-ok'
      else if (line.startsWith('→')) cls += ' is-result'
      else if (line.startsWith('  ')) cls += ' is-muted'
      span.className = cls
      span.textContent = line || ' '
      codeOutput.appendChild(span)
      if (i === lines.length - 1) {
        setTimeout(() => {
          outputRunning = false
          terminal?.classList.remove('is-running')
          setRunButton('RUN AGAIN', false, true)
        }, 260)
      }
    }, i * 190)
  })
}

if (lab && codeType) {
  // Reliable auto-start: type once shortly after load, even before scrolling.
  demoTimer = setTimeout(() => startTyping(), 500)
  if ('IntersectionObserver' in window) {
    const labObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          startTyping()
          labObserver.disconnect()
        }
      })
    }, { threshold: 0.15 })
    labObserver.observe(lab)
  }
  if (runDemoBtn) runDemoBtn.addEventListener('click', () => {
    if (!typingDone) return
    runOutput()
  })
}
