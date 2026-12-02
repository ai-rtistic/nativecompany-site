// native company 회사 페이지의 내용. 문구·사업자 정보·브랜드는 여기만 고친다.
// 빌드할 때 vite.config.js가 이 값을 index.html에 박아 넣는다(자바스크립트 없이도 보이게).

export const site = {
  url: 'https://nativecompany.kr/',
  title: 'native company 네이티브컴퍼니',
  description:
    'native company(네이티브컴퍼니)는 AI 네이티브 회사입니다. 현업 강사가 중간 단계 없이 기업 담당자와 직접 AI 교육을 짭니다.',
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
export const brands = [
  {
    name: 'native campus',
    nameKo: '네이티브캠퍼스',
    what: '기업 AI 교육',
    note: '현업 강사가 기업 담당자와 직접 커리큘럼을 짜고, 그대로 가르칩니다.',
    url: 'https://nativecampus.com',
    logo: '/logos/native-campus.svg',
    logoDark: '/logos/native-campus-white.svg',
  },
]
