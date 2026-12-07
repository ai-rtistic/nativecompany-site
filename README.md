# nativecompany-site

native company(네이티브컴퍼니) 회사 사이트 — nativecompany.kr. 계약서·명함을 본 사람이 확인하러 오는 신뢰용 모기업 사이트.

## 페이지

| 경로 | 파일 | 내용 |
| --- | --- | --- |
| `/` | `index.html` | 첫 화면 "모든 것을 AI로.", 스크롤하면 켜지는 선언문, 브랜드 칸, 일하는 방식, 소식, 채용·문의 |
| `/about/` | `about/index.html` | 이름의 뜻(native = AI 네이티브, 원어민 아님), 믿는 것, 회사 구조, 사업자 정보 |
| `/brands/` | `brands/index.html` | native campus(기업 AI 교육), native worlds(준비 중, 토성) |
| `/careers/` | `careers/index.html` | 일하는 방식, 찾는 사람(상시 지원 — 없는 공고를 만들지 않음), 지원 방법 |
| `/newsroom/` | `newsroom/index.html` | 소식 목록, 로고 자료(SVG 받기)와 이름 표기 규칙 |
| `/contact/` | `contact/index.html` | 용건별 메일(제목 자동), 주소 복사, 회사 정보 |
| 없는 주소 | `404.html` | Vercel이 자동으로 쓴다 |

공통 메뉴·바닥글·브랜드 칸·소식 목록은 `vite.config.js`가 `{{자리}}`에 채운다(`{{HEAD}}`, `{{NAV}}`, `{{FOOTER}}`, `{{BRAND_TILES}}`, `{{FACTS}}`, `{{NEWS:개수}}`, `{{WORDS:문장}}`, `{{MAIL:제목}}`, `{{EMAIL}}`). 움직임은 `src/site.js`(없어도 내용은 다 보인다).
새 페이지를 더하면 `vite.config.js`의 `PAGES`와 `src/content.js`의 `pages`, `public/sitemap.xml`에 함께 적는다.

## 고칠 곳

- **사업자 정보·브랜드·소식·페이지 제목: `src/content.js` 하나.** 빌드할 때 각 페이지 HTML에 채워 순수 정적 HTML로 만든다. 사실만 쓴다(없는 공고·실적·숫자 금지, 유쳐 언급 금지).
  - 브랜드가 늘면 `brands` 배열에 객체 하나를 더하고, 로고 SVG를 `public/logos/`에 넣는다. 홈·바닥글이 함께 바뀐다(브랜드 페이지 본문은 `brands/index.html`).
  - 소식은 `news` 배열 맨 위에 더한다.
  - 상호 정정은 2026-12-07에 끝났다. 예전 거래처가 알아보도록 ‘구 아이솔’ 표기를 당분간 둔다. 뺄 때는 `company.formerName`을 `''`로 비운다(바닥글의 ‘구 아이솔’과 JSON-LD `alternateName`의 아이솔이 함께 빠진다).
- 화면 배치: 각 페이지 HTML, `src/style.css`.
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
