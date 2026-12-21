# 야금야금 가야금 스튜디오 — 12현·25현 가야금 악보 전문몰 (웹사이트)

`website/` 폴더는 정적 호스팅(GitHub Pages, Netlify, Vercel, 개인 서버 등)에 그대로 올려서
바로 쓸 수 있는 **곡별 판매형 독립 웹사이트**입니다. 서버 코드나 빌드 과정 없이 `index.html`만 열면 동작합니다.

## 폴더 구성

```
website/
├── index.html                              버건디 상점 홈(악기 탭 12현/25현) · 상세 · 장바구니/찜 드로어 · 문의서 · PWA 설치 안내
├── shop.js                                 상점 동작 (악기 전환 탭, 장르/조율 필터, 검색, 장바구니·찜, MR 플레이어, 문의서, 라우팅, PWA 설치)
├── score.js · songs.js                     12현 가야금 40곡 (Bravura SVG 렌더러 · 곡 데이터: 가요·발라드 17 / 드라마·OST 4 / 밴드·인디 9 / 찬송가·CCM 10)
├── score25.js · songs25.js                 25현 가야금 44곡 (E♭장조 22 · A♭장조 22, 초급/중급 왼손, 플랫 3/4개 조표 렌더러)
├── bravura.js                              Bravura SMuFL 글리프 외곽선 (25현용 fClef · accidentalFlat 포함)
├── manifest.webmanifest · sw.js · icons/   PWA 앱 설치(홈 화면에 추가) · 앱 셸 서비스워커 · 아이콘 3종
├── assets/favicon.svg                      파비콘
├── pdf/songs/  01-blueming.pdf … 40-hands-in-hands.pdf   12현 곡별 PDF 40종 (2중주 26곡 + 단선율 14곡) + manifest.json
├── pdf/songs25/ 01-blueming.pdf … 44-happy-birthday.pdf  25현 곡별 PDF 44종 (초급+중급 왼손 수록) + manifest.json
├── mr/         (곡별 MP3 40종)  12현 피아노 MR 40곡 완곡판
└── mr25/       (곡별 MP3 44종)  25현 피아노 MR 44곡 완곡판
```

- 곡별 PDF는 `gayageum-scores/build_pdf_singles.py`로 생성합니다.
  (`unified-songs.json` → `website/pdf/songs/{nn}-{id}.pdf`, Bravura 사보 엔진 + 겹침 0건 검수)
- 피아노 MR은 40곡 전곡에 완곡 버전(예비박 1마디 + 악보 마디 + 여운 2초, 2분 30초~4분)으로 제공됩니다. 웹사이트는 128kbps 스테레오 MP3, 미니앱은 24kbps 모노 MP3입니다.
- 구 통합본 PDF와 MR ZIP 묶음 파일, `v2-a.js` 레이어는 곡별 판매 개편으로 정리했습니다.

## 주요 기능

- **악기 전환 탭**: 상점 최상단 `12현 가야금 (40)` / `25현 가야금 (44)` 탭. 향후 해금·대금·피리는 `shop.js`의 `INSTRUMENTS`에 항목을 추가하면 같은 구조로 붙습니다.
- **곡별 판매 상품 카드**: 각 곡이 개별 상품(타이포그래피 표지 + 가격 + 장바구니/찜 버튼)으로 보이고,
  상세 화면에서 **그 곡의 PDF와 MR MP3만** 내려받거나 재생합니다.
- **장르별 탭 + 검색**: 12현은 가요·발라드 / 드라마·OST / 밴드·인디 / 찬송가·CCM, 25현은 여기에 뉴에이지·클래식 / 동요·캐롤이 더해집니다.
  25현은 **조율 탭(전체 / E♭ · ♭3 / A♭ · ♭4)** 이 함께 연동되고, 검색은 곡명·아티스트·장르·조율·편성을 지원합니다.
