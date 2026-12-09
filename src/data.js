/* ================================================================
   데이터 : 인물 · 등급 · 포탈 노드 · 출입국 기록
   이 파일만 고치면 화면 내용이 바뀐다.
   ================================================================ */

// 접근 등급 3단계 (여권 3층 그래픽 색과 같음)
export const LEVELS = [
  { id: 1, name: 'STANDARD', kr: '기본', color: '#00A6C8', desc: '서울 생활권 · 국내 · 개방 해외' },
  { id: 2, name: 'EXTENDED', kr: '확장', color: '#3D5BFF', desc: '제한 국가 포함 해외 관문' },
  { id: 3, name: 'RESTRICTED', kr: '특수', color: '#D63AC8', desc: '해저 · 궤도 · 달 · 극지' },
]

export const PERSON = {
  nameKr: '유안나',
  nameEn: 'YOO ANNA',
  number: 'M326A2326',
  portalId: 'M3221N341241',
  birth: '2301.04.15',
  sex: 'F',
  nation: 'KOR',
  level: 2,                 // 접근 등급 : 1 STANDARD · 2 EXTENDED · 3 RESTRICTED
  issue: '2326.11.20',
  expiry: '2336.11.19',
  authority: 'MINISTRY OF FOREIGN AFFAIRS',
}

// 포탈 노드 : [코드, 이름, 고리, 각도(위=0, 시계방향), 필요 등급]
// 포탈이 대중교통을 모두 대체하므로 서울 생활권까지 잘게 나눔
// 고리 1 = 서울 생활권 · 2 = 국내 도시 · 3 = 해외 · 4 = 특수구역
export const NODES = [
  ['JNR', '종로', 1, 15, 1],
  ['NWN', '노원', 1, 45, 1],
  ['SSU', '성수', 1, 75, 1],
  ['JSL', '잠실', 1, 105, 1],
  ['GNM', '강남', 1, 135, 1],
  ['SCO', '서초', 1, 165, 1],
  ['SDG', '사당', 1, 195, 1],
  ['GRO', '구로', 1, 225, 1],
  ['GSO', '강서', 1, 255, 1],
  ['YID', '여의도', 1, 285, 1],
  ['MPO', '마포', 1, 315, 1],
  ['EPY', '은평', 1, 345, 1],
  ['CHC', '춘천', 2, 10, 1],
  ['GNG', '강릉', 2, 30, 1],
  ['WJU', '원주', 2, 50, 1],
  ['POH', '포항', 2, 70, 1],
  ['TAE', '대구', 2, 90, 1],
  ['USN', '울산', 2, 110, 1],
  ['BSN', '부산', 2, 130, 1],
  ['CWN', '창원', 2, 150, 1],
  ['JEJ', '제주', 2, 170, 1],
  ['YSU', '여수', 2, 190, 1],
  ['GWJ', '광주', 2, 210, 1],
  ['MKP', '목포', 2, 230, 1],
  ['JNJ', '전주', 2, 250, 1],
  ['DJN', '대전', 2, 270, 1],
  ['SJG', '세종', 2, 290, 1],
  ['CJU', '청주', 2, 310, 1],
  ['SWN', '수원', 2, 330, 1],
  ['ICN', '인천', 2, 350, 1],
  ['TYO', '도쿄', 3, 70, 1],
  ['OSA', '오사카', 3, 100, 1],
  ['SHA', '상하이', 3, 140, 1],
  ['HKG', '홍콩', 3, 160, 1],
  ['BKK', '방콕', 3, 180, 1],
  ['SIN', '싱가포르', 3, 200, 1],
  ['SYD', '시드니', 3, 125, 1],
  ['DXB', '두바이', 3, 240, 2],
  ['PAR', '파리', 3, 280, 1],
  ['LON', '런던', 3, 295, 1],
  ['BER', '베를린', 3, 310, 1],
  ['MOW', '모스크바', 3, 330, 2],
  ['NYC', '뉴욕', 3, 30, 1],
  ['LAX', '로스앤젤레스', 3, 50, 1],
  ['SAO', '상파울루', 3, 15, 1],
  ['PEK', '베이징', 3, 345, 2],
  ['ORB-02', '궤도 정거장', 4, -45, 3],
  ['LUN-03', '달 기지', 4, 45, 3],
  ['SEA-01', '해저 거주구', 4, -135, 3],
  ['POL-04', '극지 연구구', 4, 135, 3],
]

