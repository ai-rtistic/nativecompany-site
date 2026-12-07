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
      '모든 것을 AI로. 네이티브컴퍼니(native company)는 기업 AI 교육 네이티브캠퍼스와 AI가 스스로 살아가는 세계 네이티브월즈를 만듭니다.',
  },
  '/about/': {
    title: '회사 소개 | 네이티브컴퍼니',
    description: '모든 것을 AI로. 네이티브컴퍼니의 이름에 담은 뜻, 믿는 것, 회사 정보.',
  },
  '/brands/': {
    title: '브랜드 | 네이티브컴퍼니',
    description: '기업 AI 교육 네이티브캠퍼스, AI가 스스로 살아가는 세계 네이티브월즈.',
  },
  '/research/': {
    title: '리서치 | 네이티브컴퍼니',
    description: 'native research. 모든 것을 AI로, 그 본질을 연구합니다.',
  },
  '/careers/': {
    title: '인재 채용 | 네이티브컴퍼니',
    description: '네이티브컴퍼니가 AI Native를 찾습니다. 상시 지원.',
  },
  '/newsroom/': {
    title: '소식 | 네이티브컴퍼니',
    description: '네이티브컴퍼니의 소식과 로고·이름 표기 자료.',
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
// 상호 정정은 2026-12-07에 끝났다. 예전 거래처가 알아보도록 옛 상호를 당분간 함께 적는다. 뺄 때는 formerName을 ''로 비운다.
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

// 인재 채용 — 열린 자리. brand는 brands의 id('campus'·'worlds'), 회사 공통 자리는 'company'.
// 브랜드별로 묶여 나오고, 자리가 하나도 없는 브랜드는 목록에 나오지 않는다. 자리를 닫을 때는 지우면 된다.
// type: 고용 형태(정규직·계약직·프리랜서), where: 일하는 곳. 목록 줄에는 이 둘만 나온다.
// does: 하는 일, send: 메일에 적어 줄 것. 금액은 쓰지 않는다.
export const jobs = [
  {
    brand: 'campus',
    title: '현업 강사',
    type: '프리랜서',
    where: '고객사 출강',
    line: '자기 분야의 현업에서 AI를 실제로 쓰고 있는 분. 그 경험을 기업 교육으로 옮깁니다.',
    does: ['기업 임직원 교육을 과정 단위로 맡아 강의합니다.', '그 회사의 실제 업무를 본뜬 예제로 실습을 이끕니다.', '커리큘럼을 함께 다듬습니다.'],
    send: ['분야와 지금 하고 계신 일', '업무에서 AI를 쓰는 사례 한두 가지', '강의 가능한 요일과 출강 가능한 지역'],
  },
  {
    brand: 'campus',
    title: '기술 튜터',
    type: '프리랜서',
    where: '고객사 출강',
    line: '실습 시간에 수강생 곁에서 막힌 곳을 풀어 주는 분.',
    does: ['강사와 함께 교육에 들어갑니다.', '실습 중 막힌 수강생을 옆에서 돕습니다.'],
    send: ['다룰 수 있는 AI 도구', '수업이나 실습을 도와 본 경험(있다면)', '가능한 요일'],
  },
  {
    brand: 'worlds',
    title: '크리에이터 · 개발자',
    type: '정규직 또는 계약직',
    where: '서울 용산',
    line: 'AI가 스스로 살아가는 세계를 만들고 싶은 분. 첫 무대는 게임입니다.',
    does: ['기획, 캐릭터, 개발, 어느 쪽이든 함께 만듭니다.'],
    send: ['자기소개', '작업물이나 링크'],
  },
]

// 연구(native research) — 최신이 위. 사실만: 실제로 나온 논문·프리프린트만 적는다.
// { date: 'YYYY-MM-DD', kind: '논문' | '프리프린트' | '글', title, authors: '이름, 이름', venue: '학회·저널(없으면 빈칸)', url }
// 비어 있으면 연구 페이지에 '첫 논문을 준비하고 있습니다'가 나온다.
export const research = []

// 소식 — 최신이 위. 사실만.
export const news = [
  {
    date: '2026-12-03',
    tag: '브랜드',
    title: '네이티브월즈를 준비합니다',
    body: '네이티브컴퍼니의 두 번째 브랜드입니다. AI가 스스로 생각하고 기억하고 서로 관계를 맺으며 살아가는 세계를 만듭니다. 첫 무대는 게임입니다.',
  },
  {
    date: '2026-12-02',
    tag: '회사',
    title: '아이솔은 네이티브컴퍼니가 됩니다',
    body: '개인사업자 아이솔의 새 이름은 네이티브컴퍼니(native company)입니다. 2026년 12월 7일 상호 변경을 마쳤습니다. 대표자와 사업자등록번호는 그대로입니다.',
  },
]
