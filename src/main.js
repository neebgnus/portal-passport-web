import './style.css'
import { PERSON, TABS, STAMPS, NODES } from './data.js'
import { VIEWS, ICONS, granted, total, LV } from './views.js'
import { sound, dataField, reticleCursor, decode } from './fx.js'
import { L2, L3L, L3C } from './irisdata.js'

/* ================================================================
   PORTAL LENS — 실제 시야 위에 떠 있는 관문권 화면
   단계 : boot → auth(생체 인증) → home(탭 4개) → detail(상세)
   ================================================================ */
const $ = (s) => document.querySelector(s)
const body = document.body
const setStage = (s) => (body.dataset.stage = s)
setStage('boot')

/* ----------------------------------------------------------------
   0. 부팅 : 렌즈 보정 → 중앙망 연결 → 고유 패턴 인증으로
   ---------------------------------------------------------------- */
const BOOT = [
  'PORTAL LENS  OS 26.3  ·  REPUBLIC OF KOREA',
  'OPTICAL CALIBRATION  ·  RETINAL LENS ........... OK',
  'RETINAL OVERLAY  ·  DEPTH 3 PLANES ............ OK',
  `GATEWAY MESH  ·  ${NODES.length} NODES ................... LINKED`,
  'IDENTITY KERNEL  ·  3-LAYER ACRYLIC SCHEMA .... READY',
  'UNIQUE PATTERN  ·  BIOMETRIC + MATERIAL ...... ARMED',
]
async function boot() {
  const box = document.getElementById('bootLines'), bar = document.getElementById('bootBar')
  for (let i = 0; i < BOOT.length; i++) {
    const line = document.createElement('div'); box.appendChild(line)
    await decode(line, BOOT[i], 260)
    bar.style.width = `${((i + 1) / BOOT.length) * 100}%`
  }
  await new Promise((r) => setTimeout(r, 380))
  if (body.dataset.stage === 'boot') setStage('auth')
}
boot()
addEventListener('pointerdown', () => { if (body.dataset.stage === 'boot') setStage('auth') }, { once: true })
dataField($('#field'))
reticleCursor($('#cursor'))

/* ----------------------------------------------------------------
   1. 50mm 화각 원근
   짧은 변 기준 화각 27° → CSS perspective = (짧은 변 / 2) / tan(13.5°)
   ---------------------------------------------------------------- */
const HALF_FOV = (13.5 * Math.PI) / 180
function setPerspective() {
  const short = Math.min(innerWidth, innerHeight)
  const p = short / 2 / Math.tan(HALF_FOV)
  document.documentElement.style.setProperty('--persp', `${p.toFixed(0)}px`)
  // 탭은 시야 양옆 가장자리에 두 개씩 → 가운데는 비워둔다
  const edgeX = Math.max(260, innerWidth / 2 - 150)
  document.documentElement.style.setProperty('--edge-x', `${edgeX.toFixed(0)}px`)
}
addEventListener('resize', setPerspective)
setPerspective()

/* ----------------------------------------------------------------
   2. 실제 시야 : 포탈 터미널 영상 (가로 = 16:9, 세로 = 9:16)
   ---------------------------------------------------------------- */
const bgvid = $('#bgvid')
body.dataset.src = 'video'
let bgOrient = ''
function setBgVideo() {
  const o = innerWidth >= innerHeight ? 'desktop' : 'mobile'
  if (o === bgOrient) return
  bgOrient = o
  bgvid.poster = `./lens/video/poster_${o}.jpg`
  bgvid.src = `./lens/video/portal_bg_${o}.mp4`
  bgvid.play().catch(() => {})
}
addEventListener('resize', setBgVideo)
setBgVideo()
addEventListener('pointerdown', () => { if (bgvid.paused) bgvid.play().catch(() => {}) })

/* ----------------------------------------------------------------
   3. 시계 : 지금 이 순간 + 300년 (한국 시간)
   ---------------------------------------------------------------- */
const pad = (n) => String(n).padStart(2, '0')
function tick() {
  const d = new Date()
  const k = new Date(d.getTime() + (d.getTimezoneOffset() + 540) * 60000)
  $('#clock').textContent =
    `${k.getFullYear() + 300}.${pad(k.getMonth() + 1)}.${pad(k.getDate())}  ` +
    `${pad(k.getHours())}:${pad(k.getMinutes())}:${pad(k.getSeconds())} KST`
}
setInterval(tick, 1000)
tick()

/* ----------------------------------------------------------------
   4. 인증 : 관문권 고유 패턴 스캔
   화면(또는 스페이스바)을 누르면 2.4초 동안 스캔 → 홍채 코드가 채워지면 인증
   ---------------------------------------------------------------- */
const SCAN = 3.2
const irisEl = $('#iris')
const irisProg = $('#irisProg')
const IRIS_CIRC = 2 * Math.PI * 96
irisProg.style.strokeDasharray = IRIS_CIRC
irisProg.style.strokeDashoffset = IRIS_CIRC

