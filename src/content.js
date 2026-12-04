// native company 사이트의 내용. 사업자 정보·브랜드·소식·페이지 제목은 여기만 고친다.
// 빌드할 때 vite.config.js가 이 값을 각 페이지 HTML에 박아 넣는다(자바스크립트 없이도 보이게).
// 원칙: 사실만 쓴다. 없는 채용 공고·실적·숫자를 만들지 않는다. 유쳐(uture)는 언급하지 않는다(오너: 조용히 넘어간다).

export const site = {
  url: 'https://nativecompany.kr',
  name: 'native company',
}

// 페이지마다 제목·설명(검색·공유 미리보기). 키는 경로.
export const pages = {
  '/': {
    title: '네이티브컴퍼니 | native company',
    description:
      '모든 것을 AI로. native company(네이티브컴퍼니)는 기업 AI 교육 native campus와 AI가 스스로 살아가는 세계 native worlds를 만듭니다.',
  },
  '/about/': {
    title: '회사 소개 | 네이티브컴퍼니',
    description: '모든 것을 AI로. native company의 이름에 담은 뜻, 믿는 것, 회사 정보.',
  },
  '/brands/': {
    title: '브랜드 | 네이티브컴퍼니',
    description: '기업 AI 교육 native campus, AI가 스스로 살아가는 세계 native worlds.',
  },
  '/research/': {
    title: '연구 | 네이티브컴퍼니',
    description: 'native research. 만들고, 묻고, 씁니다. 네이티브컴퍼니의 연구.',
  },
  '/careers/': {
    title: '인재 채용 | 네이티브컴퍼니',
    description: 'native company가 AI Native를 찾습니다. 상시 지원.',
  },
  '/newsroom/': {
    title: '소식 | 네이티브컴퍼니',
    description: 'native company의 소식과 로고·이름 표기 자료.',
  },
  '/contact/': {
    title: '문의 | 네이티브컴퍼니',
    description: '교육, 제휴, 취재, 채용. 용건에 맞게 메일을 보내 주세요.',
  },
  '/404': {
    title: '페이지를 찾을 수 없습니다 | 네이티브컴퍼니',
    description: '찾으시는 페이지가 없습니다.',
  },
}

// 사업자 정보 — 2026-12-02 오너 확인. 값은 기존 사업자 표기와 같다.
// 상호 정정 신고 전이라 옛 상호를 함께 적는다. 정정이 끝나면 formerName을 ''로 비운다.
export const company = {
  name: '네이티브컴퍼니',
  nameEn: 'native company',
  formerName: '아이솔',
  ceo: '이재준',
  bizId: '766-17-02203',
  address: '서울특별시 용산구 원효로 115(원효로3가)',
  email: 'contact@nativecompany.kr', // 메일 받기는 도메인 연결 때 설정해야 한다
}

// 브랜드 — 브랜드가 늘면 객체 하나를 더한다. 홈·브랜드 페이지·바닥글이 함께 바뀐다.
// soon: true면 '준비 중'(링크 없음). logo/symbol: 밝은 바탕용, *Dark: 어두운 바탕용.
// 홈에서는 모든 브랜드가 같은 종이 칸에 서고, 맨 끝에 '다음 브랜드' 칸이 자동으로 붙는다.
export const brands = [
  {
    id: 'campus',
    name: 'native campus',
    nameKo: '네이티브캠퍼스',
    what: '기업 AI 교육',
    line: '그 회사의 실제 일로 배우는 AI. 첫 시간부터 직접 해 봅니다.',
    url: 'https://nativecampus.com',
    logo: '/logos/native-campus.svg',
    logoDark: '/logos/native-campus-white.svg',
    symbol: '/logos/symbol-white.svg', // 가족 심볼(n + 블록 커서)
    symbolDark: '/logos/symbol-ink.svg',
  },
  {
    // 2026-12-05 오너: Generative worlds. 게임·캐릭터 같은 형식에 묶지 않는다(확장성). 첫 무대는 게임.
    // 바탕 연구: Generative Agents (Park 외, 2023) — 스스로 생각·기억·관계.
    // 로고(애플식): 워드마크는 가족 규칙 그대로, 심볼은 토성(밝은 바탕 T4 · 어두운 바탕 T1).
    id: 'worlds',
    soon: true,
    name: 'native worlds',
    nameKo: '네이티브월즈',
    what: 'Generative worlds',
    line: 'AI가 스스로 살아가는 세계를 만듭니다.',
    logo: '/logos/native-worlds.svg',
    logoDark: '/logos/native-worlds-white.svg',
    symbol: '/logos/native-worlds-symbol-white.svg',
    symbolDark: '/logos/native-worlds-symbol.svg',
  },
]

// 연구(native research) — 최신이 위. 사실만: 실제로 나온 논문·프리프린트만 적는다.
// { date: 'YYYY-MM-DD', kind: '논문' | '프리프린트' | '글', title, authors: '이름, 이름', venue: '학회·저널(없으면 빈칸)', url }
// 비어 있으면 연구 페이지에 '첫 논문을 준비하고 있습니다'가 나온다.
export const research = []

// 연구 분야 — 늘어나면 객체 하나를 더한다(순서대로 보인다). 맨 끝에는 '다음 분야' 자리가 자동으로 붙는다.
// from: 이 질문이 어디서 나오는지(브랜드 이름이나 회사)
export const researchAreas = [
  { id: 'agents', name: '에이전트', q: '스스로 생각하는 AI.', from: 'native worlds' },
  { id: 'learning', name: '배움', q: 'AI와 함께 배우는 사람.', from: 'native campus' },
  { id: 'work', name: '일', q: 'AI로 일하는 회사.', from: 'native company' },
]

// 소식 — 최신이 위. 사실만.
export const news = [
  {
    date: '2026-12-03',
    tag: '브랜드',
    title: 'native worlds를 준비합니다',
    body: '네이티브컴퍼니의 두 번째 브랜드입니다. AI가 스스로 생각하고, 기억하고, 서로 관계를 맺으며 살아가는 세계를 만듭니다. 첫 무대는 게임입니다.',
  },
  {
    date: '2026-12-02',
    tag: '회사',
    title: '아이솔은 네이티브컴퍼니가 됩니다',
    body: '개인사업자 아이솔의 새 이름은 네이티브컴퍼니(native company)입니다. 상호 변경 신고를 진행하고 있습니다. 대표자와 사업자등록번호는 그대로입니다.',
  },
]
