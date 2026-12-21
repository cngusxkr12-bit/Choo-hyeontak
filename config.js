// 야금야금 가야금 스튜디오 — 결제 · 미리보기 잠금 설정
// -----------------------------------------------------------------------------
// 홈페이지(shop.js)가 이 값을 읽어 미결제 곡의 잠금과 결제 버튼을 동작시킵니다.
// 실서비스 전환 시 아래 3개만 바꾸면 됩니다.
//   mode: "live"            ← 토스페이먼츠 실제 결제창 사용
//   tossClientKey: "live_ck_..."  ← 토스페이먼츠 상점 클라이언트 키
//   apiBaseUrl: "https://yageum-studio-api.<subdomain>.workers.dev"  ← Cloudflare Workers API 주소
// (자세한 배포 절차는 gayageum-scores/backend/README_DEPLOY.md 참고)
(function () {
  "use strict";
  window.PAYMENT_CONFIG = {
    // true: 미결제 곡은 앞 previewBars 마디 미리보기 + previewSeconds 미리듣기만 제공,
    //       전체 악보·PDF·완곡 MR은 /api/download(구매 토큰 검증)를 통해서만 열림
    // false: 잠금 없이 정적 파일을 직접 서빙하던 예전 방식 (private-assets 의 mr/·mr25/·pdf/ 를
    //        website/ 안에 다시 두어야 동작합니다 — 지금은 권장하지 않음)
    previewOnly: true,

    // 백엔드 API 주소. 빈 문자열이면 같은 출처(로컬 통합 서버·같은 도메인 Workers)로 호출.
    // GitHub Pages(정적) + Cloudflare Workers 조합이면 Workers 주소를 넣습니다.
    apiBaseUrl: "https://yageum-studio-api.yageum-studio.workers.dev",

    // "test": 모의 결제창(실제 청구 없음, test_ paymentKey 로 모의 승인)
    // "live": 토스페이먼츠 v2 결제창(requestPayment) → successUrl 리다이렉트 → /api/payments/confirm
    mode: "test",

    // 토스페이먼츠 v2 클라이언트 키 (test_ck_... 또는 live_ck_...)
    // 현재는 mode:"test" 모의 승인이라 사용하지 않고, Workers PAYMENT_MODE=live 전환 시 사용됩니다.
    tossClientKey: "test_ck_c19Gjal45nA0KKlqePh8etCefLHW2A6SNC",

    // 미리보기 설정
    previewBars: 4,       // 미결제 시 선명하게 보여 줄 마디 수
    previewSeconds: 10    // 미리듣기 MP3 길이(초)
  };
})();
