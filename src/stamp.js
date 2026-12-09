/* ================================================================
   출입국 스탬프 (디자이너 원본 AI 파일 기반)
   - src/stamps/*.svg : 스탬프.ai 에서 그대로 옮긴 원본
   - 바뀌는 것은 두 가지뿐
       1) 색 : 소지자 접근 등급색 (국내 이동은 남색 고정, 비상인증은 적색)
       2) 출발지 · 도착지 · 날짜 · 시각 글자
   ================================================================ */
import entryTpl from './stamps/entry.svg?raw'
import exitTpl from './stamps/exit.svg?raw'
import domesticTpl from './stamps/domestic.svg?raw'
import { GLYPH } from './stamps/glyphs.js'

// 입국 = 등급색 · 출국 = 같은 색의 짙은 톤
export const LEVEL_COLOR = { 1: '#00A6C8', 2: '#3D5BFF', 3: '#D63AC8' }
export const EXIT_COLOR = { 1: '#00708A', 2: '#1F2FA8', 3: '#8E1E86' }
const OFF_COLOR = '#D22C46'
const INK = '#0B1422'

// 원본 아트보드(450 × 255) 기준 글자 위치 : AI 원본에서 측정
//  코드 45pt · 시각 22.5pt · 날짜 19.5pt (KoPub 돋움 Medium), 자간 1.5 / 1.1
const LAYOUT = {
  entry: { L: 52.5, R: 397.5, cx: 225.5 },
  exit: { L: 72, R: 384, cx: 230 },
  domestic: { L: 64.5, R: 385.5, cx: 225.5 },
}
const TPL = { entry: entryTpl, exit: exitTpl, domestic: domesticTpl }
const KIND = { in: 'entry', off: 'entry', out: 'exit', dom: 'domestic' }

let uid = 0
const adv = (s, size, ls) => [...s].reduce((w, c) => w + (GLYPH[c]?.[0] ?? 500) * size / 1000, 0) + ls * (s.length - 1)
// 글꼴을 불러오지 않고 글리프 윤곽으로 직접 그림 → AI 원본과 같은 모양
function G(s, x, y, size, ls, anchor = 'start') {
  const w = adv(s, size, ls)
  if (anchor === 'end') x -= w
  if (anchor === 'middle') x -= (w + ls) / 2
  const k = size / 1000
  let out = ''
  for (const c of s) {
    const g = GLYPH[c]
    if (g) { if (g[1]) out += `<path transform="matrix(${k},0,0,${-k},${x.toFixed(3)},${y})" d="${g[1]}"/>`; x += g[0] * k + ls }
    else x += size * 0.5 + ls
  }
  return out
}

/**
 * @param {{dir:'in'|'out'|'off'|'dom', route:string, date:string, time:string}} s
 * @param {number} level 1~3
 */
export function stampSVG(s, level = 1) {
  const kind = KIND[s.dir] || 'entry'
  const P = LAYOUT[kind]
  const col = s.dir === 'off' ? OFF_COLOR : s.dir === 'out' ? EXIT_COLOR[level] || EXIT_COLOR[1] : LEVEL_COLOR[level] || LEVEL_COLOR[1]
  const [a, b] = s.route.split('→').map((x) => x.trim())
  const text = `<g fill="${INK}">${G(a, P.L, 87.002, 45, 1.5)}${G(b, P.R, 214.502, 45, 1.5, 'end')}${G(s.date, P.L, 213.001, 19.5, 1.1)}${G(s.time, P.cx, 135.001, 22.5, 1.1, 'middle')}</g>`
  // 한 화면에 여러 스탬프가 있어도 클립 경로 이름이 겹치지 않게
  const p = `s${uid++}_`
  return TPL[kind]
    .replace(/__C__/g, col)
    .replace('__TEXT__', text)
    .replace(/id="([^"]+)"/g, `id="${p}$1"`)
    .replace(/url\(#([^)]+)\)/g, `url(#${p}$1)`)
    .replace(/xlink:href="#([^"]+)"/g, `xlink:href="#${p}$1"`)
    .replace('<svg ', '<svg class="stamp-svg" ')
    .replace(/ width="450" height="255"/, '')
}
