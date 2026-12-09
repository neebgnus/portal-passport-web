/* ================================================================
   효과 모음
   1. 소리 : 작은 신시사이저 (파일 없이 WebAudio 로 생성)
   2. 데이터 장 : 시야 가장자리를 떠도는 점과 선 (3층 물질 그래픽)
   4. 커서 : 마름모 조준점
   5. 글자 해독 효과
   ================================================================ */

/* ---------- 1. 소리 ---------- */
let ac = null, master = null
export const sound = {
  on: false,
  init() {
    if (ac) return
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)()
      master = ac.createGain(); master.gain.value = 0.18; master.connect(ac.destination)
    } catch { ac = null }
  },
  toggle() { this.init(); this.on = !this.on; if (ac?.state === 'suspended') ac.resume(); return this.on },
  tone(f = 880, d = 0.08, type = 'sine', v = 0.5, slide = 0) {
    if (!this.on || !ac) return
    const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain()
    o.type = type; o.frequency.setValueAtTime(f, t)
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + d)
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d)
    o.connect(g).connect(master); o.start(t); o.stop(t + d + 0.02)
  },
  tick() { this.tone(1800, 0.03, 'square', 0.12) },
  hover() { this.tone(1320, 0.05, 'sine', 0.18) },
  open() { this.tone(520, 0.12, 'triangle', 0.4, 1.6); setTimeout(() => this.tone(990, 0.1, 'sine', 0.25), 70) },
  close() { this.tone(700, 0.12, 'triangle', 0.3, 0.6) },
  ok() { [660, 880, 1320].forEach((f, i) => setTimeout(() => this.tone(f, 0.16, 'sine', 0.35), i * 90)) },
  scan() { this.tone(220, 2.4, 'sine', 0.15, 3) },
}

/* ---------- 2. 데이터 장 ---------- */
export function dataField(canvas) {
  const ctx = canvas.getContext('2d')
  let W, H, dpr, parts = [], mx = 0.5, my = 0.5, alive = true
  const N = 90
  function size() {
    dpr = Math.min(2, devicePixelRatio || 1)
    W = canvas.width = innerWidth * dpr; H = canvas.height = innerHeight * dpr
    canvas.style.width = innerWidth + 'px'; canvas.style.height = innerHeight + 'px'
  }
  function spawn(p = {}) {
    const a = Math.random() * Math.PI * 2
    const r = 0.42 + Math.random() * 0.5
    return Object.assign(p, { a, r, v: 0.0004 + Math.random() * 0.0012, len: 0.02 + Math.random() * 0.06, w: Math.random() < 0.3 ? 1.6 : 0.8, o: 0, big: Math.random() < 0.35 })
  }
  size(); addEventListener('resize', size)
  for (let i = 0; i < N; i++) parts.push(spawn())
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth; my = e.clientY / innerHeight })
  ;(function loop() {
    if (!alive) return
    ctx.clearRect(0, 0, W, H)
    const cx = W * (0.5 + (mx - 0.5) * 0.04), cy = H * (0.5 + (my - 0.5) * 0.04), R = Math.hypot(W, H) * 0.5
    for (const p of parts) {
      p.r -= p.v                      // 중심(시선)을 향해 천천히 모여듦
      p.o = Math.min(1, p.o + 0.01)
      if (p.r < 0.3) spawn(p)
      const fade = Math.min(1, (p.r - 0.3) / 0.12) * p.o
      const x0 = cx + Math.cos(p.a) * p.r * R, y0 = cy + Math.sin(p.a) * p.r * R
      const x1 = cx + Math.cos(p.a) * (p.r + p.len) * R, y1 = cy + Math.sin(p.a) * (p.r + p.len) * R
      ctx.strokeStyle = `rgba(190,240,255,${0.32 * fade})`; ctx.lineWidth = p.w * dpr
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke()
      if (p.big) { ctx.fillStyle = `rgba(120,225,250,${0.6 * fade})`; ctx.beginPath(); ctx.arc(x0, y0, 1.8 * dpr, 0, 7); ctx.fill() }
    }
    requestAnimationFrame(loop)
  })()
  return { stop() { alive = false } }
}

/* ---------- 4. 커서 ---------- */
export function reticleCursor(el) {
  if (!matchMedia('(pointer: fine)').matches) return
  document.documentElement.classList.add('has-cursor')
  let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y
  addEventListener('pointermove', (e) => {
    tx = e.clientX; ty = e.clientY
    const hot = e.target.closest?.('button, .tab, .stamp, .mnode, .c3-stage')
    el.classList.toggle('hot', !!hot)
  })
  addEventListener('pointerdown', () => el.classList.add('press'))
  addEventListener('pointerup', () => el.classList.remove('press'))
  ;(function loop() {
    x += (tx - x) * 0.35; y += (ty - y) * 0.35
    el.style.transform = `translate3d(${x}px,${y}px,0)`
    requestAnimationFrame(loop)
  })()
}

/* ---------- 5. 글자 해독 ---------- */
const GLYPHS = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789◇◆·/+'
export function decode(el, text, ms = 700) {
  const t0 = performance.now()
  return new Promise((done) => {
    ;(function f(now) {
      const p = Math.min(1, (now - t0) / ms)
      const n = Math.floor(p * text.length)
      el.textContent = text.slice(0, n) + Array.from(text.slice(n), (c) => (c === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join('')
      if (p < 1) requestAnimationFrame(f); else { el.textContent = text; done() }
    })(t0)
  })
}