export const RINGS = [
  { ring: 1, kr: '서울 생활권', en: 'SEOUL METRO' },
  { ring: 2, kr: '국내 도시', en: 'DOMESTIC' },
  { ring: 3, kr: '해외', en: 'INTERNATIONAL' },
  { ring: 4, kr: '특수구역', en: 'SPECIAL ZONE' },
]

// 사증란 : 출입국 기록 (최신순)
// dir : 'in' = 입국 칸, 'out' = 출국 칸
export const STAMPS = [
  { dir: 'in', kind: '입국', route: 'LON → SEL', date: '2326.11.20', time: '14:32', portal: 'LON-01' },
  { dir: 'out', kind: '출국', route: 'SEL → LON', date: '2326.11.03', time: '09:05', portal: 'SEL-02' },
  { dir: 'in', kind: '입국', route: 'DXB → SEL', date: '2326.10.21', time: '21:16', portal: 'DXB-08' },
  { dir: 'out', kind: '출국', route: 'SEL → DXB', date: '2326.10.14', time: '06:48', portal: 'SEL-07' },
  { dir: 'in', kind: '입국', route: 'TYO → SEL', date: '2326.10.02', time: '18:47', portal: 'TYO-15' },
  { dir: 'out', kind: '출국', route: 'SEL → TYO', date: '2326.09.27', time: '07:20', portal: 'SEL-12' },
  { dir: 'in', kind: '입국', route: 'NYC → SEL', date: '2326.09.05', time: '22:10', portal: 'NYC-03' },
  { dir: 'out', kind: '출국', route: 'SEL → NYC', date: '2326.08.22', time: '10:35', portal: 'SEL-17' },
  { dir: 'in', kind: '입국', route: 'PEK → SEL', date: '2326.08.09', time: '16:02', portal: 'PEK-10' },
  { dir: 'out', kind: '출국', route: 'SEL → PEK', date: '2326.08.06', time: '08:14', portal: 'SEL-05' },
  { dir: 'in', kind: '입국', route: 'SIN → SEL', date: '2326.07.18', time: '19:58', portal: 'SIN-17' },
  { dir: 'out', kind: '출국', route: 'SEL → SIN', date: '2326.07.11', time: '11:26', portal: 'SEL-10' },
  { dir: 'in', kind: '입국', route: 'PAR → SEL', date: '2326.06.30', time: '13:44', portal: 'PAR-05' },
  { dir: 'out', kind: '출국', route: 'SEL → PAR', date: '2326.06.19', time: '07:05', portal: 'SEL-15' },
  { dir: 'in', kind: '입국', route: 'SYD → SEL', date: '2326.05.27', time: '17:31', portal: 'SYD-12' },
  { dir: 'out', kind: '출국', route: 'SEL → SYD', date: '2326.05.16', time: '09:52', portal: 'SEL-03' },
  { dir: 'in', kind: '입국', route: 'MOW → SEL', date: '2326.04.22', time: '20:09', portal: 'MOW-19' },
  { dir: 'out', kind: '출국', route: 'SEL → MOW', date: '2326.04.18', time: '06:33', portal: 'SEL-08' },
  { dir: 'dom', kind: '국내 이동', route: 'SEL → BSN', date: '2326.11.24', time: '08:12', portal: 'SEL-05' },
  { dir: 'dom', kind: '국내 이동', route: 'GNM → SEL', date: '2326.11.22', time: '19:40', portal: 'GNM-02' },
  { dir: 'dom', kind: '국내 이동', route: 'SEL → GNM', date: '2326.11.22', time: '07:55', portal: 'SEL-09' },
]


// 홈 화면 탭
export const TABS = [
  { id: 'identity', no: '01', kr: '개인 정보', en: 'IDENTITY' },
  { id: 'map', no: '02', kr: '지도', en: 'PORTAL MAP' },
  { id: 'access', no: '03', kr: '접근 권한', en: 'ACCESS' },
  { id: 'visa', no: '04', kr: '사증란', en: 'VISA RECORD' },
]
