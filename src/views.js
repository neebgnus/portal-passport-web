import { PERSON, NODES, RINGS, LEVELS, STAMPS } from './data.js'
import { cardHTML, mountCard } from './card3d.js'
import { stampSVG } from './stamp.js'
import { sound, decode } from './fx.js'

/* ================================================================
   각 탭의 화면을 만드는 함수들
   html : 화면 내용,  mount(el) : 화면이 붙은 뒤 실행 (클릭 등)
   ================================================================ */

/* ---------- 같은 번호 → 같은 모양 ---------- */
function hash(str) {
  let h = 2166136261
  for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) }
  return h >>> 0
}
function seeded(seed) {
  let s = seed >>> 0
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296
}

const diamond = (x, y, r) => `M${x},${y - r} L${x + r},${y} L${x},${y + r} L${x - r},${y} Z`

export const LV = LEVELS[PERSON.level - 1]
export const canGo = (n) => PERSON.level >= n[4]
export const granted = NODES.filter(canGo).length
export const total = NODES.length
const lvColor = (need) => LEVELS[need - 1].color

/* ================================================================
   홈 화면 탭 아이콘
   ================================================================ */
export const ICONS = {
  identity: `<svg viewBox="-20 -20 40 40">${[16, 12, 8, 4].map((r, i) =>
    `<ellipse rx="${r * 0.85}" ry="${r}" transform="rotate(${i * 25})"/>`).join('')}<rect x="-1.5" y="-1.5" width="3" height="3" class="f"/></svg>`,
  map: `<svg viewBox="-20 -20 40 40">
    <path d="M0,0 L-11,-9 M0,0 L12,-7 M0,0 L3,13 M-11,-9 L-16,4 M12,-7 L15,9"/>
    <path d="${diamond(0, 0, 3)}" class="f"/><path d="${diamond(-11, -9, 2)}" class="f"/>
    <path d="${diamond(12, -7, 2)}" class="f"/><path d="${diamond(3, 13, 2)}"/>
    <path d="${diamond(-16, 4, 2)}" class="f"/><path d="${diamond(15, 9, 2)}"/></svg>`,
  access: `<svg viewBox="-20 -20 40 40">
    <rect x="-15" y="-15" width="30" height="6" class="f"/><rect x="-15" y="-3" width="30" height="6" class="f"/>
    <rect x="-15" y="9" width="30" height="6" stroke-dasharray="2 3"/></svg>`,
  visa: `<svg viewBox="-20 -20 40 40">
    <path d="M-2,-14 L-16,-14 L-16,-2 M-16,2 L-16,14 L-2,14 M2,14 L16,14 L16,2 M16,-2 L16,-14 L2,-14"/>
    <path d="${diamond(0, -14, 2)}" class="f"/><path d="${diamond(0, 14, 2)}" class="f"/>
    <path d="${diamond(-16, 0, 2)}" class="f"/><path d="${diamond(16, 0, 2)}" class="f"/>
    <path d="M-9,-2 L9,-2 M-9,4 L4,4"/></svg>`,
}

/* ================================================================
   01 개인 정보 : 실물 관문권(3층 아크릴) + 신원 정보
   ================================================================ */
function mrz() {
  const l1 = `P<${PERSON.nation}${PERSON.nameEn.replace(' ', '<<')}`.padEnd(44, '<')
  const l2 = `${PERSON.portalId}<${PERSON.nation}${PERSON.birth.replaceAll('.', '').slice(2)}${PERSON.sex}`.padEnd(44, '<')
  return `${l1}\n${l2}`
}

