// 야금야금 가야금 스튜디오 — 12현·25현 가야금 악보 전문몰
// (악기 전환 탭 · 장르/조율 필터 · 검색 · 장바구니/찜 · MR 플레이어 · 문의서 · PWA 앱 설치)
(function () {
  "use strict";

  const SONGS12 = (window.GAYAGEUM_SONGS || []).slice();
  const SONGS25 = (window.GAYAGEUM25_SONGS || []).slice();
  const GS12 = window.GayageumScore || {};
  const GS25 = window.GayageumScore25 || {};
  const MR12 = GS12.MR_INFO || {};
  const MR25 = GS25.MR_INFO || {};
  const RENDER12 = GS12.renderScore || window.__renderScore;
  const RENDER25 = GS25.renderScore || null;

  const GENRES12 = ["가요·발라드", "드라마·OST", "밴드·인디", "찬송가·CCM"];
  const GENRES25 = ["가요·발라드", "가요·인기곡", "드라마·OST", "밴드·인디", "아이돌·K-POP", "애니·영화 OST", "민요·전통 선율", "찬송가·CCM", "뉴에이지·클래식", "동요·캐롤"];

  // ---------- 상품 설정 ----------
  const STORE = {
    // 정식 판매 전 예정가 (원). 곡별 1개씩 판매.
    price: { duet: 5000, single: 3000, solo25: 5000 },
    cartKey: "gayageum_shop_cart_v1",
    wishKey: "gayageum_shop_wish_v1",
    donePrefix: "gayageum_site_done_v1:",
    rates: [0.5, 0.75, 1, 1.25, 1.5]
  };
  // 결제 수단 (카드 · 카카오페이 · 네이버페이 · 토스페이) — 선택 UI용
  const PAY_METHODS = {
    card: { label: "카드", mock: "카드 테스트 결제" },
    kakao: { label: "카카오페이", mock: "카카오페이 테스트 결제" },
    naver: { label: "네이버페이", mock: "네이버페이 테스트 결제" },
    toss: { label: "토스페이", mock: "토스페이 테스트 결제" }
  };
  function currentPayMethod() {
    const r = document.querySelector('#checkoutBackdrop input[name="payMethod"]:checked');
    return (r && PAY_METHODS[r.value]) ? r.value : "card";
  }

  // 악기별 카탈로그 — 나중에 해금·대금·피리를 붙일 때 이 블록에 한 항목씩 추가하면 된다.
  const INSTRUMENTS = {
    "12": {
      id: "12", label: "12현 가야금", short: "12현",
      songs: SONGS12, genres: GENRES12, hasKey: false, mr: MR12, render: RENDER12,
      mrDir: "mr/", pdfDir: "pdf/songs/", pdfPrefix: "12현가야금_", mrNamePrefix: "야금야금_"
    },
    "25": {
      id: "25", label: "25현 가야금", short: "25현",
      songs: SONGS25, genres: GENRES25, hasKey: true, mr: MR25, render: RENDER25,
      mrDir: "mr25/", pdfDir: "pdf/songs25/", pdfPrefix: "25현가야금_", mrNamePrefix: "야금야금_25현_"
    }
  };
  const INST_ORDER = ["12", "25"];

  const byId = id => document.getElementById(id);
  const $all = (sel, root) => Array.prototype.slice.call((root || document).querySelectorAll(sel));

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]));
  }
  function pad2(n) { return String(n).padStart(2, "0"); }
  function fmtWon(n) { return Number(n).toLocaleString("ko-KR") + "원"; }
  function fmtTime(t) {
    if (!isFinite(t) || t < 0) t = 0;
    const m = Math.floor(t / 60), s = Math.floor(t % 60);
    return m + ":" + String(s).padStart(2, "0");
  }
  function instOf(id) { return INSTRUMENTS[id] || INSTRUMENTS["12"]; }
  function keyOf(instId, s) { return instId + "::" + s.id; }
  function parseKey(key) {
    const str = String(key || "");
    const i = str.indexOf("::");
    if (i < 0) return { inst: "12", id: str };
    return { inst: str.slice(0, i), id: str.slice(i + 2) };
  }
  function findSong(instId, id) {
    const ins = instOf(instId);
    return ins.songs.find(x => x.id === id) || null;
  }
  function songByKey(key) {
    const p = parseKey(key);
    if (!INSTRUMENTS[p.inst]) return null;
    const s = findSong(p.inst, p.id);
    return s ? { inst: p.inst, s: s, id: s.id, key: keyOf(p.inst, s) } : null;
  }
  function songIndexIn(instId, s) { return instOf(instId).songs.indexOf(s); }
  function songNo(instId, s) {
    return pad2(instId === "25" ? (s.no || songIndexIn(instId, s) + 1) : songIndexIn(instId, s) + 1);
  }
  function isDuet12(s) { return !!(s && ((s.measures2 && s.measures2.length) || s.measures2_notes)); }
  // 날짜 표기 (2026-12-21 → 2026.12.21) · 악기별 가장 최근 날짜 곡에 NEW 뱃지
  function fmtDate(d) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(d || ""));
    return m ? m[1] + "." + m[2] + "." + m[3] : "";
  }
  const latestDateCache = {};
  function latestDateOf(instId) {
    if (latestDateCache[instId] !== undefined) return latestDateCache[instId];
    let max = "";
    instOf(instId).songs.forEach(s => { if (s.date && s.date > max) max = s.date; });
    latestDateCache[instId] = max;
    return max;
  }
  function isNewSong(instId, s) { return !!s.date && s.date === latestDateOf(instId); }
  function kindLabel(instId, s) { return instId === "25" ? "25현 독주" : (isDuet12(s) ? "2중주" : "단선율"); }
  function keyInfo25(s) {
    return (s && s.keySig === "Eb")
      ? { sig: "Eb", short: "E♭ · ♭3", name: "E♭장조", pill: "E♭장조 · ♭3", flats: 3, cls: "kb-eb", note: "7·14·21번현 레(D)" }
      : { sig: "Ab", short: "A♭ · ♭4", name: "A♭장조", pill: "A♭장조 · ♭4", flats: 4, cls: "kb-ab", note: "7·14·21번현 레♭(D♭)" };
  }
  function mrOf(instId, s) {
    const ins = instOf(instId);
    const m = ins.mr[s.id];
    if (!m) return null;
    const fname = String(m.file || "").split("/").pop();
    return Object.assign({}, m, { href: ins.mrDir + fname });
  }
  function priceOf(instId, s) {
    if (instId === "25") return STORE.price.solo25;
    return isDuet12(s) ? STORE.price.duet : STORE.price.single;
  }
  function pdfHref(instId, s) { return instOf(instId).pdfDir + songNo(instId, s) + "-" + s.id + ".pdf"; }
  function safeName(s) { return String(s.title).replace(/[\\/:*?"<>|]/g, "").replace(/\s+/g, " ").trim(); }
  function pdfDownloadName(instId, s) { return instOf(instId).pdfPrefix + songNo(instId, s) + "_" + safeName(s) + ".pdf"; }
  function mrDownloadName(instId, s) { return instOf(instId).mrNamePrefix + songNo(instId, s) + "_" + safeName(s) + "_MR.mp3"; }
  function fileLabel(instId, s) { return mrOf(instId, s) ? "PDF + 피아노 MR" : "PDF 악보"; }
  function hashFor(key) { const p = parseKey(key); return "#song/" + p.inst + "/" + encodeURIComponent(p.id); }
  function keyFromHash(h) {
    if (!h || h.indexOf("#song/") !== 0) return null;
    const rest = h.slice(6);
    const m = /^(12|25)\//.exec(rest);
    if (m) return m[1] + "::" + decodeURIComponent(rest.slice(3));
    return "12::" + decodeURIComponent(rest);
  }

  // ---------- 저장 (localStorage) ----------
  function normalizeKey(k) {
    const str = String(k);
    return str.indexOf("::") >= 0 ? str : "12::" + str;
  }
  function loadIds(key) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      const out = [];
      let changed = false;
      arr.forEach(id => {
        if (typeof id !== "string") return;
        const nk = normalizeKey(id);
        if (nk !== id) changed = true;
        if (songByKey(nk) && out.indexOf(nk) < 0) out.push(nk);
      });
      if (changed) saveIds(key, out);
      return out;
    } catch (e) { return []; }
  }
  function saveIds(key, arr) { try { localStorage.setItem(key, JSON.stringify(arr)); } catch (e) {} }
  function doneKeyFor(instId, id) { return STORE.donePrefix + (instId === "25" ? "25:" + id : id); }
  function isDone(key) {
    const p = parseKey(key);
    try { return localStorage.getItem(doneKeyFor(p.inst, p.id)) === "1"; } catch (e) { return false; }
  }
  function setDone(key, v) {
    const p = parseKey(key);
    try {
      if (v) localStorage.setItem(doneKeyFor(p.inst, p.id), "1");
      else localStorage.removeItem(doneKeyFor(p.inst, p.id));
    } catch (e) {}
  }

  // ---------- 결제 · 미리보기 잠금 (PG 연동 · 구매 토큰) ----------
  // 설정은 config.js 의 window.PAYMENT_CONFIG 를 읽는다.
  const PAY_CFG = Object.assign({
    previewOnly: false,      // true: 미결제 곡 잠금 (앞 12마디 · 20초 미리듣기)
    apiBaseUrl: "",          // 비우면 같은 출처
    mode: "test",            // "test" 모의 결제 | "live" 토스페이먼츠
    tossClientKey: "",
    previewBars: 12,
    previewSeconds: 20
  }, window.PAYMENT_CONFIG || {});
  const PAY_KEYS = { purchases: "gayageum_purchases_v1" };
  let purchases = [];       // [{ token, orderId, orderName, amount, songs:[keys], purchasedAt, expiresAt }]
  let ownedSet = {};        // 잠금 해제된 곡 키 집합
  let payBusy = false;
  let pendingOrder = null;  // /api/orders 응답 (orderId, orderName, amount)
  let pendingBuyer = null;  // live 결제창 customerName/Email 용

  function apiUrl(path) {
    const base = String(PAY_CFG.apiBaseUrl || "").replace(/\/+$/, "");
    return base + path;
  }
  function previewLockEnabled() { return !!PAY_CFG.previewOnly; }
  function loadPurchases() {
    try {
      const raw = localStorage.getItem(PAY_KEYS.purchases);
      const arr = raw ? JSON.parse(raw) : [];
      purchases = Array.isArray(arr) ? arr.filter(p => p && typeof p.token === "string") : [];
    } catch (e) { purchases = []; }
    rebuildOwned();
  }
  function savePurchases() {
    try { localStorage.setItem(PAY_KEYS.purchases, JSON.stringify(purchases)); } catch (e) {}
    rebuildOwned();
  }
  function rebuildOwned() {
    ownedSet = {};
    const now = Math.floor(Date.now() / 1000);
    purchases.forEach(p => {
      if (p.expiresAt && Number(p.expiresAt) <= now) return;
      (p.songs || []).forEach(k => { ownedSet[k] = true; });
    });
    const pc = byId("purchasesCount");
    if (pc) { pc.textContent = String(purchases.length); pc.classList.toggle("has", purchases.length > 0); }
  }
  function isOwnedKey(key) { return !previewLockEnabled() || !!ownedSet[key]; }
  function purchaseForSong(key) {
    const now = Math.floor(Date.now() / 1000);
    for (let i = purchases.length - 1; i >= 0; i--) {
      const p = purchases[i];
      if (p.expiresAt && Number(p.expiresAt) <= now) continue;
      if ((p.songs || []).indexOf(key) >= 0) return p;
    }
    return null;
  }
  function previewMrHref(instId, s) {
    const mr = mrOf(instId, s);
    if (!mr) return null;
    const fname = String(mr.href).split("/").pop();
    return (instId === "25" ? "mr25-preview/" : "mr-preview/") + fname;
  }
  function downloadHrefFor(p, key, type, stream) {
    if (!p || !p.token) return "";
    return apiUrl("/api/download?token=" + encodeURIComponent(p.token) + "&song=" + encodeURIComponent(key) +
      "&type=" + encodeURIComponent(type) + (stream ? "&stream=1" : ""));
  }
  function downloadHref(key, type, stream) {
    return downloadHrefFor(purchaseForSong(key), key, type, stream);
  }
  function apiFetch(path, opts) {
    const o = Object.assign({ headers: { "Content-Type": "application/json" } }, opts || {});
    return fetch(apiUrl(path), o).then(res => res.json().catch(() => null).then(data => {
      if (!res.ok) {
        const err = new Error((data && (data.message || data.error)) || ("HTTP " + res.status));
        err.status = res.status;
        err.data = data;
        throw err;
      }
      return data;
    }));
  }
  function upsertPurchase(rec) {
    if (!rec || !rec.token) return;
    const entry = {
      token: rec.token,
      orderId: rec.orderId || "",
      orderName: rec.orderName || "",
      amount: rec.amount || 0,
      songs: Array.isArray(rec.songs) ? rec.songs.slice() : (Array.isArray(rec.items) ? rec.items.slice() : []),
      purchasedAt: rec.purchasedAt || new Date().toISOString(),
      expiresAt: rec.expiresAt || null
    };
    const i = purchases.findIndex(p => p.token === entry.token || (entry.orderId && p.orderId === entry.orderId));
    if (i >= 0) purchases[i] = Object.assign({}, purchases[i], entry);
    else purchases.push(entry);
    savePurchases();
  }
  // 앱을 열 때 저장된 구매 토큰을 서버에서 다시 검증한다. (만료·위조 토큰은 제거)
  function verifyAllPurchases() {
    const list = purchases.slice();
    if (!list.length || !previewLockEnabled()) return Promise.resolve();
    return Promise.all(list.map(p => apiFetch("/api/orders/verify?token=" + encodeURIComponent(p.token))
      .then(res => {
        if (!res || !res.valid) return null;
        const idx = purchases.findIndex(x => x.token === p.token);
        if (idx >= 0) {
          const songs = Array.isArray(res.items) ? res.items.slice()
            : (Array.isArray(res.songs) ? res.songs.map(s => s && s.key ? s.key : s).filter(Boolean) : purchases[idx].songs);
          purchases[idx] = Object.assign({}, purchases[idx], {
            songs: songs,
            orderName: res.orderName || purchases[idx].orderName,
            amount: res.amount != null ? res.amount : purchases[idx].amount,
            expiresAt: res.expiresAt || purchases[idx].expiresAt,
            verifiedAt: new Date().toISOString()
          });
        }
        return null;
      })
      .catch(err => {
        if (err && err.status === 403) purchases = purchases.filter(x => x.token !== p.token);
        return null;
      }))).then(() => savePurchases());
  }

  // ---------- 상태 ----------
  const state = {
    inst: "12",
    genre: { "12": "all", "25": "all" },
    key25: "all",
    query: { "12": "", "25": "" },
    lh25: "easy",
    currentKey: null,
    drawerTab: "cart",
    mpTab: "purchases",
    payMethod: "card",
    rate: 1
  };
  let cart = [];
  let wish = [];
  loadPurchases();
  try {
    const m = sessionStorage.getItem("ga_web_25_lh_mode");
    if (m === "easy" || m === "mid") state.lh25 = m;
  } catch (e) {}

  // ---------- toast ----------
  let toastTimer = null;
  function toast(msg) {
    const el = byId("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2800);
  }

  // ---------- 필터 ----------
  function keyFiltered25() {
    if (state.key25 === "all") return SONGS25.slice();
    return SONGS25.filter(s => (s.keySig === "Eb" ? "Eb" : "Ab") === state.key25);
  }
  function genreBase(instId) {
    return instId === "25" ? keyFiltered25() : instOf(instId).songs.slice();
  }
  // 목록 표시 순서 — 매일 새로 올라온 곡이 맨 위에 오도록 등록일(date) 내림차순.
  // 같은 날짜 안에서는 데이터 원래 순서(곡 번호순)를 유지한다. (원본 배열·songNo·PDF 번호는 그대로)
  const orderIndexCache = {};
  function orderIndexMap(instId) {
    if (!orderIndexCache[instId]) {
      const m = new Map();
      instOf(instId).songs.forEach((s, i) => m.set(s, i));
      orderIndexCache[instId] = m;
    }
    return orderIndexCache[instId];
  }
  function sortByNewest(instId, list) {
    const ord = orderIndexMap(instId);
    return list.slice().sort((a, b) => {
      const da = a.date || "", db = b.date || "";
      if (da !== db) return da < db ? 1 : -1;
      return (ord.get(a) || 0) - (ord.get(b) || 0);
    });
  }
  function songsInGenre(instId) {
    const g = state.genre[instId];
    return sortByNewest(instId, genreBase(instId).filter(s => g === "all" || s.genre === g));
  }
  function haystack(instId, s) {
    const mr = mrOf(instId, s) ? "피아노 mr 반주 mp3" : "mr 없음";
    if (instId === "25") {
      const k = keyInfo25(s);
      const kind = "25현 독주 solo 양손 초급 중급 왼손";
      const keyWords = s.keySig === "Eb" ? "eb e♭ 내림마" : "ab a♭ 내림가";
      return [s.title, s.artist, s.sub || "", s.genre || "", s.difficulty || "", k.short, k.pill, k.name, k.sig, keyWords, kind, "pdf", mr].join(" ").toLowerCase();
    }
    const kind = isDuet12(s) ? "2중주 duet" : "단선율 single";
    return [s.title, s.artist, s.sub || "", s.genre || "", kind, "12현", "pdf", mr].join(" ").toLowerCase();
  }
  function visibleSongs(instId) {
    const q = (state.query[instId] || "").toLowerCase().trim();
    const toks = q ? q.split(/\s+/) : [];
    return songsInGenre(instId).filter(s => {
      if (!toks.length) return true;
      const hay = haystack(instId, s);
      return toks.every(t => hay.indexOf(t) >= 0);
    });
  }
  function listSummaryText(instId, list) {
    const ins = instOf(instId);
    const parts = [ins.label];
    if (instId === "25" && state.key25 !== "all") parts.push(state.key25 === "Eb" ? "E♭ · ♭3" : "A♭ · ♭4");
    parts.push(state.genre[instId] === "all" ? "전체" : state.genre[instId]);
    let txt = parts.join(" · ") + " " + list.length + "곡";
    if (list.length !== ins.songs.length) txt += " · 전체 " + ins.songs.length + "곡";
    if (state.query[instId]) txt += " · ‘" + state.query[instId] + "’ 검색";
    return txt;
  }

  // ---------- 머리글 개수 ----------
  function renderCounts() {
    const cc = byId("cartCount"), wc = byId("wishCount");
    if (cc) { cc.textContent = String(cart.length); cc.classList.toggle("has", cart.length > 0); }
    if (wc) { wc.textContent = String(wish.length); wc.classList.toggle("has", wish.length > 0); }
    const dcc = byId("drawerCartCount"), dwc = byId("drawerWishCount");
    if (dcc) dcc.textContent = String(cart.length);
    if (dwc) dwc.textContent = String(wish.length);
  }

  // ---------- 악기 탭 ----------
  function renderInstTabs() {
    const el = byId("instTabs");
    if (!el) return;
    el.innerHTML = "";
    INST_ORDER.forEach(id => {
      const ins = instOf(id);
      const b = document.createElement("button");
      b.type = "button";
      b.className = "inst-tab" + (state.inst === id ? " on" : "");
      b.setAttribute("role", "tab");
      b.dataset.inst = id;
      b.setAttribute("aria-selected", state.inst === id ? "true" : "false");
      b.innerHTML = esc(ins.label) + " <small>(" + ins.songs.length + ")</small>";
      b.addEventListener("click", () => setInst(id));
      el.appendChild(b);
    });
  }
  function setInst(id) {
    if (!INSTRUMENTS[id] || state.inst === id) return;
    state.inst = id;
    const searchEl = byId("searchInput");
    if (searchEl) searchEl.value = state.query[id] || "";
    renderInstTabs();
    renderGenreTabs();
    renderKeyTabs();
    renderGrid();
  }

  // ---------- 장르 탭 ----------
  function renderGenreTabs() {
    const el = byId("genreTabs");
    if (!el) return;
    const instId = state.inst, ins = instOf(instId);
    const base = genreBase(instId);
    const items = [{ key: "all", label: "전체", n: base.length }].concat(ins.genres.map(g => ({
      key: g, label: g, n: base.filter(s => s.genre === g).length
    })));
    el.innerHTML = "";
    items.forEach(it => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "genre-tab" + (state.genre[instId] === it.key ? " on" : "");
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", state.genre[instId] === it.key ? "true" : "false");
      b.dataset.genre = it.key;
      b.appendChild(document.createTextNode(it.label + " "));
      const sm = document.createElement("small");
      sm.textContent = String(it.n);
      b.appendChild(sm);
      b.addEventListener("click", () => {
        if (state.genre[instId] === it.key) return;
        state.genre[instId] = it.key;
        renderGenreTabs();
        renderGrid();
      });
      el.appendChild(b);
    });
  }

  // ---------- 25현 조율 탭 ----------
  function renderKeyTabs() {
    const el = byId("keyTabs");
    if (!el) return;
    const instId = state.inst;
    if (instId !== "25") {
      el.hidden = true;
      el.innerHTML = "";
      return;
    }
    el.hidden = false;
    el.innerHTML = "";
    const nEb = SONGS25.filter(s => s.keySig === "Eb").length;
    const nAb = SONGS25.filter(s => s.keySig === "Ab").length;
    const items = [
      { key: "all", label: "전체", n: SONGS25.length },
      { key: "Eb", label: "E♭ · ♭3", n: nEb },
      { key: "Ab", label: "A♭ · ♭4", n: nAb }
    ];
    items.forEach(it => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "key-tab" + (state.key25 === it.key ? " on" : "");
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", state.key25 === it.key ? "true" : "false");
      b.dataset.key = it.key;
      b.appendChild(document.createTextNode(it.label + " "));
      const sm = document.createElement("small");
      sm.textContent = String(it.n);
      b.appendChild(sm);
      b.addEventListener("click", () => {
        if (state.key25 === it.key) return;
        state.key25 = it.key;
        renderKeyTabs();
        renderGenreTabs();
        renderGrid();
      });
      el.appendChild(b);
    });
  }

  // ---------- 타이포 표지 (한지 카드) ----------
  function coverInner(instId, s) {
    const no = songNo(instId, s);
    const badge = instId === "25" ? "25현 독주" : (isDuet12(s) ? "2중주" : "단선율");
    const isDuet = instId === "12" && isDuet12(s);
    const footMeta = instId === "25" ? (keyInfo25(s).short + " · 초급/중급") : ((s.meter || "") + " · " + (s.tempo || ""));
    const isNew = isNewSong(instId, s);
    return `
      <span class="gc-top"><span class="gc-genre">${esc(s.genre || instOf(instId).label)}</span><span class="gc-top-r">${isNew ? '<span class="new-badge">NEW</span>' : ""}<span class="gc-no">No.${no}</span></span></span>
      <span class="gc-mid"><span class="gc-title">${esc(s.title)}</span><span class="gc-artist">${esc(s.artist)}</span></span>
      <span class="gc-foot"><span class="arr-badge${isDuet ? " duet" : ""}">${esc(badge)}</span><span class="gc-meta">${esc(footMeta)}</span></span>`;
  }

  function cardHtml(instId, s) {
    const key = keyOf(instId, s);
    const inCart = cart.indexOf(key) >= 0;
    const inWish = wish.indexOf(key) >= 0;
    const shortTitle = String(s.title).split(" (")[0];
    const shortArtist = String(s.artist || "").split(" (")[0];
    const isNew = isNewSong(instId, s);
    const dateTxt = fmtDate(s.date);
    let metaTxt;
    if (instId === "25") {
      const k = keyInfo25(s);
      metaTxt = k.short + " · " + (s.difficulty || "");
    } else {
      metaTxt = (isDuet12(s) ? "2중주" : "단선율") + " · " + (s.meter || "");
    }
    return `
      <article class="genreCard" data-key="${esc(key)}" data-date="${esc(s.date || "")}">
        <a class="gc-link" href="${hashFor(key)}" data-song-key="${esc(key)}" aria-label="${esc(shortTitle)} 상세 보기">
          <div class="genreCover">${coverInner(instId, s)}</div>
        </a>
        <div class="card-body">
          <div class="card-title-row">
            <h3 class="card-title"><a href="${hashFor(key)}" data-song-key="${esc(key)}">${esc(shortTitle)}</a></h3>
            <button class="genreHeart${inWish ? " on" : ""}" type="button" data-wish-key="${esc(key)}" aria-pressed="${inWish ? "true" : "false"}" aria-label="${esc(shortTitle)} ${inWish ? "찜 해제" : "찜하기"}">${inWish ? "♥" : "♡"}</button>
          </div>
          <p class="card-sub">${esc(shortArtist)} · ${esc(metaTxt)}</p>
          ${dateTxt ? `<p class="card-date${isNew ? " is-new" : ""}">${esc(dateTxt)} 등록</p>` : ""}
          <div class="card-foot">
            <span class="card-price">${fmtWon(priceOf(instId, s))}</span>
            <button class="genreAdd${inCart ? " in" : ""}" type="button" data-cart-key="${esc(key)}" aria-pressed="${inCart ? "true" : "false"}" aria-label="${esc(shortTitle)} ${inCart ? "장바구니에서 빼기" : "장바구니 담기"}">${inCart ? "담김 ✓" : "장바구니 담기"}</button>
          </div>
        </div>
      </article>`;
  }

  function renderGrid() {
    const grid = byId("genreGrid"), empty = byId("genreEmpty"), result = byId("genreResult");
    if (!grid) return;
    const list = visibleSongs(state.inst);
    grid.innerHTML = list.map(s => cardHtml(state.inst, s)).join("");
    if (empty) {
      if (!list.length) {
        empty.hidden = false;
        empty.innerHTML = `<b>조건에 맞는 곡이 없어요</b>검색어나 장르·조율 탭을 바꿔 보세요.<br><button class="btn btn-sm" type="button" id="resetFilter">전체 곡 보기</button>`;
      } else {
        empty.hidden = true;
        empty.innerHTML = "";
      }
    }
    if (result) result.textContent = listSummaryText(state.inst, list);
  }

  // ---------- 장바구니 · 찜 ----------
  function addToCart(key, silent) {
    if (!songByKey(key)) return;
    if (cart.indexOf(key) < 0) {
      cart.push(key);
      saveIds(STORE.cartKey, cart);
      if (!silent) toast("장바구니에 담았어요.");
    }
    refreshShopUI();
  }
  function toggleCart(key) {
    if (!songByKey(key)) return;
    const i = cart.indexOf(key);
    if (i >= 0) { cart.splice(i, 1); saveIds(STORE.cartKey, cart); toast("장바구니에서 뺐어요."); }
    else { cart.push(key); saveIds(STORE.cartKey, cart); toast("장바구니에 담았어요."); }
    refreshShopUI();
  }
  function toggleWish(key) {
    if (!songByKey(key)) return;
    const i = wish.indexOf(key);
    if (i >= 0) { wish.splice(i, 1); saveIds(STORE.wishKey, wish); toast("찜한 곡에서 뺐어요."); }
    else { wish.push(key); saveIds(STORE.wishKey, wish); toast("찜한 곡에 추가했어요."); }
    refreshShopUI();
  }
  function refreshShopUI() {
    renderCounts();
    renderGrid();
    syncDetailButtons();
    const drawer = byId("shopDrawer");
    if (drawer && !drawer.hidden) renderDrawer();
    const mp = byId("purchasesBackdrop");
    if (mp && !mp.hidden) renderPurchasesModal();
  }

  // 결제 4단계 표시 (장바구니 → 주문 정보 → 결제 → 완료)
  function paintSteps(rootId, current) {
    const root = byId(rootId);
    if (!root) return;
    $all("li", root).forEach(li => {
      const n = Number(li.dataset.step || 0);
      li.classList.toggle("on", n === current);
      li.classList.toggle("done", n < current);
      if (n === current) li.setAttribute("aria-current", "step");
      else li.removeAttribute("aria-current");
    });
  }

  // ---------- 예전 버건디 목록의 찜(genreSaved)을 새 찜 목록으로 합친다 ----------
  function migrateLegacyWish() {
    try {
      const raw = localStorage.getItem("genreSaved");
      if (!raw) return;
      const old = JSON.parse(raw);
      if (Array.isArray(old) && old.length) {
        const merged = wish.slice();
        old.forEach(id => {
          if (typeof id !== "string") return;
          const k = "12::" + id;
          if (merged.indexOf(k) < 0 && findSong("12", id)) merged.push(k);
        });
        wish = merged;
        saveIds(STORE.wishKey, wish);
      }
      localStorage.removeItem("genreSaved");
    } catch (e) {}
  }

  // ---------- 장바구니 · 찜 드로어 ----------
  function miniThumb(instId, s) {
    return `<span class="d-thumb" aria-hidden="true"><b>No.${songNo(instId, s)}</b><span>${instId === "25" ? "25현 독주" : (isDuet12(s) ? "12현 2중주" : "12현 단선율")}</span></span>`;
  }
  function cartLine(it) {
    return `- ${it.s.title} (${it.s.artist}) [${instOf(it.inst).label} · ${kindLabel(it.inst, it.s)}]`;
  }
  function renderDrawer() {
    const body = byId("drawerBody"), foot = byId("drawerFoot");
    const tabCart = byId("tabCart"), tabWish = byId("tabWish");
    if (!body || !foot) return;
    const onCart = state.drawerTab !== "wish";
    paintSteps("drawerSteps", 1);
    if (tabCart) { tabCart.classList.toggle("on", onCart); tabCart.setAttribute("aria-selected", onCart ? "true" : "false"); }
    if (tabWish) { tabWish.classList.toggle("on", !onCart); tabWish.setAttribute("aria-selected", !onCart ? "true" : "false"); }
    renderCounts();

    if (onCart) {
      const items = cart.map(songByKey).filter(Boolean);
      if (!items.length) {
        body.innerHTML = `<div class="drawer-empty"><b>장바구니가 비어 있어요</b>마음에 드는 곡의 ‘장바구니 담기’를 눌러 보세요.</div>`;
        foot.hidden = true;
        foot.innerHTML = "";
        return;
      }
      body.innerHTML = items.map(it => {
        const s = it.s, instId = it.inst, key = it.key;
        return `
        <article class="d-item">
          ${miniThumb(instId, s)}
          <div class="d-info">
            <h3 class="d-item-title">${esc(s.title)}</h3>
            <p class="d-item-sub">${esc(s.artist)}</p>
            <p class="d-item-meta">${esc(instOf(instId).label)} · ${esc(kindLabel(instId, s))} · ${fileLabel(instId, s)}</p>
          </div>
          <div class="d-item-side">
            <span class="d-item-price">${fmtWon(priceOf(instId, s))}</span>
            <button class="d-remove" type="button" data-cart-key="${esc(key)}" aria-label="${esc(s.title)} 장바구니에서 빼기">빼기</button>
          </div>
        </article>`;
      }).join("");
      const total = items.reduce((sum, it) => sum + priceOf(it.inst, it.s), 0);
      foot.hidden = false;
      foot.innerHTML = `
        <div class="sum-row"><span>예상 합계 <small style="font-weight:500;color:var(--muted);font-size:11px">(${items.length}곡)</small></span><b>${fmtWon(total)}</b></div>
        <p class="sum-note">${previewLockEnabled()
          ? (PAY_CFG.mode === "live"
            ? "결제 후 전체 악보·PDF·완곡 MR이 바로 열려요 · 토스페이먼츠 결제창"
            : "결제 후 전체 악보·PDF·완곡 MR이 바로 열려요 · 테스트 결제 모드(실제 청구 없음)")
          : "정식 판매 전 예정가 · 곡별 1개씩 · 회원가입과 실제 결제는 아직 연동되지 않았어요."}</p>
        <div class="foot-actions">
          <button class="btn" type="button" id="drawerInquiry">문의서로 담기</button>
          <button class="btn btn-accent" type="button" id="drawerPay">결제 진행 →</button>
        </div>
        <div class="pay-notice" id="payNotice" hidden>${previewLockEnabled()
          ? "미결제 곡은 앞 " + Number(PAY_CFG.previewBars || 12) + "마디 미리보기와 " + Number(PAY_CFG.previewSeconds || 20) + "초 미리듣기만 열려요. 결제를 마치면 전체 악보·PDF·완곡 MR이 즉시 잠금 해제됩니다."
          : "회원가입과 실제 결제는 아직 연동되지 않았어요. 지금은 담긴 곡 목록을 ‘문의서로 담기’로 주문·레슨 문의에 그대로 쓸 수 있어요."}</div>`;
      const pay = byId("drawerPay"), inq = byId("drawerInquiry"), notice = byId("payNotice");
      if (pay) pay.addEventListener("click", () => {
        if (previewLockEnabled()) { openCheckout(); return; }
        if (notice) notice.hidden = false;
        toast("회원가입과 실제 결제는 아직 연동되지 않았어요.");
      });
      if (inq) inq.addEventListener("click", () => {
        if (!cart.length) return;
        closeDrawer();
        openInquiry("", { fromCart: true });
      });
    } else {
      const items = wish.map(songByKey).filter(Boolean);
      foot.hidden = true;
      foot.innerHTML = "";
      if (!items.length) {
        body.innerHTML = `<div class="drawer-empty"><b>아직 찜한 곡이 없어요</b>곡 표지의 ♡나 상세 화면의 ‘찜하기’를 눌러 찜한 곡을 모아 보세요.</div>`;
        return;
      }
      body.innerHTML = items.map(it => {
        const s = it.s, instId = it.inst, key = it.key;
        const inCart = cart.indexOf(key) >= 0;
        return `
        <article class="d-item">
          ${miniThumb(instId, s)}
          <div class="d-info">
            <h3 class="d-item-title">${esc(s.title)}</h3>
            <p class="d-item-sub">${esc(s.artist)}</p>
            <p class="d-item-meta">${esc(instOf(instId).label)} · ${esc(kindLabel(instId, s))} · ${fileLabel(instId, s)}</p>
          </div>
          <div class="d-item-side">
            <span class="d-item-price">${fmtWon(priceOf(instId, s))}</span>
            <span style="display:flex;gap:8px;align-items:center">
              <button class="d-item-add${inCart ? " in" : ""}" type="button" data-wish-cart="${esc(key)}" aria-pressed="${inCart ? "true" : "false"}">${inCart ? "담김" : "담기"}</button>
              <button class="d-remove" type="button" data-wish-key="${esc(key)}" aria-label="${esc(s.title)} 찜 해제">빼기</button>
            </span>
          </div>
        </article>`;
      }).join("");
    }
  }
  function openDrawer(tab) {
    state.drawerTab = tab === "wish" ? "wish" : "cart";
    byId("drawerBackdrop").hidden = false;
    byId("shopDrawer").hidden = false;
    document.body.classList.add("no-scroll");
    renderDrawer();
    const closeBtn = byId("drawerClose");
    if (closeBtn) closeBtn.focus();
  }
  function closeDrawer() {
    const drawer = byId("shopDrawer");
    if (!drawer || drawer.hidden) return;
    drawer.hidden = true;
    byId("drawerBackdrop").hidden = true;
    const modal = byId("inquiryBackdrop");
    if (!modal || modal.hidden) document.body.classList.remove("no-scroll");
  }

  // ---------- MR 플레이어 (배속 · A-B 구간 반복) ----------
  const Player = (function () {
    let audio = null, boundKey = null, rate = state.rate;
    let ab = { a: null, b: null, active: false };
    let seeking = false, raf = 0, dur = 0;

    function el(id) { return document.getElementById(id); }

    function updateDur() {
      if (audio && isFinite(audio.duration) && audio.duration > 0) dur = audio.duration;
      const durEl = el("mrDur"); if (durEl) durEl.textContent = fmtTime(dur);
      const seek = el("mrSeek"); if (seek && dur > 0) seek.max = String(dur);
      paintSeek();
      syncAB();
    }
    function paintSeek() {
      const seek = el("mrSeek");
      if (!seek) return;
      const max = parseFloat(seek.max) || dur || 0;
      const val = parseFloat(seek.value) || 0;
      const p = max > 0 ? Math.max(0, Math.min(100, (val / max) * 100)) : 0;
      seek.style.setProperty("--p", p.toFixed(2) + "%");
    }
    function paintTime() {
      if (!audio) return;
      const curEl = el("mrCur"); if (curEl) curEl.textContent = fmtTime(audio.currentTime);
      const seek = el("mrSeek");
      if (seek && !seeking) {
        const max = parseFloat(seek.max) || 0;
        seek.value = String(max > 0 ? Math.min(audio.currentTime, max) : 0);
        paintSeek();
      }
    }
    function setPlaying(on) {
      const card = el("playerCard"); if (card) card.classList.toggle("is-playing", !!on);
      const b = el("mrPlay");
      if (b) { b.setAttribute("aria-label", on ? "일시정지" : "재생"); b.setAttribute("aria-pressed", on ? "true" : "false"); }
    }
    function setRateUi() {
      $all("#playerCard [data-speed]").forEach(b => {
        const on = Math.abs((parseFloat(b.dataset.speed) || 1) - rate) < 0.001;
        b.classList.toggle("on", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
    }
    function setRate(r) {
      const v = parseFloat(r);
      if (!isFinite(v) || v <= 0) return;
      rate = v;
      state.rate = v;
      if (audio) { try { audio.playbackRate = v; audio.defaultPlaybackRate = v; } catch (e) {} }
      setRateUi();
    }
    function syncAB() {
      const btnA = el("abSetA"), btnB = el("abSetB"), clear = el("abClear"), status = el("abStatus");
      const range = el("abRange"), bar = el("abRangeBar");
      if (btnA) { btnA.textContent = ab.a == null ? "A 지점" : "A " + fmtTime(ab.a); btnA.classList.toggle("set", ab.a != null); }
      if (btnB) {
        btnB.textContent = ab.b == null ? "B 지점" : "B " + fmtTime(ab.b);
        btnB.classList.toggle("set", ab.b != null);
        btnB.classList.toggle("on", !!ab.active);
      }
      if (clear) clear.disabled = ab.a == null && ab.b == null;
      const hasRange = ab.a != null && ab.b != null && dur > 0;
      if (range) {
        range.hidden = !hasRange;
        if (hasRange && bar) {
          bar.style.left = (ab.a / dur * 100).toFixed(2) + "%";
          bar.style.width = Math.max(0, ((ab.b - ab.a) / dur) * 100).toFixed(2) + "%";
        }
      }
      if (status) {
        if (hasRange && ab.active) status.innerHTML = `A–B 구간 반복 중 · <b>${fmtTime(ab.a)} ~ ${fmtTime(ab.b)}</b>`;
        else if (ab.a != null && ab.b == null) status.innerHTML = `A 지점 <b>${fmtTime(ab.a)}</b> 지정됨 · B 지점을 지정하면 반복이 시작돼요.`;
        else if (hasRange) status.innerHTML = `A <b>${fmtTime(ab.a)}</b> · B <b>${fmtTime(ab.b)}</b> 지정됨 · 재생 중 B에서 A로 돌아가요.`;
        else status.textContent = "A 지점은 반복 시작, B 지점은 반복 끝이에요.";
      }
    }
    function loopTick() {
      if (!audio || audio.paused) return;
      if (ab.active && ab.a != null && ab.b != null && audio.currentTime >= ab.b - 0.02) {
        try { audio.currentTime = ab.a; } catch (e) {}
        paintTime();
      }
      raf = requestAnimationFrame(loopTick);
    }
    function setA() {
      if (!audio) return;
      ab.a = audio.currentTime;
      if (ab.b != null && ab.b <= ab.a + 0.3) ab.b = null;
      ab.active = !!(ab.a != null && ab.b != null);
      syncAB();
      toast(ab.b != null ? `A ${fmtTime(ab.a)} ~ B ${fmtTime(ab.b)} 구간을 반복해요.` : `A 지점을 ${fmtTime(ab.a)}에 지정했어요. 이제 B 지점을 지정해 주세요.`);
    }
    function setB() {
      if (!audio) return;
      if (ab.a == null) { toast("먼저 A 지점을 지정해 주세요."); return; }
      const t = audio.currentTime;
      if (t <= ab.a + 0.3) { toast("B 지점은 A 지점보다 0.3초 이상 뒤에 지정해 주세요."); return; }
      ab.b = t;
      ab.active = true;
      syncAB();
      toast(`A ${fmtTime(ab.a)} ~ B ${fmtTime(ab.b)} 구간 반복을 시작해요.`);
    }
    function clearAB() {
      ab = { a: null, b: null, active: false };
      syncAB();
      toast("A-B 구간 반복을 해제했어요.");
    }
    function unbind() {
      cancelAnimationFrame(raf);
      raf = 0;
      if (audio) { try { audio.pause(); } catch (e) {} }
      audio = null;
      boundKey = null;
      ab = { a: null, b: null, active: false };
      dur = 0;
      seeking = false;
    }
    function bind(audioEl, songKey, info) {
      unbind();
      audio = audioEl || null;
      boundKey = songKey || null;
      ab = { a: null, b: null, active: false };
      dur = info && info.dur ? info.dur : 0;
      setPlaying(false);
      setRateUi();
      syncAB();
      if (!audio) return;

      try { audio.playbackRate = rate; audio.defaultPlaybackRate = rate; } catch (e) {}
      audio.addEventListener("play", () => { setPlaying(true); cancelAnimationFrame(raf); raf = requestAnimationFrame(loopTick); });
      audio.addEventListener("pause", () => { setPlaying(false); cancelAnimationFrame(raf); });
      audio.addEventListener("ended", () => {
        if (ab.active && ab.a != null) {
          try { audio.currentTime = ab.a; const p = audio.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
          return;
        }
        setPlaying(false);
        paintTime();
      });
      audio.addEventListener("timeupdate", () => { if (!seeking) paintTime(); });
      audio.addEventListener("loadedmetadata", updateDur);
      audio.addEventListener("durationchange", updateDur);

      const play = el("mrPlay");
      if (play) play.addEventListener("click", () => {
        if (!audio) return;
        if (audio.paused) { const p = audio.play(); if (p && p.catch) p.catch(() => {}); }
        else audio.pause();
      });
      $all("#playerCard [data-speed]").forEach(b => b.addEventListener("click", () => setRate(b.dataset.speed)));
      const btnA = el("abSetA"); if (btnA) btnA.addEventListener("click", setA);
      const btnB = el("abSetB"); if (btnB) btnB.addEventListener("click", setB);
      const btnC = el("abClear"); if (btnC) btnC.addEventListener("click", clearAB);
      const seek = el("mrSeek");
      if (seek) {
        seek.addEventListener("input", () => {
          seeking = true;
          const curEl = el("mrCur"); if (curEl) curEl.textContent = fmtTime(parseFloat(seek.value) || 0);
          paintSeek();
        });
        const commit = () => {
          if (!audio) { seeking = false; return; }
          const v = parseFloat(seek.value) || 0;
          try { audio.currentTime = v; } catch (e) {}
          seeking = false;
          paintTime();
        };
        seek.addEventListener("change", commit);
        seek.addEventListener("pointerup", commit);
      }
      updateDur();
      paintTime();
    }
    function getState() {
      return { boundKey, rate, ab: { a: ab.a, b: ab.b, active: ab.active }, dur, playing: !!(audio && !audio.paused), currentTime: audio ? audio.currentTime : 0 };
    }
    return { bind, unbind, setRate, getState };
  })();

  // ---------- 곡 상세 ----------
  function navFor(instId, s) {
    const list = visibleSongs(instId);
    if (list.indexOf(s) >= 0) return list;
    const g = songsInGenre(instId);
    return g.indexOf(s) >= 0 ? g : instOf(instId).songs.slice();
  }

  function syncDetailButtons() {
    const key = state.currentKey;
    if (!key) return;
    const it = songByKey(key);
    if (!it) return;
    const cb = byId("detailCartBtn");
    if (cb) {
      const on = cart.indexOf(key) >= 0;
      cb.classList.toggle("in", on);
      cb.classList.toggle("btn-accent", !on);
      cb.setAttribute("aria-pressed", on ? "true" : "false");
      cb.textContent = on ? "장바구니에 담김 ✓" : "장바구니 담기";
    }
    const wb = byId("detailWishBtn");
    if (wb) {
      const on = wish.indexOf(key) >= 0;
      wb.classList.toggle("wish-on", on);
      wb.setAttribute("aria-pressed", on ? "true" : "false");
      wb.textContent = on ? "♥ 찜한 곡" : "♡ 찜하기";
    }
    const db = byId("doneBtn");
    if (db) {
      const on = isDone(key);
      db.classList.toggle("done-on", on);
      db.setAttribute("aria-pressed", on ? "true" : "false");
      db.textContent = on ? "연주 완료 ✓" : "연주 완료 표시";
    }
  }

  function playerHtml(instId, s, key) {
    const mr = mrOf(instId, s);
    const k = instId === "25" ? keyInfo25(s) : null;
    const locked = previewLockEnabled() && !isOwnedKey(key);
    const prevSec = Number(PAY_CFG.previewSeconds || 20);
    if (!mr) {
      return `
      <section class="player-card mr-empty" aria-label="피아노 MR 반주 안내">
        <div class="player-head">
          <h2 class="player-title">피아노 MR 반주 <span>아직 없음</span></h2>
          <span class="player-meta">PDF 악보만 제공</span>
        </div>
        <div class="mr-empty-body">
          <p>이 곡은 피아노 MR 반주가 아직 준비되어 있지 않아요. 악보 PDF는 바로 내려받을 수 있고, MR 제작이 필요하면 주문 제작 문의로 요청해 주세요.</p>
          <button class="btn btn-sm" type="button" data-open-inquiry data-inquiry-song="${esc(s.title)} — ${esc(s.artist)} (MR 제작 문의)">이 곡 MR 제작 문의하기</button>
        </div>
      </section>`;
    }
    const fullHref = encodeURI(mr.href);
    const streamHref = previewLockEnabled() ? downloadHref(key, "mr", true) : fullHref;
    const dlHref = previewLockEnabled() ? downloadHref(key, "mr") : fullHref;
    const href = locked ? encodeURI(previewMrHref(instId, s)) : streamHref;
    const shownDur = locked ? prevSec : mr.dur;
    const speedBtns = STORE.rates.map(r =>
      `<button class="speed-btn${Math.abs(r - state.rate) < 0.001 ? " on" : ""}" type="button" data-speed="${r}" aria-pressed="${Math.abs(r - state.rate) < 0.001 ? "true" : "false"}">${r}x</button>`
    ).join("");
    return `
      <section class="player-card${locked ? " is-locked" : ""}" id="playerCard" data-mr-locked="${locked ? "1" : "0"}" aria-label="피아노 MR 반주 플레이어">
        <div class="player-head">
          <h2 class="player-title">피아노 MR 반주 <span>${locked ? "미리듣기" : "연습 플레이어"}${locked ? `<em class="preview-badge">${prevSec}초 미리듣기</em>` : ""}</span></h2>
          <span class="player-meta">${locked
            ? `♩=${mr.bpm} · ${mr.bars}마디 · 미리듣기 ${prevSec}초 · MP3`
            : `♩=${mr.bpm} · ${mr.bars}마디 · ${fmtTime(mr.dur)} · MP3`}</span>
        </div>
        <div class="player-main">
          <button class="play-btn" id="mrPlay" type="button" aria-label="재생" aria-pressed="false">
            <svg class="ico-play" viewBox="0 0 20 20" aria-hidden="true"><path d="M6.5 4.2v11.6c0 .5.6.9 1 .6l9-5.8c.4-.3.4-.9 0-1.2l-9-5.8c-.4-.3-1 0-1 .6z" fill="currentColor"/></svg>
            <svg class="ico-pause" viewBox="0 0 20 20" aria-hidden="true"><rect x="4.6" y="3.6" width="3.8" height="12.8" rx="1" fill="currentColor"/><rect x="11.6" y="3.6" width="3.8" height="12.8" rx="1" fill="currentColor"/></svg>
          </button>
          <div class="player-track">
            <div class="player-times"><span id="mrCur">0:00</span><span id="mrDur">${fmtTime(shownDur)}</span></div>
            <div class="ab-track">
              <div class="ab-range" id="abRange" hidden><span id="abRangeBar"></span></div>
              <input class="seek" id="mrSeek" type="range" min="0" max="${shownDur}" step="0.1" value="0" aria-label="재생 위치">
            </div>
          </div>
        </div>
        <div class="player-controls">
          <div class="ctrl-group" role="group" aria-label="재생 배속">
            <span class="ctrl-label">배속</span>${speedBtns}
          </div>
          <div class="ctrl-group" role="group" aria-label="A-B 구간 반복">
            <span class="ctrl-label">구간 반복</span>
            <button class="ab-btn" id="abSetA" type="button">A 지점</button>
            <button class="ab-btn" id="abSetB" type="button">B 지점</button>
            <button class="ab-btn" id="abClear" type="button" disabled>반복 해제</button>
          </div>
        </div>
        <p class="ab-status" id="abStatus">A 지점은 반복 시작, B 지점은 반복 끝이에요.</p>
        <div class="player-foot">
          <p class="player-note">${locked
            ? `🔒 미리듣기 ${prevSec}초만 재생됩니다. <b>결제 후 완곡 MR(${fmtTime(mr.dur)})이 잠금 해제</b>돼요. 첫 1마디는 차임 카운트인이에요.${instId === "25" ? " 가이드 선율(바이올린)이 오른손 멜로디를 안내해요." : ""}`
            : `첫 1마디는 차임 카운트인이에요. 카운트에 맞춰 악보 1마디로 들어가세요.${instId === "25" ? " 가이드 선율(바이올린)이 오른손 멜로디를 안내해요." : ""}`}</p>
          <div class="player-links">${locked
            ? `<button class="text-link" type="button" data-need-pay="${esc(key)}">🔒 완곡 MR 내려받기 (결제 후)</button>`
            : `<a class="text-link" href="${esc(dlHref)}" download="${esc(mrDownloadName(instId, s))}">이 곡 MP3 내려받기</a>`}</div>
        </div>
        <audio class="mr-audio" id="mrAudio" preload="metadata" src="${esc(href)}" data-preview="${locked ? "1" : "0"}"></audio>
      </section>`;
  }

  const LEGEND12 = {
    duet: '<span><b>위 단</b> 가야금 1 · 주선율+가사</span><span><b>아래 단</b> 가야금 2 · 베이스·분산화음</span><span><b>숫자</b> 현 번호 1~12</span>',
    part1: '<span><b>가야금 1파트</b> 주선율 + 가사</span><span><b>위 숫자</b> 현 번호 1~12</span>',
    part2: '<span><b>가야금 2파트</b> 저음 베이스 + 분산화음</span><span><b>위 숫자</b> 현 번호 1~12</span>',
    single: '<span><b>위 숫자</b> 현 번호 1~12</span><span><b>아래 가사</b> 노랫말</span>'
  };
  const LEGEND25 = {
    easy: '<span><b>위 단</b> 오른손 · 주선율+가사</span><span><b>아래 단</b> 왼손 · 초급 (베이스·5도 1~2음)</span>',
    mid: '<span><b>위 단</b> 오른손 · 주선율+가사</span><span><b>아래 단</b> 왼손 · 중급 (4분음표 분산화음)</span>'
  };

  // 12현 score.js · 25현 score25.js 공통 렌더 호출 (maxBars 를 주면 앞 maxBars 마디 미리보기)
  function renderScoreMarkup(instId, s, mode, maxBars) {
    const opts = maxBars ? { maxBars: maxBars } : undefined;
    if (instId === "25") return RENDER25 ? RENDER25(s, mode || state.lh25, opts) : "";
    const m = mode || (isDuet12(s) ? "duet" : "single");
    return RENDER12 ? RENDER12(s, m, opts) : "";
  }

  function renderDetail(key) {
    const body = byId("detailBody");
    if (!body) return;
    const it = songByKey(key);
    if (!it) return;
    const instId = it.inst, s = it.s;
    const ins = instOf(instId);
    const duet = instId === "12" && isDuet12(s);
    const mr = mrOf(instId, s);
    const inCart = cart.indexOf(key) >= 0;
    const inWish = wish.indexOf(key) >= 0;
    const done = isDone(key);
    const owned = isOwnedKey(key);
    const locked = !owned;                 // previewOnly=false 면 항상 false
    const prevBars = Number(PAY_CFG.previewBars || 12);
    const prevSec = Number(PAY_CFG.previewSeconds || 20);
    const maxBars = locked ? prevBars : 0;
    const pdfHrefVal = previewLockEnabled() && !locked
      ? downloadHref(key, "pdf")
      : encodeURI(pdfHref(instId, s));
    const pdfOpenVal = previewLockEnabled() && !locked ? pdfHrefVal + "&inline=1" : pdfHrefVal;
    const no = songNo(instId, s);
    const nav = navFor(instId, s);
    const ni = nav.indexOf(s);
    const isNew = isNewSong(instId, s);
    const dateTxt = fmtDate(s.date);

    let partsHtml = "";
    if (instId === "12" && duet) {
      partsHtml = `
      <div class="part-tabs" role="tablist" aria-label="악보 보기 선택">
        <button type="button" class="part-tab on" data-mode="duet" role="tab" aria-selected="true">2중주 전체</button>
        <button type="button" class="part-tab" data-mode="part1" role="tab" aria-selected="false">가야금 1</button>
        <button type="button" class="part-tab" data-mode="part2" role="tab" aria-selected="false">가야금 2</button>
      </div>`;
    } else if (instId === "25") {
      const easyOn = state.lh25 !== "mid";
      partsHtml = `
      <div class="part-tabs" role="tablist" aria-label="왼손 난이도 선택">
        <button type="button" class="part-tab${easyOn ? " on" : ""}" data-mode="easy" role="tab" aria-selected="${easyOn ? "true" : "false"}">초급 (왼손 1~2음)</button>
        <button type="button" class="part-tab${!easyOn ? " on" : ""}" data-mode="mid" role="tab" aria-selected="${!easyOn ? "true" : "false"}">중급 (왼손 화음·분산)</button>
      </div>`;
    }

    let legendHtml;
    if (instId === "25") legendHtml = LEGEND25[state.lh25] || LEGEND25.easy;
    else legendHtml = duet ? LEGEND12.duet : LEGEND12.single;

    const scoreSvg = renderScoreMarkup(instId, s, instId === "25" ? state.lh25 : (duet ? "duet" : "single"), maxBars);
    const remainingBars = Math.max(0, Number(s.bars || (s.measures && s.measures.length) || 0) - prevBars);

    const k25 = instId === "25" ? keyInfo25(s) : null;
    const kicker = instId === "25"
      ? `${esc(s.genre || "25현 가야금")} · No.${no} · 25현 가야금`
      : `${esc(s.genre || "12현 가야금")} · No.${no}`;
    const pills = instId === "25"
      ? `${isNew ? '<span class="new-badge">NEW</span>' : ""}${dateTxt ? `<span class="pill">${esc(dateTxt)} 등록</span>` : ""}
         <span class="pill pill-accent">${esc(s.genre || "")}</span>
         <span class="pill">25현 독주 · 양손 대보표</span>
         <span class="pill ${k25.cls}">${esc(k25.pill)}</span>
         <span class="pill">${esc(s.difficulty || "")}</span>
         <span class="pill">${esc(s.meter)}</span>
         <span class="pill">${esc(s.tempo)}</span>
         <span class="pill">${s.bars}마디</span>`
      : `${isNew ? '<span class="new-badge">NEW</span>' : ""}${dateTxt ? `<span class="pill">${esc(dateTxt)} 등록</span>` : ""}
         <span class="pill pill-accent">${esc(s.genre || "")}</span>
         <span class="pill">${duet ? "2중주 · 가야금 1·2" : "단선율"}</span>
         <span class="pill">${esc(s.meter)}</span>
         <span class="pill">${esc(s.tempo)}</span>
         <span class="pill">${s.bars}마디</span>`;
    const sideNote = instId === "25"
      ? "표지는 곡명·아티스트·장르·조율(키) 정보예요. 오선보는 미리보기와 이 곡 PDF에서 확인할 수 있어요."
      : "표지는 곡명·아티스트·장르·편성 정보예요. 오선보는 미리보기와 이 곡 PDF에서 확인할 수 있어요.";
    const itemDesc = `${mr ? "악보 PDF + 피아노 MR(MP3)" : "악보 PDF"}${instId === "25" ? " · 초급/중급 왼손 수록" : ""}`;
    const priceNote = locked
      ? `${itemDesc} · <b>결제 후 전체 악보·PDF·완곡 MR 잠금 해제</b><br>미리보기 앞 ${prevBars}마디 · 미리듣기 ${prevSec}초 · 디지털 상품(배송 없음)`
      : `${itemDesc} · <b>구매 완료 · 전체 악보·PDF·완곡 MR 이용 가능</b><br>디지털 상품(배송 없음) · 구매 토큰으로 인증된 기기에서 열려요`;

    body.innerHTML = `
      <article class="detail">
        <div class="detail-grid">
          <aside class="detail-side">
            <div class="cover big">${coverInner(instId, s)}</div>
            <p class="detail-side-note">${sideNote}</p>
          </aside>
          <div class="detail-main">
            <header class="d-head">
              <p class="kicker">${kicker}</p>
              <h1 class="d-title">${esc(s.title)}</h1>
              <p class="d-artist">${esc(s.artist)}</p>
              ${s.sub ? `<p class="d-sub">${esc(s.sub)}</p>` : ""}
              <div class="meta-row">${pills}</div>
            </header>

            <div class="d-price-row">
              <div class="d-price">${fmtWon(priceOf(instId, s))}<small>곡별 상품 · 1곡</small></div>
              <div class="d-price-note">${priceNote}</div>
            </div>

            <div class="pay-status ${locked ? "locked" : "owned"}" id="payStatus" data-locked="${locked ? "1" : "0"}">${locked
              ? `🔒 미결제 미리보기 — 앞 ${prevBars}마디 · 미리듣기 ${prevSec}초`
              : `✓ 구매 완료 — 전체 악보 · PDF · 완곡 MR 열림`}</div>

            <div class="d-actions">
              <button class="btn ${inCart ? "in" : "btn-accent"}" type="button" id="detailCartBtn" data-cart-key="${esc(key)}" aria-pressed="${inCart ? "true" : "false"}">${inCart ? "장바구니에 담김 ✓" : "장바구니 담기"}</button>
              <button class="btn${inWish ? " wish-on" : ""}" type="button" id="detailWishBtn" data-wish-key="${esc(key)}" aria-pressed="${inWish ? "true" : "false"}">${inWish ? "♥ 찜한 곡" : "♡ 찜하기"}</button>
              ${locked ? `
              <button class="btn btn-dark btn-lock" type="button" id="detailPdfBtn" data-need-pay="${esc(key)}">🔒 결제 후 PDF 다운로드</button>
              <button class="btn btn-accent" type="button" id="detailBuyBtn" data-buy-key="${esc(key)}">이 곡 결제하고 잠금 해제</button>
              ` : `
              <a class="btn btn-dark" id="detailPdfLink" href="${esc(pdfHrefVal)}" download="${esc(pdfDownloadName(instId, s))}">이 곡 PDF 내려받기</a>
              <a class="btn" id="detailPdfOpen" href="${esc(pdfOpenVal)}" target="_blank" rel="noopener noreferrer">PDF 새 창에서 보기</a>
              `}
              <button class="btn${done ? " done-on" : ""}" type="button" id="doneBtn" aria-pressed="${done ? "true" : "false"}">${done ? "연주 완료 ✓" : "연주 완료 표시"}</button>
            </div>

            ${playerHtml(instId, s, key)}

            <section class="score-section" aria-label="오선보 미리보기">
              <div class="score-head">
                <h2>${locked ? `오선보 미리보기 <span style="font-size:12px;color:var(--muted);font-weight:600">앞 ${prevBars}마디</span>` : "오선보 전체"}</h2>
                <div class="score-tools">
                  ${partsHtml}
                  <button class="btn btn-sm" type="button" id="zoomBtn">크게 보기</button>
                </div>
              </div>
              ${locked ? `<p class="score-preview-note" id="scorePreviewNote"><span>🔒 미결제 미리보기 · <b>앞 ${prevBars}마디 / 전체 ${s.bars}마디</b>만 선명하게</span><span>결제 후 전체 악보·PDF·완곡 MR이 열립니다</span></p>` : ""}
              <div class="legend-row" id="scoreLegend">${legendHtml}</div>
              <div class="score-card">
                <div class="score-scroll" id="scoreScroll">${scoreSvg}</div>
                ${locked ? `<div class="score-lock" id="scoreLock">
                  <div class="score-lock-blur" aria-hidden="true"></div>
                  <div class="score-lock-card">
                    <div class="lock-ico">🔒</div>
                    <h3>나머지 ${remainingBars}마디는 잠겨 있어요</h3>
                    <p><b>결제 후 전체 악보 · PDF · 완곡 MR</b>이 열립니다.<br>지금은 앞 ${prevBars}마디와 ${prevSec}초 미리듣기만 볼 수 있어요.</p>
                    <button class="btn btn-dark" type="button" data-buy-key="${esc(key)}">이 곡 결제하고 전체 보기</button>
                  </div>
                </div>` : ""}
              </div>
            </section>

            <section class="tip-card">
              <div class="tip-label">연주 팁</div>
              <p class="tip-text">${esc(s.tip)}</p>
              <p class="source">${esc(s.source)}</p>
            </section>

            <div class="nav-row">
              <button class="btn" type="button" id="prevBtn" ${ni <= 0 ? "disabled" : ""}>← 이전 곡</button>
              <button class="btn" type="button" id="nextBtn" ${ni >= nav.length - 1 ? "disabled" : ""}>다음 곡 →</button>
            </div>

            <p class="license-note">저작권 안내 — 수록 악보와 MR은 연주·학습용 편곡입니다. 원곡의 저작권은 각 권리자에게 있으며, 가요·OST 등은 유료 판매 전 곡별 이용 허락이 필요할 수 있어요.</p>
          </div>
        </div>
      </article>`;

    // 악보 보기 전환 — 12현 2중주(2중주 전체/가야금 1/가야금 2) · 25현(초급/중급)
    if (instId === "25") {
      const partTabs = $all(".part-tab", body);
      const setMode = mode => {
        state.lh25 = mode === "mid" ? "mid" : "easy";
        try { sessionStorage.setItem("ga_web_25_lh_mode", state.lh25); } catch (e) {}
        partTabs.forEach(t => {
          const on = t.dataset.mode === state.lh25;
          t.classList.toggle("on", on);
          t.setAttribute("aria-selected", on ? "true" : "false");
        });
        const sc = byId("scoreScroll");
        if (!sc || !RENDER25) return;
        sc.classList.remove("zoom");
        sc.innerHTML = renderScoreMarkup("25", s, state.lh25, maxBars);
        const legendEl = byId("scoreLegend");
        if (legendEl) legendEl.innerHTML = LEGEND25[state.lh25];
        const zb = byId("zoomBtn"); if (zb) zb.textContent = "크게 보기";
      };
      partTabs.forEach(t => t.addEventListener("click", () => setMode(t.dataset.mode)));
    } else if (duet) {
      const partTabs = $all(".part-tab", body);
      const legends = { duet: LEGEND12.duet, part1: LEGEND12.part1, part2: LEGEND12.part2 };
      const setMode = mode => {
        partTabs.forEach(t => {
          const on = t.dataset.mode === mode;
          t.classList.toggle("on", on);
          t.setAttribute("aria-selected", on ? "true" : "false");
        });
        const sc = byId("scoreScroll");
        if (!sc) return;
        sc.classList.remove("zoom");
        sc.innerHTML = renderScoreMarkup("12", s, mode, maxBars);
        const legendEl = byId("scoreLegend");
        if (legendEl && legends[mode]) legendEl.innerHTML = legends[mode];
        const zb = byId("zoomBtn"); if (zb) zb.textContent = "크게 보기";
      };
      partTabs.forEach(t => t.addEventListener("click", () => setMode(t.dataset.mode)));
    }

    const zoomBtn = byId("zoomBtn");
    if (zoomBtn) zoomBtn.addEventListener("click", () => {
      const sc = byId("scoreScroll"); if (!sc) return;
      sc.classList.toggle("zoom");
      zoomBtn.textContent = sc.classList.contains("zoom") ? "화면에 맞추기" : "크게 보기";
    });
    const doneBtn = byId("doneBtn");
    if (doneBtn) doneBtn.addEventListener("click", () => {
      const v = !isDone(key);
      setDone(key, v);
      syncDetailButtons();
      toast(v ? "연주 완료로 표시했어요." : "연주 완료 표시를 해제했어요.");
    });
    const prev = byId("prevBtn"), next = byId("nextBtn");
    if (prev && !prev.disabled) prev.addEventListener("click", () => openSong(keyOf(instId, nav[ni - 1]), true));
    if (next && !next.disabled) next.addEventListener("click", () => openSong(keyOf(instId, nav[ni + 1]), true));

    Player.bind(byId("mrAudio"), key, mr ? Object.assign({}, mr, { dur: locked ? prevSec : mr.dur }) : mr);
  }

  function openSong(key, push) {
    const it = songByKey(key);
    if (!it) return;
    closeComplete();
    state.currentKey = it.key;
    const instChanged = state.inst !== it.inst;
    state.inst = it.inst;
    closeDrawer();
    renderInstTabs();
    // 다른 악기(12현↔25현) 곡을 열면 목록·장르/조율 탭도 그 악기로 맞춰 둔다
    // (해시 링크·마이페이지·찜 목록에서 다른 악기 곡을 열었을 때 탭과 목록이 어긋나지 않게)
    if (instChanged) {
      const searchEl = byId("searchInput");
      if (searchEl) searchEl.value = state.query[it.inst] || "";
      renderGenreTabs();
      renderKeyTabs();
      renderGrid();
    }
    const home = byId("homeView"), detail = byId("detailView");
    if (home) home.hidden = true;
    if (detail) detail.hidden = false;
    const crumb = byId("detailCrumb");
    const ins = instOf(it.inst);
    if (crumb) crumb.textContent = `${ins.label} · ${it.s.genre || ""} · ${songNo(it.inst, it.s)} / ${ins.songs.length}`;
    renderDetail(it.key);
    document.title = `${it.s.title} · ${ins.label} 악보 — 야금야금 가야금 스튜디오`;
    if (push) { try { history.pushState({ song: it.key }, "", hashFor(it.key)); } catch (e) {} }
    try { window.scrollTo({ top: 0, behavior: "instant" }); } catch (e) { window.scrollTo(0, 0); }
  }

  function closeDetail(push) {
    if (!state.currentKey && byId("detailView") && byId("detailView").hidden) return;
    Player.unbind();
    state.currentKey = null;
    const home = byId("homeView"), detail = byId("detailView"), body = byId("detailBody"), crumb = byId("detailCrumb");
    if (detail) detail.hidden = true;
    if (home) home.hidden = false;
    if (body) body.innerHTML = "";
    if (crumb) crumb.textContent = "";
    document.title = "야금야금 가야금 스튜디오 · 12현·25현 가야금 악보 전문몰";
    if (push) { try { history.pushState({}, "", location.pathname + location.search + "#catalog"); } catch (e) {} }
  }

  // ---------- 주문 제작 · 레슨 문의서 ----------
  let inquiryTrigger = null;

  function inqArr() {
    const r = document.querySelector('#inquiryForm input[name="arr"]:checked');
    return r ? r.value : "12현 단선율";
  }
  function inqKind() {
    const r = document.querySelector('#inquiryForm input[name="kind"]:checked');
    return r ? r.value : "맞춤 편곡 의뢰";
  }
  function syncInqKind() {
    const isLesson = inqKind() === "레슨 문의";
    const lbl = byId("inqSongLabel"), ta = byId("inqSong");
    if (lbl) lbl.innerHTML = isLesson ? "관심 곡 · 레슨 내용 <em>선택</em>" : "신청 곡 <em>곡명 · 아티스트</em>";
    if (ta) ta.placeholder = isLesson ? "예) 12현 가야금 기초, 가요 반주 레슨 가능 시간대" : "예) 밤편지 (아이유) — 아직 없는 곡도 괜찮아요";
  }
  function inqText() {
    const song = (byId("inqSong").value || "").trim();
    const contact = (byId("inqContact").value || "").trim();
    const memo = (byId("inqMemo").value || "").trim();
    const use = byId("inqUse").value || "";
    const kind = inqKind();
    return [
      "■ 편곡 · 레슨 문의서 — 야금야금 가야금 스튜디오",
      "· 문의 유형: " + kind,
      "· " + (kind === "레슨 문의" ? "관심 곡 · 레슨 내용" : "신청 곡") + ": " + (song || (kind === "레슨 문의" ? "(해당 없음)" : "(미입력)")),
      "· 편성: " + inqArr(),
      "· 용도: " + use,
      "· 연락처: " + (contact || "(미입력)"),
      "· 요청 사항: " + (memo || "없음"),
      "· 안내: 곡별 악보는 사이트에서 바로 결제할 수 있고, 편곡·레슨 문의는 운영자에게 전달해 주세요."
    ].join("\n");
  }
  function updateInqPreview() {
    syncInqKind();
    const pre = byId("inqPreview");
    if (pre) pre.textContent = inqText();
  }
  function openInquiry(presong, opts) {
    opts = opts || {};
    inquiryTrigger = document.activeElement;
    const ta = byId("inqSong");
    if (ta) {
      if (opts.fromCart) {
        const items = cart.map(songByKey).filter(Boolean);
        if (items.length) ta.value = items.map(cartLine).join("\n");
        else toast("장바구니가 비어 있어요.");
      } else if (presong) {
        ta.value = presong;
      }
    }
    closeDrawer();
    byId("inquiryBackdrop").hidden = false;
    document.body.classList.add("no-scroll");
    updateInqPreview();
    setTimeout(() => { if (ta) ta.focus(); }, 20);
  }
  function closeInquiry() {
    const bd = byId("inquiryBackdrop");
    if (!bd || bd.hidden) return;
    bd.hidden = true;
    const drawer = byId("shopDrawer");
    if (!drawer || drawer.hidden) document.body.classList.remove("no-scroll");
    if (inquiryTrigger && inquiryTrigger.focus) { try { inquiryTrigger.focus(); } catch (e) {} }
  }
  function copyInquiry() {
    const songEl = byId("inqSong"), contactEl = byId("inqContact");
    const song = (songEl.value || "").trim();
    const contact = (contactEl.value || "").trim();
    if (inqKind() !== "레슨 문의" && !song) { toast("신청 곡을 먼저 입력해 주세요."); songEl.focus(); return; }
    if (!contact) { toast("답변 받을 연락처를 입력해 주세요."); contactEl.focus(); return; }
    const text = inqText();
    const done = ok => {
      const btn = byId("inqCopy");
      if (ok) {
        toast("문의서를 클립보드에 복사했어요. 문자·메신저로 운영자에게 전달해 주세요.");
        if (btn) { btn.textContent = "복사됨 ✓"; setTimeout(() => { if (btn) btn.textContent = "문의서 복사"; }, 1800); }
      } else {
        toast("복사가 막혀 있어요. 미리보기 글을 길게 눌러 직접 복사해 주세요.");
      }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => done(true)).catch(() => done(fallbackCopy(text)));
    } else {
      done(fallbackCopy(text));
    }
  }
  function fallbackCopy(text) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }

  // ---------- 결제 모달 · 내 구매 내역 (PG 연동 UI) ----------
  function checkoutError(msg) {
    const el = byId("checkoutError");
    if (!el) return;
    if (!msg) { el.hidden = true; el.textContent = ""; return; }
    el.hidden = false;
    el.textContent = msg;
  }
  function showCheckoutStep(n) {
    const s1 = byId("checkoutStep1"), s2 = byId("checkoutStep2");
    if (s1) s1.hidden = n !== 1;
    if (s2) s2.hidden = n !== 2;
    paintSteps("checkoutSteps", n === 1 ? 2 : 3);
  }
  function renderCheckoutItems() {
    const wrap = byId("checkoutItems");
    const totalEl = byId("checkoutTotal");
    if (!wrap) return;
    const items = cart.map(songByKey).filter(Boolean);
    wrap.innerHTML = items.map(it => `
      <div class="checkout-item">
        <div><b>${esc(it.s.title)}</b><small>${esc(instOf(it.inst).label)} · ${esc(kindLabel(it.inst, it.s))} · ${esc(it.s.artist)}</small></div>
        <span class="ci-price">${fmtWon(priceOf(it.inst, it.s))}</span>
      </div>`).join("");
    const total = items.reduce((sum, it) => sum + priceOf(it.inst, it.s), 0);
    if (totalEl) totalEl.textContent = fmtWon(total);
  }
  function openCheckout() {
    if (!previewLockEnabled()) { toast("결제 연동 전입니다."); return; }
    const items = cart.map(songByKey).filter(Boolean);
    if (!items.length) { toast("장바구니가 비어 있어요."); return; }
    closeComplete();
    closeDrawer();
    pendingOrder = null;
    pendingBuyer = null;
    showCheckoutStep(1);
    checkoutError("");
    renderCheckoutItems();
    const note = byId("checkoutModeNote");
    if (note) {
      note.classList.toggle("live", PAY_CFG.mode === "live");
      note.textContent = PAY_CFG.mode === "live" && PAY_CFG.tossClientKey
        ? "토스페이먼츠 결제창으로 이동합니다. 결제를 마치면 자동으로 돌아와 구매 토큰이 발급돼요."
        : (PAY_CFG.mode === "live"
          ? "라이브 모드이지만 tossClientKey가 비어 있어 테스트 결제창으로 진행합니다. config.js를 확인해 주세요."
          : "테스트 결제 모드예요 — 실제 카드 청구 없이 모의 승인으로 결제·잠금 해제 흐름을 검증합니다.");
    }
    const bd = byId("checkoutBackdrop");
    if (!bd) return;
    bd.hidden = false;
    document.body.classList.add("no-scroll");
    const nameEl = byId("buyerName"); if (nameEl) nameEl.focus();
  }
  function openCheckoutForSong(key) {
    if (key && cart.indexOf(key) < 0) addToCart(key, true);
    openCheckout();
  }
  function closeCheckout() {
    const bd = byId("checkoutBackdrop");
    if (!bd || bd.hidden) return;
    bd.hidden = true;
    const other = byId("purchasesBackdrop");
    const comp = byId("completeBackdrop");
    if ((!other || other.hidden) && (!comp || comp.hidden)) document.body.classList.remove("no-scroll");
    pendingOrder = null;
    pendingBuyer = null;
    payBusy = false;
    const btn = byId("checkoutSubmit"); if (btn) btn.disabled = false;
    const mbtn = byId("mockPayApprove"); if (mbtn) mbtn.disabled = false;
    showCheckoutStep(1);
  }
  function loadScriptOnce(src) {
    return new Promise((resolve, reject) => {
      const found = Array.prototype.slice.call(document.querySelectorAll("script[data-src]"))
        .find(s => s.getAttribute("data-src") === src);
      if (found) { resolve(); return; }
      const s = document.createElement("script");
      s.src = src; s.async = true; s.setAttribute("data-src", src);
      s.onload = () => resolve();
      s.onerror = () => reject(new Error("결제 모듈을 불러오지 못했어요."));
      document.head.appendChild(s);
    });
  }
  async function requestTossPayment(order, buyer) {
    await loadScriptOnce("https://js.tosspayments.com/v2/standard");
    if (!window.TossPayments) throw new Error("토스페이먼츠 모듈을 찾지 못했어요.");
    const tp = window.TossPayments(PAY_CFG.tossClientKey);
    const base = location.origin + location.pathname;
    await tp.requestPayment("카드", {
      amount: order.amount,
      orderId: order.orderId,
      orderName: order.orderName,
      customerName: buyer && buyer.name ? buyer.name : undefined,
      customerEmail: buyer && buyer.email ? buyer.email : undefined,
      successUrl: base + "?payment=success",
      failUrl: base + "?payment=fail"
    });
  }
  function showMockPayment(order, methodKey) {
    const set = (id, v) => { const el = byId(id); if (el) el.textContent = v; };
    const pm = PAY_METHODS[methodKey] || PAY_METHODS.card;
    set("mockOrderId", order.orderId);
    set("mockOrderName", order.orderName);
    set("mockAmount", fmtWon(order.amount));
    set("mockMethodName", pm.mock);
    set("mockMethodLabel", pm.label);
    showCheckoutStep(2);
  }
  async function submitCheckout() {
    if (payBusy) return;
    checkoutError("");
    const name = ((byId("buyerName") || {}).value || "").trim();
    const email = ((byId("buyerEmail") || {}).value || "").trim();
    const agree = !!(byId("agreeTerms") && byId("agreeTerms").checked);
    if (!cart.length) { checkoutError("장바구니가 비어 있어요."); return; }
    if (!name) { checkoutError("주문자 이름을 입력해 주세요."); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { checkoutError("이메일 주소를 확인해 주세요."); return; }
    if (!agree) { checkoutError("이용약관·결제 안내에 동의해 주세요."); return; }
    payBusy = true;
    const btn = byId("checkoutSubmit"); if (btn) btn.disabled = true;
    try {
      // 1) 서버 주문 생성 — 금액은 서버 카탈로그 기준으로 다시 계산된다 (금액 위변조 방지)
      const order = await apiFetch("/api/orders", {
        method: "POST",
        body: JSON.stringify({ items: cart.slice(), buyer: { name: name, email: email }, agree: true })
      });
      pendingOrder = order;
      pendingBuyer = { name: name, email: email };
      // 2) 결제 진행 — live 이면 토스페이먼츠 결제창, test 이면 모의 결제창
      state.payMethod = currentPayMethod();
      if (PAY_CFG.mode === "live" && PAY_CFG.tossClientKey) {
        await requestTossPayment(order, pendingBuyer);
        return; // successUrl 로 리다이렉트
      }
      showMockPayment(order, state.payMethod);
    } catch (e) {
      checkoutError(e.message || "주문을 만들지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      payBusy = false;
      if (btn) btn.disabled = false;
    }
  }
  async function approveTestPayment() {
    if (payBusy || !pendingOrder) return;
    payBusy = true;
    const btn = byId("mockPayApprove"); if (btn) btn.disabled = true;
    try {
      const paymentKey = "test_" + pendingOrder.orderId + "_" + Math.random().toString(36).slice(2, 8);
      const res = await apiFetch("/api/payments/confirm", {
        method: "POST",
        body: JSON.stringify({ paymentKey: paymentKey, orderId: pendingOrder.orderId, amount: pendingOrder.amount })
      });
      completePurchase(res);
    } catch (e) {
      showCheckoutStep(1);
      checkoutError(e.message || "결제 승인에 실패했어요.");
    } finally {
      payBusy = false;
      if (btn) btn.disabled = false;
    }
  }
  function completePurchase(res) {
    if (!res || !res.token) { checkoutError("구매 토큰을 받지 못했어요."); return; }
    const songs = Array.isArray(res.items) ? res.items.slice() : [];
    const buyer = pendingBuyer ? { name: pendingBuyer.name, email: pendingBuyer.email } : null;
    upsertPurchase({
      token: res.token, orderId: res.orderId, orderName: res.orderName, amount: res.amount,
      songs: songs, purchasedAt: new Date().toISOString(), expiresAt: res.expiresAt || null
    });
    cart = [];
    saveIds(STORE.cartKey, cart);
    closeCheckout();
    renderCounts();
    renderGrid();
    if (state.currentKey && songs.indexOf(state.currentKey) >= 0) renderDetail(state.currentKey);
    refreshShopUI();
    renderPurchasesModal();
    openComplete(res, buyer, state.payMethod || "card");
    toast("결제 완료! 전체 악보·PDF·완곡 MR 잠금이 해제되었어요.");
  }
  // 4단계 완료 — 바로 다운로드 + 이메일 링크 발송 안내
  function openComplete(res, buyer, methodKey) {
    const body = byId("completeBody"), bd = byId("completeBackdrop");
    if (!body || !bd) return;
    const items = (res.items || []).map(songByKey).filter(Boolean);
    const pm = PAY_METHODS[methodKey] || PAY_METHODS.card;
    const email = buyer && buyer.email ? buyer.email : "";
    const emailTxt = email ? `<b>${esc(email)}</b>` : "결제 때 입력한 이메일";
    body.innerHTML = `
      <div class="complete-head">
        <b>${esc(res.orderName || "야금야금 악보")}</b>
        <span>주문번호 ${esc(res.orderId || "")} · ${fmtWon(res.amount || 0)} · ${esc(pm.label)}</span>
      </div>
      <p class="complete-note"><b>디지털 상품 · 배송 없음</b> — 결제 즉시 다운로드. 아래에서 바로 내려받으세요.</p>
      <div class="complete-list">
        ${items.map(it => {
          const pdf = downloadHrefFor(res, it.key, "pdf");
          const mr = mrOf(it.inst, it.s) ? downloadHrefFor(res, it.key, "mr") : "";
          return `<div class="complete-song" data-song="${esc(it.key)}">
            <div class="cs-top"><b>${esc(it.s.title)}</b><small>${esc(instOf(it.inst).label)} · ${esc(kindLabel(it.inst, it.s))} · ${esc(it.s.artist)}</small></div>
            <div class="cs-links">
              <a class="btn btn-accent" href="${esc(pdf)}" download="${esc(pdfDownloadName(it.inst, it.s))}" data-dl="pdf">PDF 바로 받기</a>
              ${mr ? `<a class="btn btn-dark" href="${esc(mr)}" download="${esc(mrDownloadName(it.inst, it.s))}" data-dl="mr">MR 바로 받기</a>` : ""}
              <button class="btn" type="button" data-open-owned-song="${esc(it.key)}">악보 열기</button>
            </div>
          </div>`;
        }).join("")}
      </div>
      <div class="complete-mail">
        <h3>이메일 링크 발송 안내</h3>
        <p>${emailTxt}로 다운로드 링크를 받아볼 수 있도록 준비 중이에요. 자동 발송 전까지는 이 화면에서 바로 내려받고, 다른 기기에서는 주문번호 <b>${esc(res.orderId || "")}</b>와 이메일로 마이페이지 → 구매 복구를 이용해 주세요.</p>
      </div>`;
    bd.hidden = false;
    document.body.classList.add("no-scroll");
    paintSteps("completeSteps", 4);
  }
  function closeComplete() {
    const bd = byId("completeBackdrop");
    if (!bd || bd.hidden) return;
    bd.hidden = true;
    const open = ["inquiryBackdrop", "checkoutBackdrop", "purchasesBackdrop", "installBackdrop"].some(id => {
      const el = byId(id); return el && !el.hidden;
    });
    const drawer = byId("shopDrawer");
    if (!open && (!drawer || drawer.hidden)) document.body.classList.remove("no-scroll");
  }
  // 토스페이먼츠 결제 성공/실패 리다이렉트 처리 (?paymentKey=...&orderId=...&amount=...)
  function handlePaymentReturn() {
    const q = new URLSearchParams(location.search || "");
    if (q.get("payment") === "fail" || q.get("code")) {
      toast(q.get("message") || "결제가 취소되었거나 실패했어요.");
      try { history.replaceState(null, "", location.pathname + location.hash); } catch (e) {}
      return Promise.resolve();
    }
    const paymentKey = q.get("paymentKey"), orderId = q.get("orderId"), amount = q.get("amount");
    if (!paymentKey || !orderId || !amount) return Promise.resolve();
    return apiFetch("/api/payments/confirm", {
      method: "POST",
      body: JSON.stringify({ paymentKey: paymentKey, orderId: orderId, amount: Number(amount) })
    }).then(res => { completePurchase(res); })
      .catch(err => { toast(err.message || "결제 승인에 실패했어요."); })
      .finally(() => { try { history.replaceState(null, "", location.pathname + location.hash); } catch (e) {} });
  }

  function setMpTab(tab) {
    state.mpTab = (tab === "downloads" || tab === "wish") ? tab : "purchases";
    const map = {
      purchases: ["mpTabPurchases", "mpPanelPurchases"],
      downloads: ["mpTabDownloads", "mpPanelDownloads"],
      wish: ["mpTabWish", "mpPanelWish"]
    };
    Object.keys(map).forEach(k => {
      const btn = byId(map[k][0]), panel = byId(map[k][1]);
      const on = k === state.mpTab;
      if (btn) { btn.classList.toggle("on", on); btn.setAttribute("aria-selected", on ? "true" : "false"); }
      if (panel) panel.hidden = !on;
    });
  }
  function openPurchases(tab) {
    const bd = byId("purchasesBackdrop");
    if (!bd) return;
    closeComplete();
    state.mpTab = (tab === "wish" || tab === "downloads") ? tab : "purchases";
    renderPurchasesModal();
    bd.hidden = false;
    document.body.classList.add("no-scroll");
    const msg = byId("restoreMsg"); if (msg) msg.hidden = true;
  }
  function closePurchases() {
    const bd = byId("purchasesBackdrop");
    if (!bd || bd.hidden) return;
    bd.hidden = true;
    const other = byId("checkoutBackdrop");
    const comp = byId("completeBackdrop");
    if ((!other || other.hidden) && (!comp || comp.hidden)) document.body.classList.remove("no-scroll");
  }
  function renderPurchasesModal() {
    rebuildOwned();
    const list = byId("purchasesList");
    const pc = byId("mpPurchasesCount"); if (pc) pc.textContent = String(purchases.length);
    const wc = byId("mpWishCount"); if (wc) wc.textContent = String(wish.length);

    // 1) 구매 내역
    if (list) {
      if (!purchases.length) {
        list.innerHTML = `<div class="purchases-empty"><b>아직 구매 내역이 없어요.</b>곡을 결제하면 구매한 곡의 PDF·완곡 MR·전체 악보를 여기서 다시 열 수 있어요.</div>`;
      } else {
        list.innerHTML = purchases.slice().reverse().map(p => {
          const songs = (p.songs || []).map(songByKey).filter(Boolean);
          const date = p.purchasedAt ? String(p.purchasedAt).slice(0, 10) : "";
          const exp = p.expiresAt ? fmtDate(new Date(Number(p.expiresAt) * 1000).toISOString().slice(0, 10)) : "";
          return `<article class="purchase-card" data-order-id="${esc(p.orderId)}">
            <div class="purchase-head">
              <div><b>${esc(p.orderName || "야금야금 악보")}</b><small>주문번호 ${esc(p.orderId)} · ${esc(date)}${exp ? " · 이용기한 " + esc(exp) + "까지" : ""}</small></div>
              <span class="p-amount">${fmtWon(p.amount)}</span>
            </div>
            ${songs.map(it => {
              const pdf = downloadHrefFor(p, it.key, "pdf");
              const mr = mrOf(it.inst, it.s) ? downloadHrefFor(p, it.key, "mr") : "";
              return `<div class="purchase-song" data-song="${esc(it.key)}">
                <div class="ps-info"><b>${esc(it.s.title)}</b><small>${esc(instOf(it.inst).label)} · ${esc(kindLabel(it.inst, it.s))}</small></div>
                <div class="ps-links">
                  <a class="btn btn-sm btn-dark" href="${esc(pdf)}" download="${esc(pdfDownloadName(it.inst, it.s))}" data-dl="pdf">PDF 받기</a>
                  <a class="btn btn-sm" href="${esc(mr)}" download="${esc(mrDownloadName(it.inst, it.s))}" data-dl="mr">MR 받기</a>
                  <button class="btn btn-sm" type="button" data-open-owned-song="${esc(it.key)}">악보 열기</button>
                </div>
              </div>`;
            }).join("")}
          </article>`;
        }).join("");
      }
    }

    // 2) 다시 다운로드 — 구매한 곡을 한 번에 모아 보기
    const dl = byId("mpDownloads");
    const owned = [];
    purchases.slice().reverse().forEach(p => {
      (p.songs || []).map(songByKey).filter(Boolean).forEach(it => {
        if (!owned.some(o => o.key === it.key)) owned.push({ p: p, it: it });
      });
    });
    const dc = byId("mpDownloadsCount"); if (dc) dc.textContent = String(owned.length);
    if (dl) {
      if (!owned.length) {
        dl.innerHTML = `<div class="purchases-empty"><b>다시 내려받을 곡이 없어요.</b>결제한 곡의 PDF와 완곡 MR을 여기서 한 번에 다시 받을 수 있어요.</div>`;
      } else {
        dl.innerHTML = `<div class="mp-list">` + owned.map(({ p, it }) => {
          const pdf = downloadHrefFor(p, it.key, "pdf");
          const mr = mrOf(it.inst, it.s) ? downloadHrefFor(p, it.key, "mr") : "";
          return `<div class="mp-row" data-song="${esc(it.key)}">
            <div class="mp-row-info"><b>${esc(it.s.title)}</b><small>${esc(instOf(it.inst).label)} · ${esc(kindLabel(it.inst, it.s))} · ${esc(it.s.artist)} · ${esc(fileLabel(it.inst, it.s))}</small></div>
            <div class="mp-row-links">
              <a class="btn btn-dark btn-sm" href="${esc(pdf)}" download="${esc(pdfDownloadName(it.inst, it.s))}" data-dl="pdf">PDF 받기</a>
              ${mr ? `<a class="btn btn-sm" href="${esc(mr)}" download="${esc(mrDownloadName(it.inst, it.s))}" data-dl="mr">MR 받기</a>` : ""}
              <button class="btn btn-sm" type="button" data-open-owned-song="${esc(it.key)}">악보 열기</button>
            </div>
          </div>`;
        }).join("") + `</div>`;
      }
    }

    // 3) 찜한 곡
    const wl = byId("mpWish");
    if (wl) {
      const items = wish.map(songByKey).filter(Boolean);
      if (!items.length) {
        wl.innerHTML = `<div class="purchases-empty"><b>아직 찜한 곡이 없어요.</b>곡 표지의 ♡나 상세 화면의 ‘찜하기’를 눌러 찜한 곡을 모아 보세요.</div>`;
      } else {
        wl.innerHTML = `<div class="mp-list">` + items.map(it => {
          const inCart = cart.indexOf(it.key) >= 0;
          return `<div class="mp-row" data-song="${esc(it.key)}">
            <div class="mp-row-info"><b>${esc(it.s.title)}</b><small>${esc(instOf(it.inst).label)} · ${esc(kindLabel(it.inst, it.s))} · ${esc(it.s.artist)} · ${esc(fileLabel(it.inst, it.s))}</small></div>
            <div class="mp-row-links">
              <span class="mp-row-price">${fmtWon(priceOf(it.inst, it.s))}</span>
              <button class="d-item-add${inCart ? " in" : ""}" type="button" data-wish-cart="${esc(it.key)}" aria-pressed="${inCart ? "true" : "false"}">${inCart ? "담김" : "담기"}</button>
              <button class="d-remove" type="button" data-wish-key="${esc(it.key)}" aria-label="${esc(it.s.title)} 찜 해제">빼기</button>
            </div>
          </div>`;
        }).join("") + `</div>`;
      }
    }
    setMpTab(state.mpTab);
  }
  async function restorePurchase() {
    const inputEl = byId("restoreToken"), emailEl = byId("restoreEmail"), msg = byId("restoreMsg");
    const input = ((inputEl || {}).value || "").trim();
    const email = ((emailEl || {}).value || "").trim();
    const show = (m, ok) => {
      if (!msg) return;
      msg.hidden = !m; msg.textContent = m || "";
      msg.classList.toggle("error", !ok);
    };
    if (!input) { show("구매 토큰 또는 주문번호를 입력해 주세요.", false); return; }
    show("", true);
    try {
      let res;
      if (input.indexOf(".") >= 0) {
        res = await apiFetch("/api/orders/verify?token=" + encodeURIComponent(input));
      } else {
        if (!email) { show("주문번호로 복구하려면 주문 이메일도 입력해 주세요.", false); return; }
        res = await apiFetch("/api/orders/verify?orderId=" + encodeURIComponent(input) + "&email=" + encodeURIComponent(email));
      }
      if (!res || !res.valid || !res.token) throw new Error("구매 정보를 확인하지 못했어요.");
      upsertPurchase({
        token: res.token, orderId: res.orderId, orderName: res.orderName, amount: res.amount,
        songs: res.items || [], purchasedAt: new Date().toISOString(), expiresAt: res.expiresAt || null
      });
      if (inputEl) inputEl.value = "";
      if (emailEl) emailEl.value = "";
      show("구매를 복구했어요. 이제 전체 악보·PDF·완곡 MR을 이용할 수 있어요.", true);
      renderPurchasesModal();
      renderCounts();
      renderGrid();
      if (state.currentKey) renderDetail(state.currentKey);
      toast("구매 복구 완료!");
    } catch (e) {
      show(e.message || "구매 정보를 찾지 못했어요.", false);
    }
  }

  // ---------- 라우팅 ----------
  function routeFromHash() {
    const h = location.hash || "";
    const key = keyFromHash(h);
    if (key) {
      const it = songByKey(key);
      if (it) {
        if (state.currentKey !== it.key) openSong(it.key, false);
        return;
      }
    }
    if (state.currentKey) closeDetail(false);
    if (h === "#catalog" || h === "#guide" || h === "#inquiry") {
      const t = byId(h.slice(1));
      if (t && t.scrollIntoView) setTimeout(() => t.scrollIntoView(), 0);
    }
  }

  // ---------- 초기화 ----------
  function init() {
    cart = loadIds(STORE.cartKey);
    wish = loadIds(STORE.wishKey);
    migrateLegacyWish();
    renderInstTabs();
    renderGenreTabs();
    renderKeyTabs();
    renderGrid();
    renderCounts();

    const searchEl = byId("searchInput");
    if (searchEl) {
      searchEl.value = state.query[state.inst] || "";
      searchEl.addEventListener("input", () => {
        state.query[state.inst] = String(searchEl.value || "").trim();
        renderGrid();
      });
    }

    // 머리글 버튼
    const cartOpen = byId("cartOpenBtn"); if (cartOpen) cartOpen.addEventListener("click", () => openDrawer("cart"));
    const wishOpen = byId("wishOpenBtn"); if (wishOpen) wishOpen.addEventListener("click", () => openPurchases("wish"));
    const purchasesOpen = byId("purchasesOpenBtn"); if (purchasesOpen) purchasesOpen.addEventListener("click", () => openPurchases("purchases"));
    const purchasesClose = byId("purchasesClose"); if (purchasesClose) purchasesClose.addEventListener("click", closePurchases);
    const purchasesBd = byId("purchasesBackdrop");
    if (purchasesBd) purchasesBd.addEventListener("click", ev => { if (ev.target === purchasesBd) closePurchases(); });
    // 마이페이지 탭 — 구매 내역 · 다시 다운로드 · 찜한 곡
    const mpTabs = [
      ["mpTabPurchases", "purchases"], ["mpTabDownloads", "downloads"], ["mpTabWish", "wish"]
    ];
    mpTabs.forEach(pair => {
      const b = byId(pair[0]);
      if (b) b.addEventListener("click", () => { setMpTab(pair[1]); });
    });
    // 결제 완료 모달
    const completeClose = byId("completeClose"); if (completeClose) completeClose.addEventListener("click", closeComplete);
    const completeDone = byId("completeDone"); if (completeDone) completeDone.addEventListener("click", closeComplete);
    const completeMyPage = byId("completeMyPage");
    if (completeMyPage) completeMyPage.addEventListener("click", () => {
      closeComplete();
      openPurchases("purchases");
    });
    const completeBd = byId("completeBackdrop");
    if (completeBd) completeBd.addEventListener("click", ev => { if (ev.target === completeBd) closeComplete(); });
    const restoreBtn = byId("restoreBtn"); if (restoreBtn) restoreBtn.addEventListener("click", restorePurchase);
    // 결제 모달
    const checkoutClose = byId("checkoutClose"); if (checkoutClose) checkoutClose.addEventListener("click", closeCheckout);
    const checkoutCancel = byId("checkoutCancel"); if (checkoutCancel) checkoutCancel.addEventListener("click", closeCheckout);
    const mockPayCancel = byId("mockPayCancel"); if (mockPayCancel) mockPayCancel.addEventListener("click", closeCheckout);
    const checkoutSubmit = byId("checkoutSubmit"); if (checkoutSubmit) checkoutSubmit.addEventListener("click", submitCheckout);
    const mockPayApprove = byId("mockPayApprove"); if (mockPayApprove) mockPayApprove.addEventListener("click", approveTestPayment);
    const checkoutBd = byId("checkoutBackdrop");
    if (checkoutBd) checkoutBd.addEventListener("click", ev => { if (ev.target === checkoutBd) closeCheckout(); });
    const tabCart = byId("tabCart"); if (tabCart) tabCart.addEventListener("click", () => { state.drawerTab = "cart"; renderDrawer(); });
    const tabWish = byId("tabWish"); if (tabWish) tabWish.addEventListener("click", () => { state.drawerTab = "wish"; renderDrawer(); });
    const drawerClose = byId("drawerClose"); if (drawerClose) drawerClose.addEventListener("click", closeDrawer);
    const drawerBackdrop = byId("drawerBackdrop"); if (drawerBackdrop) drawerBackdrop.addEventListener("click", closeDrawer);

    const backBtn = byId("backBtn");
    if (backBtn) backBtn.addEventListener("click", () => {
      closeDetail(true);
      const t = byId("catalog");
      if (t && t.scrollIntoView) t.scrollIntoView({ block: "start" });
    });
    const brand = byId("brandHome");
    if (brand) brand.addEventListener("click", ev => {
      ev.preventDefault();
      if (state.currentKey) closeDetail(false);
      try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch (e) { window.scrollTo(0, 0); }
      try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
    });

    // [data-scroll] 메뉴
    $all("[data-scroll]").forEach(el => {
      el.addEventListener("click", ev => {
        ev.preventDefault();
        const target = el.dataset.scroll;
        if (state.currentKey) closeDetail(false);
        if (target === "top") {
          try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch (e) {}
          try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
          return;
        }
        const t = byId(target);
        if (t && t.scrollIntoView) t.scrollIntoView({ behavior: "smooth", block: "start" });
        try { history.replaceState(null, "", "#" + target); } catch (e) {}
      });
    });

    // 클릭 위임 — 곡 열기 · 장바구니 · 찜 · 문의서 · 빈 목록 초기화
    document.addEventListener("click", ev => {
      const t = ev.target;
      if (!t || !t.closest) return;
      const songLink = t.closest("[data-song-key]");
      if (songLink) {
        ev.preventDefault();
        openSong(songLink.getAttribute("data-song-key"), true);
        return;
      }
      const openInq = t.closest("[data-open-inquiry]");
      if (openInq) {
        ev.preventDefault();
        openInquiry(openInq.getAttribute("data-inquiry-song") || "");
        return;
      }
      const reset = t.closest("#resetFilter");
      if (reset) {
        const instId = state.inst;
        state.genre[instId] = "all";
        if (instId === "25") state.key25 = "all";
        state.query[instId] = "";
        if (searchEl) searchEl.value = "";
        renderGenreTabs(); renderKeyTabs(); renderGrid();
        return;
      }
      const openOwned = t.closest("[data-open-owned-song]");
      if (openOwned) {
        ev.preventDefault();
        const k = openOwned.getAttribute("data-open-owned-song");
        closePurchases();
        openSong(k, true);
        return;
      }
      const needPay = t.closest("[data-need-pay]");
      if (needPay) {
        ev.preventDefault();
        openCheckoutForSong(needPay.getAttribute("data-need-pay"));
        return;
      }
      const buyBtn = t.closest("[data-buy-key]");
      if (buyBtn) {
        ev.preventDefault();
        openCheckoutForSong(buyBtn.getAttribute("data-buy-key"));
        return;
      }
      const cartBtn = t.closest("[data-cart-key]");
      if (cartBtn) { toggleCart(cartBtn.getAttribute("data-cart-key")); return; }
      const wishBtn = t.closest("[data-wish-key]");
      if (wishBtn) { toggleWish(wishBtn.getAttribute("data-wish-key")); return; }
      const wishCart = t.closest("[data-wish-cart]");
      if (wishCart) {
        const key = wishCart.getAttribute("data-wish-cart");
        if (cart.indexOf(key) >= 0) toast("이미 장바구니에 담겨 있어요.");
        else addToCart(key);
        return;
      }
    });

    // 문의서 모달
    const inqBackdrop = byId("inquiryBackdrop");
    if (inqBackdrop) inqBackdrop.addEventListener("click", ev => { if (ev.target === inqBackdrop) closeInquiry(); });
    const inqClose = byId("inquiryClose"); if (inqClose) inqClose.addEventListener("click", closeInquiry);
    const inqForm = byId("inquiryForm");
    if (inqForm) {
      inqForm.addEventListener("input", updateInqPreview);
      inqForm.addEventListener("change", updateInqPreview);
    }
    const inqCopy = byId("inqCopy"); if (inqCopy) inqCopy.addEventListener("click", copyInquiry);
    const inqReset = byId("inqReset"); if (inqReset) inqReset.addEventListener("click", () => {
      if (inqForm) inqForm.reset();
      updateInqPreview();
      toast("문의서를 초기화했어요.");
    });
    const inqFromCart = byId("inqFromCart"); if (inqFromCart) inqFromCart.addEventListener("click", () => {
      const items = cart.map(songByKey).filter(Boolean);
      if (!items.length) { toast("장바구니가 비어 있어요."); return; }
      byId("inqSong").value = items.map(cartLine).join("\n");
      updateInqPreview();
      toast("장바구니 곡을 불러왔어요.");
    });
    updateInqPreview();

    // ESC 닫기
    document.addEventListener("keydown", ev => {
      if (ev.key !== "Escape") return;
      const bd = byId("inquiryBackdrop");
      if (bd && !bd.hidden) { closeInquiry(); return; }
      const cbd = byId("checkoutBackdrop");
      if (cbd && !cbd.hidden) { closeCheckout(); return; }
      const completeBd = byId("completeBackdrop");
      if (completeBd && !completeBd.hidden) { closeComplete(); return; }
      const pbd = byId("purchasesBackdrop");
      if (pbd && !pbd.hidden) { closePurchases(); return; }
      const dr = byId("shopDrawer");
      if (dr && !dr.hidden) closeDrawer();
    });

    window.addEventListener("popstate", routeFromHash);
    window.addEventListener("hashchange", routeFromHash);
    routeFromHash();

    // 저장된 구매 토큰 서버 재검증 + 토스 결제 리다이렉트 처리
    handlePaymentReturn()
      .then(() => verifyAllPurchases())
      .then(() => {
        renderCounts();
        renderGrid();
        renderPurchasesModal();
        if (state.currentKey) renderDetail(state.currentKey);
      });

    window.__shop = {
      openSong, closeDetail, openDrawer, closeDrawer, openInquiry, closeInquiry,
      openCheckout, closeCheckout, openPurchases, closePurchases, restorePurchase, openComplete, closeComplete, closePurchases,
      getPurchases: () => purchases.slice(), isOwnedKey,
      PAY_CFG,
      getState: () => ({ inst: state.inst, genre: Object.assign({}, state.genre), key25: state.key25, query: Object.assign({}, state.query), lh25: state.lh25, currentKey: state.currentKey }),
      getCart: () => cart.slice(), getWish: () => wish.slice(),
      visibleSongs: () => visibleSongs(state.inst).map(s => keyOf(state.inst, s)),
      setInst, setGenre: (g) => { state.genre[state.inst] = g || "all"; renderGenreTabs(); renderGrid(); },
      Player, STORE, INSTRUMENTS
    };
    window.__site = {
      openSong: (id, push, opts) => {
        const key = String(id).indexOf("::") >= 0 ? String(id) : (String(id).indexOf("/") > 0 ? String(id).replace("/", "::") : "12::" + id);
        openSong(key, true, opts);
      }
    };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

// ---------- PWA: 서비스워커 등록 · 앱 설치 버튼/안내 (iOS Safari · Android/Chrome) ----------
(function () {
  "use strict";

  // 서비스워커 등록 (앱 셸 네트워크 우선 캐시 → 빠른 실행 · 오프라인 기본 화면)
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }

  var deferredPrompt = null;
  var installed = false;
  var ua = navigator.userAgent || "";
  var isIOS = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var isStandalone = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;

  function byId(id) { return document.getElementById(id); }

  function showToast(msg) {
    var el = byId("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    setTimeout(function () { el.classList.remove("show"); }, 2800);
  }

  function updateInstallUI() {
    var buttons = document.querySelectorAll("[data-install-app]");
    var show = !installed && !isStandalone && !!(deferredPrompt || isIOS);
    var text = deferredPrompt ? "앱 설치" : (isIOS ? "홈 화면에 추가" : "앱 설치");
    for (var i = 0; i < buttons.length; i++) {
      var btn = buttons[i];
      if (btn.hidden === show) btn.hidden = !show;
      var label = btn.querySelector("[data-install-label]");
      if (label && label.textContent !== text) label.textContent = text;
    }
  }

  function openGuide() {
    var bd = byId("installBackdrop");
    if (!bd) return;
    var ios = byId("installStepsIos"), other = byId("installStepsOther");
    if (ios) ios.hidden = !isIOS;
    if (other) other.hidden = isIOS;
    bd.hidden = false;
    document.body.classList.add("no-scroll");
  }

  function closeGuide() {
    var bd = byId("installBackdrop");
    if (!bd || bd.hidden) return;
    bd.hidden = true;
    var inq = byId("inquiryBackdrop");
    if (!inq || inq.hidden) document.body.classList.remove("no-scroll");
  }

  function onInstallClick() {
    if (deferredPrompt) {
      var ev = deferredPrompt;
      deferredPrompt = null;
      try { ev.prompt(); } catch (e) {}
      if (ev.userChoice && ev.userChoice.then) {
        ev.userChoice.then(function (choice) {
          if (choice && choice.outcome === "accepted") showToast("홈 화면에 앱을 설치하고 있어요.");
          updateInstallUI();
        }).catch(function () { updateInstallUI(); });
      } else {
        updateInstallUI();
      }
      return;
    }
    openGuide();
  }

  window.addEventListener("beforeinstallprompt", function (ev) {
    ev.preventDefault();
    deferredPrompt = ev;
    updateInstallUI();
  });

  window.addEventListener("appinstalled", function () {
    deferredPrompt = null;
    installed = true;
    updateInstallUI();
    showToast("홈 화면에 야금야금 앱이 설치되었어요.");
  });

  document.addEventListener("click", function (ev) {
    var target = ev.target && ev.target.closest ? ev.target.closest("[data-install-app]") : null;
    if (target) { ev.preventDefault(); onInstallClick(); return; }
    var bd = byId("installBackdrop");
    if (bd && !bd.hidden) {
      if (ev.target === bd || (ev.target && ev.target.closest && ev.target.closest("#installClose"))) closeGuide();
    }
  });

  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") closeGuide();
  });

  // 상점 히어로 버튼은 다른 스크립트가 나중에 끼워 넣으므로 main 의 자식 변화를 지켜본다.
  var main = document.querySelector("main");
  if (main && window.MutationObserver) {
    new MutationObserver(updateInstallUI).observe(main, { childList: true });
  }
  updateInstallUI();
})();
