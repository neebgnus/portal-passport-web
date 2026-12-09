/* ================================================================
   실물 관문권 3D 뷰어
   65 × 95 mm · 투명 아크릴 3층 · 스테인리스 힌지
   - 드래그 : 회전 (관성)
   - 포인터 위치 : 2층 광학 필름의 색이 보는 각도에 따라 변함
   - 분해 : 세 층을 공중에 띄워 구조를 보여줌
   ================================================================ */

const LAYERS = [
  { no: '03', en: 'MATERIAL', kr: '고유 물질 패턴 · 접근 등급', img: './lens/layers/L3_{LV}.png' },
  { no: '02', en: 'BIOMETRIC', kr: '광학 생체 패턴 · PORTAL ID', holo: true },
  { no: '01', en: 'IDENTITY', kr: '국장 · 국가명 · 관문권 로고', img: './lens/layers/L1.png' },
]

// 깎인 모서리 (4mm / 65mm)
const C = (4 / 65) * 100, CY = (4 / 95) * 100
const OCT = `polygon(${C}% 0, ${100 - C}% 0, 100% ${CY}%, 100% ${100 - CY}%, ${100 - C}% 100%, ${C}% 100%, 0 ${100 - CY}%, 0 ${CY}%)`
const octPts = (w, h) => {
  const c = (4 / 65) * w
  return `${c},0 ${w - c},0 ${w},${c} ${w},${h - c} ${w - c},${h} ${c},${h} 0,${h - c} 0,${c}`
}

export function cardHTML(level = 1) {
  // 윗면 · 아랫면 모서리선 (옆면은 mountCard 에서 실제 크기로 만듦)
  const edges = () => [['0.3px', 1], ['calc(var(--T) * -1)', 0.75]].map(([z, o]) =>
    `<svg class="c3-edge" viewBox="-1 -1 67 97" style="--z:${z}; --o:${o}" preserveAspectRatio="none">
       <polygon points="${octPts(65, 95)}" /></svg>`).join('')
  const layers = LAYERS.map((L, i) => `
    <div class="c3-layer" data-i="${i}">
      <div class="c3-glass" style="clip-path:${OCT}"></div>
      ${L.holo
        ? `<div class="c3-holo"></div><img class="c3-img" src="./lens/layers/L2_text.png" alt="" draggable="false">`
        : `<img class="c3-img" src="${L.img.replace('{LV}', level)}" alt="" draggable="false">`}
      <div class="c3-sheen" style="clip-path:${OCT}"></div>
      <div class="c3-sides"></div>
      ${edges()}
      <div class="c3-tag"><i></i><b>${L.no}</b><span>${L.en}</span><em>${L.kr}</em></div>
    </div>`).join('')
  const rod = Array.from({ length: 8 }, (_, k) => `<i style="--k:${k}"></i>`).join('')
  return `
    <div class="c3-stage intro">
      <svg width="0" height="0" style="position:absolute">
        <defs><linearGradient id="c3prism" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#9FEFFF"/>
          <stop offset=".5" stop-color="#C9B8FF"/><stop offset=".65" stop-color="#FFE3F6"/><stop offset="1" stop-color="#fff"/>
        </linearGradient></defs>
      </svg>
      <div class="c3-card">
        ${layers}
        <div class="c3-rod"><div class="c3-rod-body">${rod}</div><div class="c3-tag rodtag"><i></i><b>—</b><span>HINGE</span><em>스테인리스 힌지 축</em></div></div>
      </div>
      <div class="c3-legend">
        <div><b>01</b><span>IDENTITY</span><em>국장 · 국가명</em></div>
        <div><b>02</b><span>BIOMETRIC</span><em>광학 생체 · ID</em></div>
        <div><b>03</b><span>MATERIAL</span><em>고유 물질 · 등급</em></div>
        <div><b>—</b><span>HINGE</span><em>스테인리스 축</em></div>
      </div>
      <div class="c3-hint">DRAG TO ROTATE</div>
    </div>`
}