let cardCtl = null
const identity = {
  html: () => `
    <div class="id-grid">
      <div class="id-card">
        ${cardHTML(PERSON.level)}
        <div class="id-ctrl">
          <button class="chip" id="explode">◇ 층 분해 · LAYERS</button>
          <span class="cap">PORTAL PASSPORT · 65 × 95 MM · 3 LAYER ACRYLIC</span>
        </div>
      </div>
      <div class="id-fields">
        <div class="lv-badge" style="--c:${LV.color}"><i></i>${LV.name}<span>${LV.kr}</span></div>
        <div class="big" data-decode="${PERSON.nameKr}">${PERSON.nameKr}</div>
        <div class="mono-m" data-decode="${PERSON.nameEn}">${PERSON.nameEn}</div>
        <dl>
          <dt>PORTAL ID</dt><dd class="accent" data-decode="${PERSON.portalId}">${PERSON.portalId}</dd>
          <dt>생년월일 · BIRTH</dt><dd>${PERSON.birth}</dd>
          <dt>성별 · SEX</dt><dd>${PERSON.sex}</dd>
          <dt>국적 · NATION</dt><dd>${PERSON.nation}</dd>
          <dt>발급일 · ISSUE</dt><dd>${PERSON.issue}</dd>
          <dt>만료일 · EXPIRY</dt><dd>${PERSON.expiry}</dd>
        </dl>
        <div class="verify">
          <div class="vrow"><span>01</span>IDENTITY<i></i><b>MATCH</b></div>
          <div class="vrow"><span>02</span>BIOMETRIC · PATTERN<i></i><b>MATCH</b></div>
          <div class="vrow"><span>03</span>MATERIAL<i></i><b>MATCH</b></div>
        </div>
      </div>
    </div>
    <pre class="mrz">${mrz().replaceAll('<', '&lt;')}</pre>`,
  mount(el) {
    cardCtl?.destroy()
    cardCtl = mountCard(el)
    const btn = el.querySelector('#explode')
    btn.addEventListener('click', () => {
      cardCtl.explode(!cardCtl.exploded)
      btn.classList.toggle('on', cardCtl.exploded)
      btn.textContent = cardCtl.exploded ? '◆ 층 결합 · ASSEMBLE' : '◇ 층 분해 · LAYERS'
      sound.open()
    })
    el.querySelectorAll('.vrow').forEach((r, i) => setTimeout(() => r.classList.add('on'), 500 + i * 260))
  },
}

/* ================================================================
   02 지도 : 서울을 중심으로 '연결 단계'로 그린 관문 연결망
   고리 = 권역 (서울 생활권 → 국내 도시 → 해외 → 특수구역)
   관문을 누르면 상세 정보와 접근 가능 여부만 표시 (이동 기능 없음)
   ================================================================ */