// 생체 신원 구조 : 관문권 2층(타원 생체선)과 3층(점 · 방사선 물질 패턴)을 그대로 사용
//  - 대기 : 3층 방사선이 바깥에 흩어져 천천히 떠다님, 2층은 희미한 윤곽
//  - 스캔 : 3층 선과 점이 제자리로 빨려 들어오고, 2층 타원선이 안쪽부터 그려짐
//  - 완료 : 패턴 전체가 빛나며 고정
const NS = 'http://www.w3.org/2000/svg'
const irisParts = { l2: [], l3: [], dots: [] }
;(function drawIris() {
  const g = $('#irisPattern')
  const add = (tag, attrs, parent = g) => {
    const el = document.createElementNS(NS, tag)
    for (const k in attrs) el.setAttribute(k, attrs[k])
    parent.appendChild(el); return el
  }
  const S = 3.35                                   // mm → 화면 단위
  let sd = 2166136261
  for (const c of PERSON.portalId) { sd ^= c.charCodeAt(0); sd = Math.imul(sd, 16777619) }
  sd >>>= 0
  const rnd = () => (sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0) / 4294967296
  const root = add('g', { mask: 'url(#irisFade)' })
  const g3 = add('g', { class: 'l3' }, root)
  const g2 = add('g', { class: 'l2', transform: `scale(${S})` }, root)
  L3L.forEach(([x1, y1, x2, y2, op]) => {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, r = Math.hypot(mx, my) || 1
    const el = add('line', { x1: x1 * S, y1: y1 * S, x2: x2 * S, y2: y2 * S, class: 'p3' }, g3)
    irisParts.l3.push({ el, ux: mx / r, uy: my / r, r, op, far: 60 + rnd() * 160, delay: (r / 50) * 0.35 + rnd() * 0.12, ph: rnd() * 6.28 })
  })
  L3C.forEach(([x, y, rr, op, fill]) => {
    const r = Math.hypot(x, y) || 1
    const el = add('circle', { cx: x * S, cy: y * S, r: rr * S * 0.9, class: fill ? 'p3d f' : 'p3d' }, g3)
    irisParts.dots.push({ el, ux: x / r, uy: y / r, r, op, far: 60 + rnd() * 160, delay: (r / 50) * 0.35 + rnd() * 0.12 + 0.05, ph: rnd() * 6.28 })
  })
  L2.forEach(([d, w, op], i) => {
    const el = add('path', { d, class: 'p2', 'stroke-width': (w * 1.6).toFixed(2), pathLength: 1 }, g2)
    const pts = d.match(/-?[\d.]+,-?[\d.]+/g).map((p) => p.split(',').map(Number))
    const r = Math.min(...pts.map(([x, y]) => Math.hypot(x, y)))
    irisParts.l2.push({ el, r, op })
  })
})()

const ease = (x) => 1 - Math.pow(1 - x, 3)
const clamp01 = (x) => Math.max(0, Math.min(1, x))
let idleT = 0
// p : 스캔 진행도 (0 = 대기, 1 = 완료)
function drawStructure(p, t = 0) {
  const fly = (s) => {
    const k = p === 0 ? 0 : ease(clamp01((p - s.delay * 0.55) / 0.42))
    const wob = p === 0 ? Math.sin(t * 0.8 + s.ph) * 6 : 0
    const off = (s.far + wob) * (1 - k)
    s.el.setAttribute('transform', `translate(${(s.ux * off).toFixed(1)} ${(s.uy * off).toFixed(1)})`)
    s.el.style.opacity = (p === 0 ? 0.28 : 0.25 + 0.75 * k) * s.op
  }
  irisParts.l3.forEach(fly)
  irisParts.dots.forEach(fly)
  irisParts.l2.forEach((s) => {
    const k = ease(clamp01((p - 0.12 - (s.r / 60) * 0.45) / 0.35))
    s.el.style.strokeDashoffset = 1 - k
    s.el.style.opacity = p === 0 ? 0.18 : 0.35 + 0.65 * k
  })
}
function idle(now) {
  if (scanStart === null) { idleT = now / 1000; drawStructure(0, idleT) }
  if (scanStart === null && (body.dataset.stage === 'boot' || body.dataset.stage === 'auth')) requestAnimationFrame(idle)
}
requestAnimationFrame(idle)
drawStructure(0)

// 홍채 코드 : 스캔하면서 왼쪽부터 채워지는 데이터 띠 (실제 홍채 인식의 'IrisCode' 개념)
const CODE_N = 64
$('#irisCode').innerHTML = Array.from({ length: CODE_N }, () => `<i></i>`).join('')
const codeBits = [...$('#irisCode').children]
const codePattern = codeBits.map((_, i) => ((Math.imul(i + 7, 2654435761) >>> 13) & 1) === 1)