- **25현 상세**: 초급 (왼손 1~2음) / 중급 (왼손 화음·분산) 전환, E♭·A♭ 조표 대보표(`score25.js`), MR 플레이어, 개별 PDF 다운로드.
- **PWA 앱 설치**: `manifest.webmanifest` + 서비스워커(`sw.js`, 앱 셸 네트워크 우선 캐시) + 히어로/푸터 설치 버튼(iOS Safari는 공유 → 홈 화면에 추가 안내).
- **장바구니 · 찜하기**: `localStorage`에 저장(`gayageum_shop_cart_v1`, `gayageum_shop_wish_v1`).
  우측 드로어에서 담은 곡 목록과 **예상 합계**를 확인하고, 빼기·찜 탭 전환·문의서로 담기가 됩니다.
- **MR 연습 플레이어**: 재생/일시정지, 탐색 바, 배속(0.5x·0.75x·1.0x·1.25x·1.5x),
  **A-B 구간 반복**(A 지점·B 지점 지정, 반복 해제, 구간 표시).
- **오선보 미리보기**: 2중주 전체 / 가야금 1 / 가야금 2 전환, 크게 보기(가로 스크롤), 연주 완료 체크(`localStorage`).
- **주문 제작 · 레슨 문의서**: 곡 신청·편성·용도·연락처·요청 사항을 쓰면 미리보기가 만들어지고
  **클립보드로 복사**할 수 있습니다. 장바구니 곡을 불러올 수도 있습니다.

## 가격·판매 설정

- 정식 판매 전 **예정가**는 `shop.js` 맨 위 `STORE.price`에서 바꿉니다. (기본: 2중주 5,000원 / 단선율 3,000원 / 25현 독주 5,000원)
- **회원가입과 실제 결제는 아직 연동되지 않았습니다.** 장바구니의 ‘결제 진행’은 미연동 안내만 표시하며,
  문의서는 클립보드 복사 후 운영자에게 직접 전달하는 방식입니다.
- 나중에 외부 결제(스마트스토어·아임웹·토스페이먼츠 등)를 붙이려면 결제 버튼 동작(`drawerPay`)과
  곡별 구매 링크를 `shop.js`에서 연결하면 됩니다.

## 내용을 바꿀 때

- **곡 추가·교체**: 12현은 `songs.js` + `mr/` + `pdf/songs/` + `score.js`의 `MR_INFO`, 25현은 `songs25.js` + `mr25/` + `pdf/songs25/` + `score25.js`의 `MR_INFO`를 맞춰 주세요.
- **25현 PDF 다시 만들기**: `python3 work/pdf25/build_all.py` (Bravura 조판 SVG를 Chromium으로 A4 인쇄, 초급+중급 수록, 곡별 PDF + manifest.json)
- **PDF 다시 만들기**: `python3 gayageum-scores/build_pdf_singles.py` (겹침 검수 결과가 `CLEAN`인지 확인)

## 배포 방법 (정적 호스팅)

1. **GitHub Pages**: 이 폴더의 내용을 저장소 루트에 올린 뒤 `Settings → Pages → Deploy from a branch(main / root)`.
2. **Netlify**: [app.netlify.com/drop](https://app.netlify.com/drop)에 폴더를 끌어다 놓으면 바로 주소가 생깁니다.
3. **Vercel**: 프로젝트를 Import하고 Framework Preset을 `Other`, Output Directory를 `.`(루트)로 두면 됩니다.
4. **개인 서버 · 카페24 · 가비아**: 이 폴더의 내용을 압축해 웹 문서 루트(예: `public_html`)에 업로드합니다.

## 저작권 참고

수록 악보와 MR은 연주·학습용 편곡입니다. 원곡의 저작권은 각 권리자에게 있으며, 가요·OST 편곡을 유료로
판매하기 전에는 곡별 이용 허락(KOMCA 등)을 확인해 주세요. 전통 민요·퍼블릭 도메인·자작곡은 바로 판매할 수 있습니다.