const RR = [0, 120, 238, 352, 452]
const RCOL = ['#0B1422', '#00A6C8', '#00A6C8', '#3D5BFF', '#D63AC8']
const FS = [[0, 0], [16, 0], [16, 12], [18, 13], [18, 13]]
const polar = (r, deg) => { const a = ((deg - 90) * Math.PI) / 180; return [r * Math.cos(a), r * Math.sin(a), a] }
function mapSVG() {
  const r = seeded(2326)
  const st = (o) => `style="${Object.entries(o).map(([k, v]) => `${k}:${v}`).join(';')}"`
  let bg = '', ticks = '', rings = '', routes = '', nodes = '', labels = ''
  // 배경 : 점 달린 방사선 (3층 물질 그래픽)
  for (let k = 0; k < 150; k++) {
    const a = (2 * Math.PI * k) / 150 + (r() - 0.5) * 0.04, r0 = 120 + r() * 360, r1 = r0 + 14 + r() * 44, op = 0.06 + r() * 0.18
    bg += `<line x1="${(r0 * Math.cos(a)).toFixed(1)}" y1="${(r0 * Math.sin(a)).toFixed(1)}" x2="${(r1 * Math.cos(a)).toFixed(1)}" y2="${(r1 * Math.sin(a)).toFixed(1)}" ${st({ stroke: '#3FA9CF', 'stroke-width': 0.8, opacity: op.toFixed(2) })}/>`
    if (r() < 0.4) bg += `<circle cx="${(r0 * Math.cos(a)).toFixed(1)}" cy="${(r0 * Math.sin(a)).toFixed(1)}" r="1.5" ${st({ fill: '#3FA9CF', opacity: (op * 1.6).toFixed(2) })}/>`
  }
  // 바깥 방위 눈금 (5° 간격, 30° 마다 길게)
  for (let d = 0; d < 360; d += 5) {
    const L = d % 30 === 0 ? 14 : 6, [x0, y0] = polar(492, d), [x1, y1] = polar(492 + L, d)
    ticks += `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" ${st({ stroke: '#0B1422', 'stroke-width': d % 30 ? 0.6 : 1, opacity: d % 30 ? 0.25 : 0.5 })}/>`
  }
  ;[['N', 0], ['E', 90], ['S', 180], ['W', 270]].forEach(([t, d]) => {
    const [x, y] = polar(522, d)
    ticks += `<text x="${x.toFixed(1)}" y="${(y + 5).toFixed(1)}" class="mtick" ${st({ 'text-anchor': 'middle', fill: '#0B1422', opacity: 0.55 })}>${t}</text>`
  })
  // 권역 고리 (2층 광학 그래픽)
  RINGS.forEach((G) => {
    const R = RR[G.ring], acc = NODES.some((n) => n[2] === G.ring && canGo(n)), col = RCOL[G.ring]
    rings += `<g data-r="${G.ring}"><circle r="${R}" class="ring" ${st({ stroke: acc ? 'url(#mOpt)' : col, 'stroke-width': acc ? 1.8 : 1.1, opacity: acc ? 0.85 : 0.45, 'stroke-dasharray': acc ? 'none' : '3 7' })}/>
      <circle r="${R + 8}" ${st({ stroke: col, 'stroke-width': 0.6, opacity: 0.3, 'stroke-dasharray': '1 6' })}/></g>`
  })
  rings += `<ellipse rx="160" ry="190" transform="rotate(-28.5)" class="orbit" ${st({ stroke: 'url(#mOpt)', 'stroke-width': 1, opacity: 0.45, 'stroke-dasharray': '80 20' })}/>`
  rings += `<ellipse rx="370" ry="340" transform="rotate(-28.5)" class="orbit o2" ${st({ stroke: 'url(#mOpt)', 'stroke-width': 0.8, opacity: 0.35, 'stroke-dasharray': '140 40 10 30' })}/>`
  NODES.forEach((n, i) => {
    const [code, kr, ring, ang, need] = n
    const acc = canGo(n), col = lvColor(need)
    const [x, y, a] = polar(RR[ring], ang)
    const rs = ring === 1 ? 30 : RR[ring - 1], x0 = rs * Math.cos(a), y0 = rs * Math.sin(a)
    routes += `<g data-r="${ring}" data-i="${i}"><line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="route ${acc ? 'open' : 'shut'}" pathLength="1"
      ${st({ stroke: col, 'stroke-width': acc ? 1.2 : 0.7, opacity: acc ? 0.75 : 0.3, '--d': `${ring * 0.2}s` })}/>
      ${acc && ring > 1 ? [0.4, 0.75].map((f) => `<circle cx="${(x0 + (x - x0) * f).toFixed(1)}" cy="${(y0 + (y - y0) * f).toFixed(1)}" r="1.8" class="pulse" ${st({ fill: col, '--d': `${ring * 0.2 + f}s` })}/>`).join('') : ''}</g>`
    const s = [0, 6, 7, 8.5, 9.5][ring]
    nodes += `<g data-r="${ring}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${s + 9}" class="halo" data-i="${i}" ${st({ stroke: col })}/>
      <path d="${diamond(+x.toFixed(1), +y.toFixed(1), s)}" class="mnode" data-i="${i}" ${st({ fill: acc ? col : '#F6F9FD', stroke: col, 'stroke-width': 1.5, '--d': `${ring * 0.2 + 0.15}s`, color: col })}/></g>`
    // 글자 : 노드 바깥쪽
    const off = ring === 4 ? 24 : 16
    let lx = x + off * Math.cos(a), ly = y + off * Math.sin(a), dy = 4
    let anc = Math.cos(a) > 0.3 ? 'start' : Math.cos(a) < -0.3 ? 'end' : 'middle'
    if (anc === 'middle') dy = Math.sin(a) > 0 ? FS[ring][0] - 2 : -FS[ring][1] - (FS[ring][1] ? 6 : 2)
    if (ring === 4 && Math.abs(Math.cos(a)) > 0.6) { lx = x; ly = y + 16; anc = 'middle'; dy = 12 }
    labels += `<g data-r="${ring}" data-i="${i}" class="lbl"><text x="${lx.toFixed(1)}" y="${(ly + dy).toFixed(1)}" class="mcode" ${st({ 'text-anchor': anc, 'font-size': FS[ring][0] + 'px', fill: acc ? '#0B1422' : '#8D97A8' })}>${code}</text>
      ${FS[ring][1] ? `<text x="${lx.toFixed(1)}" y="${(ly + dy + FS[ring][1] + 3).toFixed(1)}" class="mkr" ${st({ 'text-anchor': anc, 'font-size': FS[ring][1] + 'px', fill: acc ? col : '#A0A9B8' })}>${kr}</text>` : ''}</g>`
  })
  const core = `<circle r="120" ${st({ fill: 'url(#mCore)', stroke: 'none' })}/>`
  const sel = `<g class="here"><circle r="34"/><circle r="34" class="ping"/></g><circle r="26" ${st({ fill: '#FFFFFF', stroke: '#0B1422', 'stroke-width': 1.8 })}/>
    <circle r="21" ${st({ stroke: '#0B1422', 'stroke-width': 0.6, opacity: 0.7 })}/>
    <path d="${diamond(0, 0, 8)}" ${st({ fill: '#0B1422', stroke: 'none' })}/>
    <text y="46" class="mcode" ${st({ 'text-anchor': 'middle', 'font-size': '15px', fill: '#0B1422' })}>SEL</text>
    <text y="60" class="mkr" ${st({ 'text-anchor': 'middle', 'font-size': '10.5px', fill: '#4A5568' })}>서울 중앙 · 거주지</text>`
  return `<svg viewBox="-560 -560 1120 1120" class="pmap" data-f="0">
    <defs>
      <linearGradient id="mOpt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5FE0FF"/><stop offset="0.5" stop-color="#6F8DFF"/><stop offset="1" stop-color="#A47CFF"/></linearGradient>
      <radialGradient id="mCore"><stop offset="0" stop-color="#6F8DFF" stop-opacity="0.22"/><stop offset="1" stop-color="#6F8DFF" stop-opacity="0"/></radialGradient>
    </defs>
    <g class="bg">${bg}</g><g class="ticks">${ticks}</g>${core}<g class="rings">${rings}</g>
    <g class="routes">${routes}</g><g class="nodes">${nodes}</g><g class="labels">${labels}</g>${sel}</svg>`
}