export function mountCard(root) {
  const stage = root.querySelector('.c3-stage')
  const card = root.querySelector('.c3-card')
  // 아크릴 두께 : 판 두께 2.4mm (65mm 폭 기준 비율) · 깎인 모서리를 따라 옆면 8개
  function buildSides() {
    const w = card.offsetWidth, h = card.offsetHeight
    if (!w) return
    const T = (w * 2.4) / 65, c = (4 / 65) * w
    card.style.setProperty('--T', `${T.toFixed(2)}px`)
    card.style.setProperty('--t', `${(T + 1.2).toFixed(2)}px`)
    const P = [[c, 0], [w - c, 0], [w, c], [w, h - c], [w - c, h], [c, h], [0, h - c], [0, c]]
    const html = P.map((p, i) => {
      const q = P[(i + 1) % 8], len = Math.hypot(q[0] - p[0], q[1] - p[1])
      const ang = (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI
      const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2
      const lit = 0.55 + 0.45 * Math.max(0, -Math.sin((ang * Math.PI) / 180 - 0.6))   // 빛을 받는 면은 밝게
      return `<i style="left:${(mx - len / 2).toFixed(2)}px;top:${(my - T / 2).toFixed(2)}px;width:${len.toFixed(2)}px;height:${T.toFixed(2)}px;
        transform:translateZ(${(-T / 2).toFixed(2)}px) rotateZ(${ang.toFixed(2)}deg) rotateX(90deg);--l:${lit.toFixed(2)}"></i>`
    }).join('')
    root.querySelectorAll('.c3-sides').forEach((s) => (s.innerHTML = html))
  }
  buildSides()
  addEventListener('resize', buildSides)
  // 처음 열릴 때 세 장이 공중에서 내려와 겹쳐짐
  requestAnimationFrame(() => setTimeout(() => stage.classList.remove('intro'), 60))
  let rx = -8, ry = 18, vx = 0, vy = 0, drag = null, exploded = false, alive = true
  let base = { rx: -8, ry: 18 }
  const set = () => {
    card.style.setProperty('--rx', `${rx}deg`)
    card.style.setProperty('--ry', `${ry}deg`)
    // 보는 각도 → 광학 필름 위상
    const ph = ((ry % 360) + 360) % 360
    card.style.setProperty('--ph', (ph / 360 + rx / 180).toFixed(3))
  }
  stage.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY, rx, ry }
    stage.setPointerCapture(e.pointerId)
    stage.classList.add('grab')
  })
  stage.addEventListener('pointermove', (e) => {
    const b = stage.getBoundingClientRect()
    card.style.setProperty('--px', ((e.clientX - b.left) / b.width).toFixed(3))
    card.style.setProperty('--py', ((e.clientY - b.top) / b.height).toFixed(3))
    if (!drag) return
    const nx = drag.ry + (e.clientX - drag.x) * 0.45
    const ny = Math.max(-70, Math.min(70, drag.rx - (e.clientY - drag.y) * 0.35))
    vy = nx - ry; vx = ny - rx; ry = nx; rx = ny
    set()
  })
  const end = () => { drag = null; stage.classList.remove('grab') }
  stage.addEventListener('pointerup', end)
  stage.addEventListener('pointercancel', end)

  let t0 = performance.now()
  ;(function loop(now) {
    if (!alive || !root.isConnected) return
    if (!drag) {
      vx *= 0.92; vy *= 0.92
      rx += vx; ry += vy
      // 손을 떼면 기본 자세로 천천히 돌아오며 살짝 떠다님
      const t = (now - t0) / 1000
      const trx = base.rx + Math.sin(t * 0.7) * 3, tryy = base.ry + Math.sin(t * 0.45) * 6
      rx += (trx - rx) * 0.025; ry += (tryy - ry) * 0.025
      set()
    }
    requestAnimationFrame(loop)
  })(t0)

  return {
    explode(on) {
      exploded = on
      stage.classList.toggle('exploded', on)
      base = on ? { rx: -16, ry: 52 } : { rx: -8, ry: 18 }
    },
    get exploded() { return exploded },
    destroy() { alive = false },
  }
}
