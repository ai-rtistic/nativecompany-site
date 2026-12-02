# nativecompany-site

native company(네이티브컴퍼니) 회사 페이지 — nativecompany.kr. 한 장짜리 신뢰용 페이지다(영업용 아님).

## 고칠 곳

- **문구·사업자 정보·브랜드 목록: `src/content.js` 하나.** 빌드할 때 `vite.config.js`가 값을 `index.html`의 `{{자리}}`에 채워 순수 정적 HTML로 만든다.
  - 브랜드가 늘면 `brands` 배열에 객체 하나를 더하고, 로고 SVG를 `public/logos/`에 넣는다.
  - 상호 정정 신고가 끝나면 `company.formerName`을 `''`로 비운다(‘구 아이솔’ 표기가 사라진다).
- 화면 배치: `index.html`, `src/style.css`.
- 브랜드 토큰·부품: `src/design-system/` — `brand-nativecampus/design-system/`에서 복사(tokens.css의 `@font-face` 한 줄만 뺌). 원본이 바뀌면 다시 복사한다.

## 명령

```
npm install
npm run dev      # http://localhost:5181
npm run build    # dist/
```

서체는 Pretendard 서브셋(영문 + 한글 2,350자, 444KB)이다. 다시 만들기: `python3 scripts/subset-font.py`(작업공간의 `brand-nativecampus/assets/fonts/` 원본을 읽는다).

## 배포 규칙

- Vercel Hobby 자동 배포 — 커밋 작성자가 GitHub `ai-rtistic`이어야 한다(이 저장소의 로컬 git 설정에 맞춰 둠).
- 커밋 메시지에 Co-Authored-By 줄을 넣지 않는다.
- 푸시·배포·DNS 연결 전에 오너 확인을 받는다.