const ringStat = (ring) => {
  const list = NODES.filter((n) => n[2] === ring)
  return [list.filter(canGo).length, list.length]
}

const map = {
  html: () => `
    <div class="map-wrap">
      <div class="map-stage">
        ${mapSVG()}
        <div class="map-tip"></div>
      </div>
      <div class="map-side">
        <div class="map-filter">
          <button class="mf on" data-f="0"><b>전체</b><span>${granted}/${total}</span></button>
          ${RINGS.map((G) => { const [o, t] = ringStat(G.ring); return `<button class="mf" data-f="${G.ring}" style="--c:${RCOL[G.ring]}"><b>${G.kr}</b><span>${o}/${t}</span></button>` }).join('')}
        </div>
        <div class="map-info" id="mapInfo">
          <div class="mi-empty">관문을 눌러 상세 정보 표시<br><span class="dim mono-s">TAP A PORTAL FOR DETAILS</span></div>
        </div>
        <div class="map-legend">
          ${LEVELS.map((L) => `<div class="legend"><svg viewBox="-3 -3 6 6"><path d="${diamond(0, 0, 2.4)}" style="fill:${L.color};stroke:${L.color}"/></svg><b style="color:${L.color}">${L.name}</b><span class="dim">${L.desc}</span></div>`).join('')}
          <div class="legend"><svg viewBox="-3 -3 6 6"><path d="${diamond(0, 0, 2.4)}" class="f"/></svg> 접근 가능 <svg viewBox="-3 -3 6 6" style="margin-left:12px"><path d="${diamond(0, 0, 2.4)}"/></svg> 접근 불가</div>
        </div>
      </div>
    </div>`,
  mount(el) {
    const svg = el.querySelector('.pmap'), info = el.querySelector('#mapInfo'), tip = el.querySelector('.map-tip')
    const stage = el.querySelector('.map-stage')
    // 권역 필터
    el.querySelectorAll('.mf').forEach((b) => b.addEventListener('click', () => {
      el.querySelectorAll('.mf').forEach((x) => x.classList.toggle('on', x === b))
      svg.dataset.f = b.dataset.f; sound.tick()
    }))
    // 마우스를 올리면 이름 표시
    el.querySelectorAll('.mnode').forEach((nd) => {
      const n = NODES[+nd.dataset.i]
      nd.addEventListener('pointerenter', () => {
        tip.innerHTML = `<b>${n[0]}</b> ${n[1]} <i style="--c:${canGo(n) ? lvColor(n[4]) : '#8D97A8'}">${canGo(n) ? '접근 가능' : '접근 불가'}</i>`
        tip.classList.add('on')
      })
      nd.addEventListener('pointermove', (e) => {
        const b = stage.getBoundingClientRect()
        tip.style.transform = `translate(${e.clientX - b.left + 14}px, ${e.clientY - b.top - 34}px)`
      })
      nd.addEventListener('pointerleave', () => tip.classList.remove('on'))
      nd.addEventListener('click', () => select(+nd.dataset.i))
    })
    function select(i) {
      const n = NODES[i], [code, kr, ring, , need] = n, L = LEVELS[need - 1], acc = canGo(n), G = RINGS[ring - 1]
      svg.querySelectorAll('.sel').forEach((x) => x.classList.remove('sel'))
      svg.querySelectorAll(`[data-i="${i}"]`).forEach((x) => x.classList.add('sel'))
      sound.tick()
      const steps = RINGS.map((g) => `<i class="${g.ring <= ring ? 'on' : ''}" style="--c:${RCOL[g.ring]}"></i>`).join('')
      info.innerHTML = `
        <div class="mi-head">
          <div class="mi-code" data-decode="${code}">${code}</div>
          <div class="mi-name">${kr}<span class="dim mono-s">${G.en}</span></div>
        </div>
        <dl class="mi-dl">
          <dt>권역 · REGION</dt><dd>${G.kr}</dd>
          <dt>연결 단계 · TIER</dt><dd><span class="mi-steps">${steps}</span> ${ring} / 4</dd>
          <dt>필요 등급 · REQUIRED</dt><dd style="color:${L.color}">◆ ${L.name}</dd>
          <dt>보유 등급 · HOLDER</dt><dd style="color:${LV.color}">◆ ${LV.name}</dd>
        </dl>
        <div class="verdict ${acc ? 'ok' : 'no'}" style="--c:${acc ? L.color : '#8D97A8'}">
          <i></i><b>${acc ? 'ACCESS GRANTED' : 'ACCESS DENIED'}</b><span>${acc ? '접근 가능' : `접근 불가 · ${L.name} 등급 이상 필요`}</span>
        </div>`
      const c = info.querySelector('.mi-code'); decode(c, code, 420)
    }
  },
}