let scanStart = null
function scanLoop(now) {
  const p = Math.min(1, (now - scanStart) / 1000 / SCAN)
  irisProg.style.strokeDashoffset = IRIS_CIRC * (1 - p)
  drawStructure(p)
  const n = Math.floor(p * CODE_N)
  if (n > (scanLoop.n || 0) && n % 4 === 0) sound.tick()
  scanLoop.n = n
  codeBits.forEach((b, i) => b.className = i < n ? (codePattern[i] ? 'on' : 'off') : '')
  $('#authMsg').innerHTML = `고유 패턴 스캔 중 · ${Math.round(p * 100)}%<br><span class="dim">SCANNING UNIQUE PATTERN</span>`
  if (p >= 1) return authSuccess()
  requestAnimationFrame(scanLoop)
}
function startScan() {
  if (body.dataset.stage !== 'auth' || scanStart !== null) return
  sound.scan()
  scanStart = performance.now()
  irisEl.classList.add('scanning')
  requestAnimationFrame(scanLoop)
}
function authSuccess() {
  irisEl.classList.remove('scanning')
  irisEl.classList.add('ok')
  setStage('verified')
  $('#authMsg').innerHTML = `<b>고유 패턴 일치 · 인증 완료</b><br><span class="dim">PATTERN MATCH 99.98% · PORTAL ID ${PERSON.portalId}</span>`
  if (navigator.vibrate) navigator.vibrate(60)
  sound.ok()
  decode($('#greetName'), PERSON.nameKr, 600)
  setTimeout(() => setStage('home'), 1900)
}
addEventListener('pointerdown', (e) => { if (!e.target.closest('button') && body.dataset.stage === 'auth') startScan() })
addEventListener('keydown', (e) => { if (e.code === 'Space') startScan() })

/* ----------------------------------------------------------------
   5. 홈 : 인사 + 탭 카드 4개 (곡면 위에 배치)
   ---------------------------------------------------------------- */
$('#greetName').textContent = PERSON.nameKr
$('#greetSub').textContent = `PORTAL ID ${PERSON.portalId} · ${LV.name} · ACCESS ${granted}/${total}`
document.documentElement.style.setProperty('--lv', LV.color)
$('#lvChip').textContent = LV.name

const tabsEl = $('#tabs')
tabsEl.innerHTML = TABS.map((t, i) => `
  <button class="tab glass" data-id="${t.id}" style="--i:${i}; --side:${i < 2 ? -1 : 1}; --row:${i % 2 ? 1 : -1}">
    <span class="tab-icon">${ICONS[t.id]}</span>
    <span class="tab-kr">${t.kr}</span>
    <span class="tab-en">${t.en}</span>
  </button>`).join('')
tabsEl.querySelectorAll('.tab').forEach((b) => {
  b.addEventListener('click', () => openDetail(b.dataset.id))
  b.addEventListener('pointerenter', () => sound.hover())
})

/* ----------------------------------------------------------------
   6. 상세 화면
   ---------------------------------------------------------------- */
function openDetail(id) {
  const tab = TABS.find((t) => t.id === id)
  $('#dTitle').innerHTML = `${tab.kr} <span class="dim mono-s">${tab.en}</span>`
  $('#dNav').innerHTML = TABS.map((t) =>
    `<button class="chip ${t.id === id ? 'on' : ''}" data-id="${t.id}">${t.kr}</button>`).join('')
  $('#dNav').querySelectorAll('.chip').forEach((c) => c.addEventListener('click', () => openDetail(c.dataset.id)))

  const view = VIEWS[id]
  const bodyEl = $('#dBody')
  bodyEl.innerHTML = view.html()
  bodyEl.dataset.view = id
  bodyEl.classList.remove('enter'); void bodyEl.offsetWidth; bodyEl.classList.add('enter')   // 애니메이션 재시작
  view.mount?.(bodyEl)
  bodyEl.querySelectorAll('[data-decode]').forEach((e, i) => setTimeout(() => decode(e, e.dataset.decode, 500), 120 + i * 70))
  if (body.dataset.stage !== 'detail') sound.open(); else sound.tick()
  setStage('detail')
}
$('#close').addEventListener('click', () => { setStage('home'); sound.close() })
addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return
  if ($('#lightbox').classList.contains('show')) return $('#lightbox').classList.remove('show')
  if (body.dataset.stage === 'detail') setStage('home')
})

const lb = $('#lightbox')
lb.addEventListener('click', () => lb.classList.remove('show'))

/* ----------------------------------------------------------------
   6-1. 소리 켜기 / 끄기
   ---------------------------------------------------------------- */
const sndBtn = $('#sndToggle')
if (innerWidth < 760) sndBtn.textContent = '♪ OFF'
sndBtn.addEventListener('click', () => {
  const on = sound.toggle()
  sndBtn.textContent = on ? 'SOUND ON' : 'SOUND OFF'
  if (innerWidth < 760) sndBtn.textContent = on ? '♪ ON' : '♪ OFF'
  sndBtn.classList.toggle('on', on)
  if (on) sound.ok()
})
