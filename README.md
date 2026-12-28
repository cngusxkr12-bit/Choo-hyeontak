# 야금야금 가야금 스튜디오 — 12현·25현 가야금 악보 전문몰 (공개 프리뷰 사이트)

`website/` 폴더는 정적 호스팅(GitHub Pages, Netlify, Vercel, 개인 서버 등)에 그대로 올려서
쓰는 **곡별 판매형 독립 웹사이트**입니다. 전체 악보 PDF와 완곡 MR은 이 폴더에 없고
비공개 `gayageum-scores/private-assets/`(R2 버킷)에만 있어, 결제 후 발급되는 구매 토큰으로
`/api/download` 를 통해서만 받을 수 있습니다.

## 폴더 구성

```
website/
├── index.html                              한지·먹색·단청주홍 상점 홈 · 상세 · 장바구니 드로어 · 결제 4단계 · 마이페이지 · 문의서 · PWA 안내
├── config.js                               ★ PAYMENT_CONFIG — previewOnly · apiBaseUrl · mode · tossClientKey
├── shop.js                                 상점 동작 · 결제 4단계 흐름 · 구매 토큰 · 미리보기 잠금 · MR 플레이어 · 라우팅 · PWA
├── score.js · songs.js                     12현 가야금 110곡 (Bravura SVG 렌더러 + 미리보기 12마디 잠금 모드)
├── score25.js · songs25.js                 25현 가야금 94곡 (E♭·A♭ 대보표 + 미리보기 12마디 잠금 모드)
├── bravura.js                              Bravura SMuFL 글리프 외곽선
├── manifest.webmanifest · sw.js · icons/   PWA 앱 설치 · 앱 셸 서비스워커 · 아이콘 3종
├── CNAME · robots.txt · sitemap.xml        커스텀 도메인(yageumstudio.com) · 검색엔진 크롤링·사이트맵
├── assets/favicon.svg                      파비콘
├── assets/fonts/                           MaruBuri(제목) · Pretendard Variable(본문) 자체 호스팅 웹폰트 + LICENSE.txt
├── assets/art/                             한지·수묵 일러스트 (hero-gayageum · hanji-bg-texture · studio-emblem, PNG + WebP)
├── mr-preview/    (110종)  12현 피아노 MR 20초 미리듣기 MP3 (앞 20초 + 끝 2초 페이드아웃)
└── mr25-preview/  (94종)  25현 피아노 MR 20초 미리듣기 MP3
```

> ⚠️ 전체 PDF 204종(`pdf/songs/*.pdf` · `pdf/songs25/*.pdf`)과 완곡 MR 204곡(`mr/*.mp3` · `mr25/*.mp3`)은
> `gayageum-scores/private-assets/` 로 옮겼습니다. 공개 호스팅에는 **이 `website/` 폴더만** 올리세요.
> 백엔드·배포 절차는 `gayageum-scores/backend/README_DEPLOY.md` 를 보세요.

## 디자인 토큰 (한지 · 먹색 · 단청 주홍)

- 배경 `#F7F3EA` + 은은한 SVG 노이즈 한지 텍스처, 본문 먹색 `#1E1B18`, 보조 `#5C564E`.
- 포인트 컬러는 `--accent: #B83B2A` 하나만 사용합니다. 쪽빛 등으로 바꾸려면 `index.html` 의 `--accent`(및 파생 `--accent-deep`·`--accent-soft`·`--accent-line`)만 교체하세요.
- 제목 MaruBuri, 본문 Pretendard Variable (`assets/fonts/` 자체 호스팅).
- 가야금 12현을 모티프로 한 가는 세로선 12줄이 히어로·푸터의 배경 장식입니다.
- 수묵 일러스트(`assets/art/`): 히어로에는 가야금 12현 수묵화(`hero-gayageum`), 히어로·문의·푸터 배경에는 은은한 한지·산수 텍스처(`hanji-bg-texture.jpg`), 문의 밴드에는 붓·벼루·매화 삽화(`studio-emblem`)를 `mix-blend-mode`로 한지 바탕에 녹여 사용합니다.

## 주요 기능

- **악기 전환 탭**: `12현 가야금 (110)` / `25현 가야금 (94)`. 곡 카드·상세에 **NEW 뱃지 + 업로드 날짜**(`date` 필드, 악기별 가장 최근 날짜 곡) 표시. 목록은 **등록일 최신순**(`date` 내림차순, 같은 날짜는 곡 번호순)으로 정렬되어 새로 올라온 곡이 맨 위에 보입니다.
- **곡별 판매 + 미리보기 잠금** (`config.js → PAYMENT_CONFIG.previewOnly: true`):
  - 미결제 곡은 오선보 **앞 12마디**만 선명하게 보여주고 그 아래 블러 + 잠금 배너
    (“결제 후 전체 악보·PDF·완곡 MR이 열립니다”).
  - MR은 **20초 미리듣기**(`mr-preview/` · `mr25-preview/`)만 재생. PDF 다운로드 버튼은 잠금 상태.
  - 결제 완료(구매 토큰 보유) 곡은 전체 악보 · PDF 다운로드 · 완곡 MR 스트리밍/다운로드가 열립니다.