/* ================================================================
   03 접근 권한 : 등급 3단계 · 권역별 개방 현황
   ================================================================ */
function coverage() {
  // 권역별 개방 비율을 동심원 호로
  let s = ''
  RINGS.forEach((G, k) => {
    const [o, t] = ringStat(G.ring), R = 20 + k * 13, C = 2 * Math.PI * R
    s += `<circle r="${R}" style="stroke:${RCOL[G.ring]};opacity:.18;stroke-width:6"/>
      <circle r="${R}" class="cov" style="stroke:${RCOL[G.ring]};stroke-width:6;stroke-dasharray:${(C * o / t).toFixed(1)} ${C.toFixed(1)};--C:${C.toFixed(1)};--d:${k * 0.12}s" transform="rotate(-90)"/>`
  })
  return `<svg viewBox="-66 -66 132 132" class="covsvg">${s}<path d="${diamond(0, 0, 5)}" style="fill:#0B1422;stroke:none"/></svg>`
}
const access = {
  html: () => {
    const meter = LEVELS.map((L) => `<i class="${L.id <= PERSON.level ? 'on' : ''}" style="--c:${L.color}"><span>${L.name}</span></i>`).join('')
    const bars = RINGS.map((G) => {
      const [o, t] = ringStat(G.ring)
      return `<div class="rbar" style="--c:${RCOL[G.ring]};--p:${o / t}"><span>${G.kr}<em>${G.en}</em></span><b><i></i></b><span class="mono-m">${o}/${t}</span></div>`
    }).join('')
    const tiers = LEVELS.map((L) => {
      const list = NODES.filter((n) => n[4] === L.id)
      const ok = list.filter(canGo).length
      const groups = RINGS.map((G) => {
        const sub = list.filter((n) => n[2] === G.ring)
        if (!sub.length) return ''
        return `<div class="tg"><div class="tg-h">${G.kr} <span class="dim">${G.en}</span></div><ul>${sub.map((n) => {
          const acc = canGo(n)
          return `<li class="${acc ? 'open' : 'shut'}"><svg viewBox="-3 -3 6 6"><path d="${diamond(0, 0, 2.2)}" style="stroke:${L.color};fill:${acc ? L.color : 'none'}"/></svg><span class="code">${n[0]}</span><span>${n[1]}</span></li>`
        }).join('')}</ul></div>`
      }).join('')
      return `
        <div class="tier ${PERSON.level >= L.id ? 'own' : ''}" style="--c:${L.color}">
          <div class="tier-h"><span><b>${L.name}</b> <span class="dim">${L.kr}</span></span><span class="mono-m">${ok}/${list.length}</span></div>
          <div class="tier-d dim">${L.desc}</div>
          ${groups}
        </div>`
    }).join('')
    return `
      <div class="acc-top">
        <div class="acc-level">
          <div class="dim mono-s">ACCESS LEVEL</div>
          <div class="big" style="color:${LV.color}" data-decode="${LV.name}">${LV.name}</div>
          <div class="meter">${meter}</div>
        </div>
        <div class="acc-cov">${coverage()}
          <div><div class="dim mono-s">PORTALS OPEN</div><div class="big">${granted}<span class="dim">/${total}</span></div></div>
        </div>
        <div class="acc-bars">${bars}</div>
      </div>
      <div class="tiers">${tiers}</div>`
  },
}

