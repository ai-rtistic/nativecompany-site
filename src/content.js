// native company 회사 페이지의 내용. 문구·사업자 정보·브랜드는 여기만 고친다.
// 빌드할 때 vite.config.js가 이 값을 index.html에 박아 넣는다(자바스크립트 없이도 보이게).

export const site = {
  url: 'https://nativecompany.kr/',
  title: 'native company 네이티브컴퍼니',
  description:
    '모든 것을 AI로. native company(네이티브컴퍼니)가 운영하는 브랜드와 사업자 정보입니다.',
}

// 사업자 정보 — 2026-12-02 오너 확인. 값은 유쳐 사이트(www.uture.kr) 표기와 같다.
// 상호 정정 신고 전이라 옛 상호를 함께 적는다. 정정이 끝나면 formerName을 ''로 비운다.
export const company = {
  name: '네이티브컴퍼니',
  nameEn: 'native company',
  formerName: '아이솔',
  ceo: '이재준',
  bizId: '766-17-02203',
  address: '서울특별시 용산구 원효로 115(원효로3가)',
  email: 'contact@nativecompany.kr',
}

// 브랜드 목록 — 브랜드가 늘면 객체 하나를 더한다. 칸 배치는 알아서 맞춰진다.
// logo / logoDark: public/ 아래 경로. 밝은 바탕용과 어두운 바탕(다크 모드)용.
// 준비 중인 사업은 soon: true, name, note(로고가 있으면 logo·logoDark도). 링크 없이 '준비 중' 칸. 열면 일반 칸으로 바꾼다.
export const brands = [
  {
    name: 'native campus',
    nameKo: '네이티브캠퍼스',
    what: '기업 AI 교육',
    note: '현업 강사가 기업 담당자와 직접 커리큘럼을 짜고, 그대로 가르칩니다.',
    url: 'https://nativecampus.com',
    logo: '/logos/native-campus.svg',
    logoDark: '/logos/native-campus-white.svg',
    symbol: '/logos/symbol-white.svg', // 가족 심볼(n + 블록 커서). 밝은 바탕 흰 타일
    symbolDark: '/logos/symbol-ink.svg',
  },
  {
    // 2026-12-03 오너 결정: 게임·AI 인플루언서·아동 콘텐츠를 묶는 콘텐츠 스튜디오 브랜드. 도메인은 아직 없음.
    // 로고(애플식): 워드마크는 가족 규칙 그대로, 심볼은 토성(밝은 바탕 T4 · 어두운 바탕 T1).
    // 문구(오너): AI와 함께 만드는 게 아니라, AI 자체가 살아 숨 쉬는 인터랙티브 콘텐츠. 회사 페이지라 사업 소개로 담백하게.
    soon: true,
    name: 'native worlds',
    nameKo: '네이티브월즈',
    what: '게임 · AI 캐릭터 · 아이 콘텐츠',
    note: 'AI가 살아 숨 쉬는 인터랙티브 콘텐츠를 만듭니다.',
    logo: '/logos/native-worlds.svg',
    logoDark: '/logos/native-worlds-white.svg',
    symbol: '/logos/native-worlds-symbol-white.svg',
    symbolDark: '/logos/native-worlds-symbol.svg',
  },
]
