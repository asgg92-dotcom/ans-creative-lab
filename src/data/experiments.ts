// 실험(미완료) 페이지 목록 - 메인 페이지 links에 포함되지 않음

export interface ExperimentItem {
  slug: string; // 폴더명 및 URL 경로 (예: linguistic-organism)
  title?: string; // (선택) 임시 제목
  description?: string; // (선택) 메모
  thumbnail?: string; // public 경로 (없으면 /images/projects/{slug}.webp 시도 후 플레이스홀더)
}

export const experiments: ExperimentItem[] = [
  {
    slug: 'data-node-alphabet',
    title: '추상적 데이터-노드 그래픽 알파벳 생성 시스템',
    description: 'A–Z 타이핑 → 데이터 그래픽 스타일 글리프',
  },
  {
    slug: 'metaball-typography',
    title: 'Metaball Typography',
    description: '키보드 입력 → WebGL 메타볼 타이포그래피 (Red-Blue-Purple 네온 그라데이션)',
  },
  {
    slug: 'particle-flow',
    title: 'Particle Flow',
    description: 'Gemini 스타일 파티클 — 마우스 반응, 클릭 시 파티클 추가',
  },
  {
    slug: 'rgb-split-type',
    title: 'RGB Split Type',
    description: '마우스에 따라 빨강·초록·파랑 글자가 어긋나는 타이포그래피',
  },
  {
    slug: 'flashlight-reveal',
    title: 'Flashlight Reveal',
    description: '손전등이 지나가야 문장이 보이는 암전',
  },
  {
    slug: 'kaleidoscope-draw',
    title: 'Kaleidoscope Draw',
    description: '드래그하면 8방향으로 대칭되는 선',
  },
  {
    slug: 'iso-cubes',
    title: 'Iso Cubes',
    description: '마우스가 가까우면 아이소메트릭 큐브가 솟음',
  },
  {
    slug: 'radar-sweep',
    title: 'Radar Sweep',
    description: '회전 레이더. 클릭하면 점이 남음',
  },
  {
    slug: 'pendulum-drop',
    title: 'Pendulum Drop',
    description: '클릭한 자리에 흔들리는 추가 매달림',
  },
  {
    slug: 'horizon-shift',
    title: 'Horizon Shift',
    description: '마우스에 따라 지평선 레이어가 어긋남',
  },
  {
    slug: 'word-reels',
    title: 'Word Reels',
    description: '클릭하면 세 단어 릴이 따로 멈춤',
  },
  {
    slug: 'stamp-press',
    title: 'Stamp Press',
    description: '클릭할 때마다 도장이 찍힘',
  },
  {
    slug: 'compass-lock',
    title: 'Compass Lock',
    description: '바늘이 커서를 향하고, 클릭하면 각도가 고정됨',
  },
  {
    slug: 'clock-drag',
    title: 'Clock Drag',
    description: '시계 둘레를 드래그해 시간을 움직임',
  },
  {
    slug: 'sheet-peel',
    title: 'Sheet Peel',
    description: '오른쪽으로 드래그하면 색종이가 한 장씩 벗겨짐',
  },
  { slug: 'ripple-pool', title: 'Ripple Pool', description: '클릭하면 물결이 퍼짐' },
  { slug: 'equalizer-bars', title: 'Equalizer Bars', description: '마우스 위치에서 막대가 솟음' },
  { slug: 'slit-scan', title: 'Slit Scan', description: '글자가 가로 조각으로 어긋남' },
  { slug: 'orbit-system', title: 'Orbit System', description: '점들이 마우스를 중심으로 궤도 운동' },
  { slug: 'curtain-blinds', title: 'Curtain Blinds', description: '마우스가 블라인드를 염' },
  { slug: 'constellation-link', title: 'Constellation Link', description: '클릭한 별이 선으로 이어짐' },
  { slug: 'ink-bloom', title: 'Ink Bloom', description: '클릭하면 잉크가 번짐' },
  { slug: 'ribbon-trail', title: 'Ribbon Trail', description: '마우스를 따라 리본이 남음' },
  { slug: 'film-scrub', title: 'Film Scrub', description: '필름 스트립을 가로로 스크럽' },
  { slug: 'shockwave-line', title: 'Shockwave Line', description: '클릭하면 선에 충격파가 지나감' },
  { slug: 'breathing-orb', title: 'Breathing Orb', description: '누르고 있으면 원이 커짐' },
  { slug: 'ticker-warp', title: 'Ticker Warp', description: '마우스 위치에 따라 전광판 속도가 변함' },
  { slug: 'pixel-sort', title: 'Pixel Sort', description: '드래그한 구간의 색이 정렬됨' },
  { slug: 'vortex-letters', title: 'Vortex Letters', description: '글자가 마우스 각도로 소용돌이침' },
  { slug: 'shadow-lag', title: 'Shadow Lag', description: '그림자가 글자보다 늦게 따라옴' },
  { slug: 'polaroid-toss', title: 'Polaroid Toss', description: '클릭하면 폴라로이드가 떨어짐' },
  { slug: 'domino-row', title: 'Domino Row', description: '도미노를 클릭하면 연쇄로 쓰러짐' },
  { slug: 'circle-pack', title: 'Circle Pack', description: '클릭한 자리에 원이 끼워짐' },
  { slug: 'bezier-curve', title: 'Bezier Curve', description: '조절점을 드래그해 곡선을 바꿈' },
  { slug: 'hourglass-flip', title: 'Hourglass Flip', description: '클릭하면 모래시계가 뒤집힘' },
  { slug: 'split-flap', title: 'Split Flap', description: '클릭하면 분할 플랩 문자가 바뀜' },
  { slug: 'noise-lines', title: 'Noise Lines', description: '세로 선이 흔들리고 마우스에 휘어짐' },
  { slug: 'tile-flip', title: 'Tile Flip', description: '타일을 클릭하면 색이 뒤집힘' },
  { slug: 'strobe-words', title: 'Strobe Words', description: '마우스 위치에 따라 단어 전환 속도가 변함' },
  { slug: 'depth-cards', title: 'Depth Cards', description: '글자 레이어가 깊이에 따라 따로 움직임' },
  { slug: 'rain-wipe', title: 'Rain Wipe', description: '드래그하면 빗줄기가 지워짐' },
  { slug: 'spiral-sentence', title: 'Spiral Sentence', description: '문장이 원 위에 놓이고 반지름이 변함' },
  { slug: 'light-leak', title: 'Light Leak', description: '색 빛이 마우스를 늦게 따라옴' },
  { slug: 'metronome-arm', title: 'Metronome Arm', description: '마우스 위치에 따라 메트로놈 속도가 변함' },
  { slug: 'gravity-orbs', title: 'Gravity Orbs', description: '큰 원들이 마우스를 향해 끌림' },
  { slug: 'material-stage', title: 'Material Stage', description: '조형, 질감, 조명을 한 장면에서 선택' },
  { slug: 'flocking-boids', title: 'Flocking Boids', description: '분리·정렬·응집으로 움직이는 무리' },
  { slug: 'curly-cursor', title: 'Curly Cursor', description: '커서를 말려 따라오는 색 리본' },
  { slug: 'hex-ripple', title: 'Hex Ripple', description: '육각 격자 위를 지나가는 파동' },
  { slug: 'lsystem-tree', title: 'L-System Tree', description: '바람에 기울어지는 재귀 나무' },
  { slug: 'phyllotaxis', title: 'Phyllotaxis', description: '황금각으로 씨앗이 배치되는 해바라기' },
  { slug: 'reaction-diffusion', title: 'Reaction Diffusion', description: '공급과 소멸로 산호·미로·점이 자람' },
  { slug: 'verlet-cloth', title: 'Verlet Cloth', description: '중력이 있는 천을 드래그' },
  { slug: 'fireworks-burst', title: 'Fireworks Burst', description: '클릭하면 불꽃이 터짐' },
  { slug: 'game-of-life', title: 'Game of Life', description: '칸을 칠하고 속도를 조절하는 생명 게임' },
  { slug: 'lorenz-attractor', title: 'Lorenz Attractor', description: '계수에 따라 궤적이 바뀌는 로렌츠 끌개' },
  { slug: 'night-field', title: 'Night Field', description: '흐름, 무리, 색 궤적, 마우스 흩어짐이 한 장면' },
  { slug: 'aurora-strings', title: 'Aurora Strings', description: '노이즈 줄기, 그라데이션, 마우스 기울기' },
  { slug: 'chaos-pendulum', title: 'Chaos Pendulum', description: '이중 진자, 궤적, 클릭으로 초기각' },
  { slug: 'dla-coral', title: 'DLA Coral', description: '확산 응집, 나이 색, 클릭 씨앗' },
  { slug: 'rose-strings', title: 'Rose Strings', description: '원 위의 실 예술, 배수, 회전' },
  { slug: 'truchet-tide', title: 'Truchet Tide', description: '트뤼셰 타일, 파동, 마우스 주변 뒤집기' },
  { slug: 'storm-bolt', title: 'Storm Bolt', description: '번개 분기, 비, 잔광' },
  { slug: 'differential-growth', title: 'Differential Growth', description: '밀어내고 갈라지는 유기 곡선' },
  { slug: 'harmonograph', title: 'Harmonograph', description: '감쇠하는 진자 그림, 위상' },
  { slug: 'pheromone-ants', title: 'Pheromone Ants', description: '개미, 페로몬, 클릭한 먹이' },
  // 새 실험 추가 시 여기에 등록
];