/* ================================================================
   04 사증란 : 출입국 스탬프 기록
   ================================================================ */
const visa = {
  html: () => {
    const column = (dirs, kr, en, icon) => {
      const list = STAMPS.filter((s) => dirs.includes(s.dir))
      const items = list.map((s, i) => `
        <figure class="stamp" style="--d:${Math.min(i, 8) * 0.07}s" data-k="${STAMPS.indexOf(s)}">
          ${stampSVG(s, PERSON.level)}
          <figcaption><span>${s.kind}</span><span class="dim">${s.date} · ${s.time} · ${s.portal}</span></figcaption>
        </figure>`).join('')
      return `
        <section class="visa-col">
          <div class="visa-h">
            <span class="visa-icon">${icon}</span>
            <span>${kr} <span class="dim mono-s">${en}</span></span>
            <span class="mono-m">${String(list.length).padStart(2, '0')}</span>
          </div>
          ${items || '<p class="dim">기록 없음</p>'}
        </section>`
    }
    const inIcon = `<svg viewBox="-20 -14 40 28"><path d="M-12,-12 L8,-12 L14,-6 L14,6 L8,12 L-12,12 L-18,6 L-18,-6 Z"/><ellipse cx="-2" cy="0" rx="5" ry="9"/></svg>`
    const outIcon = `<svg viewBox="-20 -14 40 28"><path d="M-18,-12 L8,-12 L18,0 L8,12 L-18,12 L-12,0 Z"/><ellipse cx="0" cy="0" rx="5" ry="9"/></svg>`
    const domIcon = `<svg viewBox="-20 -14 40 28"><path d="M-12,-12 L12,-12 L19,0 L12,12 L-12,12 L-19,0 Z"/><ellipse cx="0" cy="0" rx="5" ry="9"/></svg>`
    const countries = new Set(STAMPS.filter((s) => s.dir !== 'dom').map((s) => s.route.split('→').map((x) => x.trim()).find((c) => c !== 'SEL')))
    const cnt = (d) => STAMPS.filter((s) => s.dir === d).length
    const stat = (k, e, v) => `<div class="vs"><span class="dim mono-s">${e}</span><b data-decode="${v}">${v}</b><span>${k}</span></div>`
    return `
      <div class="visa-stats">
        ${stat('방문 도시', 'CITIES', String(countries.size).padStart(2, '0'))}
        ${stat('입국', 'ENTRY', String(cnt('in')).padStart(2, '0'))}
        ${stat('출국', 'EXIT', String(cnt('out')).padStart(2, '0'))}
        ${stat('국내 이동', 'TRANSIT', String(cnt('dom')).padStart(2, '0'))}
        <div class="vs-cities">${[...countries].map((c) => `<span>${c}</span>`).join('')}</div>
      </div>
      <div class="visa-split">
        ${column(['in'], '입국', 'ENTRY', inIcon)}
        <div class="visa-divider"></div>
        ${column(['out'], '출국', 'EXIT', outIcon)}
      </div>
      <div class="visa-dom">
        ${column(['dom'], '국내 이동', 'TRANSIT', domIcon)}
      </div>`
  },
  mount(el) {
    const lb = document.getElementById('lightbox')
    el.querySelectorAll('.stamp').forEach((f) => {
      f.addEventListener('click', () => {
        lb.querySelector('.lb-body').innerHTML = stampSVG(STAMPS[+f.dataset.k], PERSON.level)
        lb.classList.add('show'); sound.tick()
      })
    })
  },
}

export const VIEWS = { identity, map, access, visa }