- **장바구니 → 결제 4단계**: `① 장바구니(드로어) → ② 주문 정보(이름·이메일·결제 수단 카드/카카오페이/네이버페이/토스페이·약관) → ③ 결제(테스트 모달 또는 토스 결제창) → ④ 완료(바로 다운로드 + 이메일 링크 발송 안내)`.
  주문 정보에서 `POST /api/orders`(서버 카탈로그로 금액 검증) → 토스페이먼츠 결제창(`mode:"live"`) 또는 테스트 결제창(`mode:"test"`, 실제 청구 없음)
  → `POST /api/payments/confirm` → 구매 토큰을 `localStorage`(`gayageum_purchases_v1`)에 저장하고 즉시 잠금 해제합니다.
- **마이페이지**: 머리글 `마이페이지` 버튼 → **구매 내역 · 다시 다운로드 · 찜한 곡** 3개 탭. 구매한 곡의 PDF·MR 다시 받기, 구매 토큰 또는 주문번호+이메일로 다른 기기에서 복구.
- **장르별 탭 + 검색 · 25현 조율/초급·중급 전환 · 12현 2중주 파트 전환**
- **MR 연습 플레이어**: 재생/일시정지, 탐색 바, 배속(0.5~1.5x), A-B 구간 반복.
- **PWA 앱 설치**: `manifest.webmanifest` + 서비스워커(`sw.js`) + 설치 버튼.
- **주문 제작 · 레슨 문의서**: 문의 유형(맞춤 편곡 의뢰 / 레슨 문의)을 고르고 클립보드 복사용 문의서를 만듭니다.
- **디지털 상품 안내**: 배송 없음 · 구매 즉시 다운로드 문구를 히어로·안내 밴드·결제창·완료 화면에 표시.
- **저작권 안내**: 곡 상세 화면 맨 아래 작은 문구로 표시.

## 가격·결제 설정

| 설정 | 위치 | 기본값 |
|---|---|---|
| 미리보기 잠금 ON/OFF | `config.js` `previewOnly` | `true` |
| 백엔드 API 주소 | `config.js` `apiBaseUrl` | `https://yageum-studio-api.yageum-studio.workers.dev` (비우면 같은 출처) |
| 결제 모드 | `config.js` `mode` | `"test"` (모의 승인 · 실제 청구 없음) |
| 토스 클라이언트 키 | `config.js` `tossClientKey` | `test_ck_…` (테스트 키 · `mode:"live"` 전환 시 사용) |
| 미리보기 마디 수 / 미리듣기 초 | `config.js` `previewBars` / `previewSeconds` | `12` / `20` |
| 곡별 가격(표시용) | `shop.js` `STORE.price` | 2중주 5,000 / 단선율 3,000 / 25현 5,000 |
| 실제 결제 금액 (기준) | `backend/catalog.json` | 위와 동일 — 서버가 이 값만 신뢰 |

로컬에서 전체 흐름을 돌려보려면:

```bash
python3 gayageum-scores/backend/local_server.py --port 8787
# → http://127.0.0.1:8787 (website/ 정적 서빙 + /api/* + private-assets 스트리밍)
```

실서비스(토스페이먼츠 라이브 키 · Cloudflare Workers + R2) 전환은 `backend/README_DEPLOY.md` 참고.

## 내용을 바꿀 때

- **곡 추가·교체**: `songs.js` / `songs25.js` 와 `score.js` / `score25.js` 의 `MR_INFO`,
  `private-assets/pdf/...` · `private-assets/mr/...`, `website/mr-preview/` · `mr25-preview/` 를 맞춘 뒤
  `python3 gayageum-scores/backend/build_catalog.py` 로 `catalog.json` 을 다시 만드세요.
- **미리보기 MP3**: 완곡 MR 앞 20초 + 끝 2초 페이드아웃(`ffmpeg … -t 20 -af "afade=t=out:st=18:d=2"`).
- **PDF 다시 만들기**: `python3 gayageum-scores/build_pdf_singles.py` (12현) · `python3 work/pdf25/build_all.py` (25현)

## 배포 방법 (정적 호스팅)

1. **GitHub Pages**: `website/` 폴더 내용을 저장소에 올리고 `Settings → Pages → Deploy from a branch(main / root)`. 커스텀 도메인은 `https://yageumstudio.com/` (`CNAME` 파일) — apex A 레코드 4개(`185.199.108.153`~`.111.153`)와 `www` CNAME(`cngusxkr12-bit.github.io`)을 DNS에 둡니다.
2. **Netlify**: [app.netlify.com/drop](https://app.netlify.com/drop)에 `website/` 폴더를 끌어다 놓기.
3. **Vercel**: Output Directory를 `website` 로 설정.
4. `config.js` 의 `apiBaseUrl` 을 배포한 Workers 주소로, `tossClientKey`·`mode` 를 실제 값으로 바꿔 주세요.

## 저작권 참고

수록 악보와 MR은 연주·학습용 편곡입니다. 원곡의 저작권은 각 권리자에게 있으며, 가요·OST 편곡을 유료로
판매하기 전에는 곡별 이용 허락(KOMCA 등)을 확인해 주세요. 전통 민요·퍼블릭 도메인·자작곡은 바로 판매할 수 있습니다.
