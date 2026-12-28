// 25현 가야금 악보집 — Bravura SMuFL 기반 SVG 오선보 렌더러 & 화면 동작
// (오프라인 번들: bravura.js 의 글리프 외곽선을 그대로 벡터로 그립니다.)
// 독주 대보표: 위 단 = 오른손 주선율(높은음자리표) / 아래 단 = 왼손 반주(낮은음자리표)
// 초급(왼손 1~2음) · 중급(왼손 화음·분산) 두 가지 왼손 악보를 곡마다 제공.
(function () {
  const G = window.GAYAGEUM_GLYPHS || {};
  const SONGS = (window.GAYAGEUM25_SONGS || []).map(s => Object.assign({ date: "2026-12-21" }, s));
  const DONE_PREFIX = "ga25_score_done_v1:";
  // 25현 가야금 A♭장조 7음계 조율: 1번현 미♭(E♭2) ~ 25번현 라♭(A♭5), 플랫 4개(시♭·미♭·라♭·레♭)
  const TUNE_BASE = 16; // E♭2 의 온음계 step (E=2 → 2*7+2)
  const TUNE_GYE = { C: "도", D: "레", E: "미", F: "파", G: "솔", A: "라", B: "시" };
  const TUNE_FLAT = { A: true, B: true, D: true, E: true }; // A♭장조 조표 플랫 4개
  // ---------- 피아노 MR 반주 (40곡 완곡: 가요·OST·밴드 20 + 12/19 단선율 10 + 찬송가·CCM 10) ----------
  const MR_INFO = {
    "blueming": { file: "mr/01-Blueming-MR.mp3", bpm: 106, bars: 78, dur: 183.2 },
    "ort-cloud": { file: "mr/02-오르트구름-MR.mp3", bpm: 128, bars: 100, dur: 192.9 },
    "event-horizon": { file: "mr/03-사건의지평선-MR.mp3", bpm: 98, bars: 89, dur: 224.8 },
    "bam-pyeonji": { file: "mr/06-밤편지-MR.mp3", bpm: 76, bars: 71, dur: 232.5 },
    "ijeoya-haneun-maeum": { file: "mr/08-잊어야한다는마음으로-MR.mp3", bpm: 70, bars: 64, dur: 228.0 },
    "dambae-agassi": { file: "mr/01-담배가게아가씨-MR.mp3", bpm: 108, bars: 84, dur: 193.2 },
    "eight": { file: "mr/03-에잇-MR.mp3", bpm: 117, bars: 101, dur: 212.8 },
    "yeohaeng": { file: "mr/05-여행-MR.mp3", bpm: 128, bars: 101, dur: 194.8 },
    "bomnal": { file: "mr/06-봄날-MR.mp3", bpm: 107, bars: 102, dur: 235.4 },
    "noraebang-eseo": { file: "mr/09-노래방에서-MR.mp3", bpm: 104, bars: 101, dur: 239.7 },
    "neoui-uimi": { file: "mr/11-너의의미-MR.mp3", bpm: 80, bars: 60, dur: 188.2 },
    "sarangeul-haetda": { file: "mr/12-사랑을했다-MR.mp3", bpm: 118, bars: 90, dur: 188.6 },
    "chohon": { file: "mr/13-초혼-MR.mp3", bpm: 74, bars: 61, dur: 206.2 },
    "oppa-saenggak": { file: "mr/14-오빠생각-MR.mp3", bpm: 62, bars: 92, dur: 184.3 },
    "hollo-arirang": { file: "mr/15-홀로아리랑-MR.mp3", bpm: 75, bars: 88, dur: 218.8 },
    "eomjicheok": { file: "mr/16-엄지척-MR.mp3", bpm: 137, bars: 92, dur: 166.5 },
    "pungnyeon": { file: "mr/17-풍년-MR.mp3", bpm: 120, bars: 84, dur: 173.6 },
    "sijak": { file: "mr/09-시작-MR.mp3", bpm: 108, bars: 85, dur: 195.5 },
    "heundeullineun-kkot": { file: "mr/02-흔들리는꽃들속에서-MR.mp3", bpm: 100, bars: 78, dur: 193.9 },
    "neoege-nan": { file: "mr/20-너에게난나에게넌-MR.mp3", bpm: 74, bars: 60, dur: 203.0 },
    "tianmimi": { file: "mr/21-첨밀밀-MR.mp3", bpm: 104, bars: 72, dur: 172.8 },
    "han-page": { file: "mr/04-한페이지가될수있게-MR.mp3", bpm: 176, bars: 110, dur: 154.9 },
    "beotkkot-ending": { file: "mr/05-벚꽃엔딩-MR.mp3", bpm: 114, bars: 108, dur: 233.8 },
    "25-21": { file: "mr/07-스물다섯스물하나-MR.mp3", bpm: 78, bars: 68, dur: 217.5 },
    "gobaek": { file: "mr/10-고백-MR.mp3", bpm: 80, bars: 72, dur: 224.2 },
    "wing-wing": { file: "mr/04-위잉위잉-MR.mp3", bpm: 120, bars: 100, dur: 205.6 },
    "oktapbang": { file: "mr/07-옥탑방-MR.mp3", bpm: 97, bars: 76, dur: 194.9 },
    "deureotda-nwatda": { file: "mr/08-들었다놨다-MR.mp3", bpm: 93, bars: 80, dur: 213.4 },
    "bami-gipeotne": { file: "mr/10-밤이깊었네-MR.mp3", bpm: 115, bars: 107, dur: 228.9 },
    "yeosu-bambada": { file: "mr/30-여수밤바다-MR.mp3", bpm: 67, bars: 60, dur: 222.9 },
    "amazing-grace": { file: "mr/31-나같은죄인살리신-MR.mp3", bpm: 84, bars: 78, dur: 174.4 },
    "jesus-loves-me": { file: "mr/32-예수사랑하심은-MR.mp3", bpm: 96, bars: 68, dur: 176.8 },
    "nearer-my-god": { file: "mr/33-내주를가까이하게함은-MR.mp3", bpm: 76, bars: 72, dur: 235.7 },
    "how-great-thou-art": { file: "mr/34-주하나님지으신모든세계-MR.mp3", bpm: 76, bars: 72, dur: 235.7 },
    "silent-night": { file: "mr/35-고요한밤거룩한밤-MR.mp3", bpm: 72, bars: 79, dur: 205.2 },
    "born-to-be-loved": { file: "mr/36-당신은사랑받기위해태어난사람-MR.mp3", bpm: 72, bars: 64, dur: 221.8 },
    "jacobs-blessing": { file: "mr/37-야곱의축복-MR.mp3", bpm: 72, bars: 68, dur: 235.2 },
    "mission": { file: "mr/38-사명-MR.mp3", bpm: 86, bars: 70, dur: 203.3 },
    "grace": { file: "mr/39-은혜-MR.mp3", bpm: 68, bars: 63, dur: 232.2 },
    "hands-in-hands": { file: "mr/40-주의손에나의손을포개고-MR.mp3", bpm: 80, bars: 73, dur: 227.2 },
    // 보너스 4곡 (utlstudio.com 장르 구성 참고 · 퍼블릭 도메인)
    "canon": { file: "mr/41-캐논변주곡-MR.mp3", bpm: 84, bars: 41, dur: 125.2 },
    "ode-to-joy": { file: "mr/42-환희의송가-MR.mp3", bpm: 104, bars: 32, dur: 80.5 },
    "jingle-bells": { file: "mr/43-징글벨-MR.mp3", bpm: 120, bars: 32, dur: 69.5 },
    "happy-birthday": { file: "mr/44-생일축하송-MR.mp3", bpm: 108, bars: 18, dur: 36.0 }
  };

  /* 2026-12-24 신곡 10곡 (No.45~54) MR 반주 — 25현 신곡 10곡 MR */
  Object.assign(MR_INFO, {
    "love-dive": { file: "mr/45-LOVEDIVE-MR.mp3", bpm: 118, bars: 72, dur: 152.0 },
    "dynamite": { file: "mr/46-Dynamite-MR.mp3", bpm: 114, bars: 76, dur: 165.7 },
    "oneul-man-i-love-you": { file: "mr/47-오늘만ILOVEYOU-MR.mp3", bpm: 136, bars: 70, dur: 128.8 },
    "love-attack": { file: "mr/48-LOVEATTACK-MR.mp3", bpm: 112, bars: 52, dur: 117.1 },
    "soda-pop": { file: "mr/49-SodaPop-MR.mp3", bpm: 126, bars: 76, dur: 150.2 },
    "aloha": { file: "mr/50-아로하-MR.mp3", bpm: 100, bars: 72, dur: 182.2 },
    "arirang": { file: "mr/51-아리랑-MR.mp3", bpm: 80, bars: 48, dur: 172.3 },
    "doraji-taryeong": { file: "mr/52-도라지타령-MR.mp3", bpm: 108, bars: 40, dur: 71.9 },
    "cham-areumdawoora": { file: "mr/53-참아름다워라-MR.mp3", bpm: 88, bars: 44, dur: 129.7 },
    "great-is-thy-faithfulness": { file: "mr/54-오신실하신주-MR.mp3", bpm: 84, bars: 70, dur: 159.1 }
  });

  /* 2026-12-25 신곡 10곡 (No.55~64) MR 반주 — 25현 신곡 10곡 MR */
  Object.assign(MR_INFO, {
    "miryang-arirang": { file: "mr/55-밀양아리랑-MR.mp3", bpm: 96, bars: 40, dur: 122.3 },
    "saeya-saeya-parangsaeya": { file: "mr/56-새야새야파랑새야-MR.mp3", bpm: 84, bars: 36, dur: 86.2 },
    "apt": { file: "mr/57-APT-MR.mp3", bpm: 148, bars: 60, dur: 102.5 },
    "magnetic": { file: "mr/58-Magnetic-MR.mp3", bpm: 130, bars: 52, dur: 101.4 },
    "happy": { file: "mr/59-HAPPY-MR.mp3", bpm: 152, bars: 44, dur: 74.6 },
    "golden": { file: "mr/60-Golden-MR.mp3", bpm: 124, bars: 44, dur: 90.6 },
    "to-reach-you": { file: "mr/61-너에게닿기를-MR.mp3", bpm: 126, bars: 43, dur: 87.4 },
    "sonagi": { file: "mr/62-소나기-MR.mp3", bpm: 70, bars: 43, dur: 157.8 },
    "joy-to-the-world": { file: "mr/63-기쁘다구주오셨네-MR.mp3", bpm: 96, bars: 50, dur: 70.7 },
    "the-first-noel": { file: "mr/64-저들밖에한밤중에-MR.mp3", bpm: 92, bars: 60, dur: 126.3 }
  });

/* 2026-12-26 신곡 10곡 (No.65~74) MR 반주 — 25현 신곡 10곡 MR */
  Object.assign(MR_INFO, {
    "jindo-arirang": { file: "mr/65-진도아리랑-MR.mp3", bpm: 96, bars: 40, dur: 122.3 },
    "gunbam-taryeong": { file: "mr/66-군밤타령-MR.mp3", bpm: 108, bars: 29, dur: 70.2 },
    "super-shy": { file: "mr/67-SuperShy-MR.mp3", bpm: 152, bars: 34, dur: 58.8 },
    "butter": { file: "mr/68-Butter-MR.mp3", bpm: 110, bars: 48, dur: 110.5 },
    "first-snow-exo": { file: "mr/69-첫눈-MR.mp3", bpm: 83, bars: 48, dur: 148.4 },
    "fox-rain": { file: "mr/70-여우비-MR.mp3", bpm: 74, bars: 40, dur: 139.9 },
    "every-moment-of-you": { file: "mr/71-너의모든순간-MR.mp3", bpm: 82, bars: 50, dur: 156.2 },
    "inyeon-fate": { file: "mr/72-인연-MR.mp3", bpm: 70, bars: 64, dur: 229.8 },
    "leaning-on-the-everlasting-arms": { file: "mr/73-주의친절한팔에안기세-MR.mp3", bpm: 96, bars: 72, dur: 189.4 },
    "until-now-grace": { file: "mr/74-지금까지지내온것-MR.mp3", bpm: 72, bars: 48, dur: 129.4 }
  });

  /* 2026-12-27 신곡 10곡 (No.75~84) MR 반주 — 25현 신규 10곡 MR */
  Object.assign(MR_INFO, {
    "gangwon-arirang": { file: "mr/75-강원도아리랑-MR.mp3", bpm: 102, bars: 28, dur: 92.2 },
    "baetnorae": { file: "mr/76-뱃노래-MR.mp3", bpm: 72, bars: 23, dur: 87.0 },
    "seven-jungkook": { file: "mr/77-Seven-MR.mp3", bpm: 125, bars: 36, dur: 74.6 },
    "ditto": { file: "mr/78-Ditto-MR.mp3", bpm: 134, bars: 52, dur: 98.5 },
    "bam-yanggaeng": { file: "mr/79-밤양갱-MR.mp3", bpm: 59, bars: 62, dur: 135.1 },
    "first-snow-go": { file: "mr/80-첫눈처럼너에게가겠다-MR.mp3", bpm: 67, bars: 40, dur: 153.8 },
    "sarang-inga-bwa": { file: "mr/81-사랑인가봐-MR.mp3", bpm: 85, bars: 44, dur: 134.0 },
    "every-day-every-moment": { file: "mr/82-모든날모든순간-MR.mp3", bpm: 67, bars: 56, dur: 211.1 },
    "great-love-of-god": { file: "mr/83-그크신하나님의사랑-MR.mp3", bpm: 88, bars: 79, dur: 170.6 },
    "jesus-my-savior": { file: "mr/84-예수를나의구주삼고-MR.mp3", bpm: 72, bars: 55, dur: 146.9 }
  });

  /* 2026-12-28 신곡 10곡 (No.85~94) MR 반주 — 25현 신규 10곡 MR */
  Object.assign(MR_INFO, {
    "nilrirya": { file: "mr/85-늴리리야-MR.mp3", bpm: 80, bars: 21, dur: 73.0 },
    "han-obaengnyeon": { file: "mr/86-한오백년-MR.mp3", bpm: 66, bars: 24, dur: 97.9 },
    "hype-boy": { file: "mr/87-HypeBoy-MR.mp3", bpm: 100, bars: 77, dur: 194.2 },
    "episode": { file: "mr/88-에피소드-MR.mp3", bpm: 118, bars: 65, dur: 137.8 },
    "chwijung-gobaek": { file: "mr/89-취중고백-MR.mp3", bpm: 61, bars: 51, dur: 211.5 },
    "love-always-runs-away": { file: "mr/90-사랑은늘도망가-MR.mp3", bpm: 66, bars: 60, dur: 228.8 },
    "heejae": { file: "mr/91-희재-MR.mp3", bpm: 60, bars: 58, dur: 242.9 },
    "butter-fly": { file: "mr/92-ButterFly-MR.mp3", bpm: 165, bars: 46, dur: 71.9 },
    "where-jesus-is": { file: "mr/93-내영혼이은총입어-MR.mp3", bpm: 84, bars: 52, dur: 120.5 },
    "rose-of-sharon": { file: "mr/94-샤론의꽃예수-MR.mp3", bpm: 84, bars: 100, dur: 223.4 }
  });


  // ---------- layout constants (SVG user units) ----------
  const VBW = 489;
  const X0 = 8, X1 = VBW - 8;
  const SP = 4.4;                    // staff space — 섬집 아기 사진 비율
  const STAFF_LINE = 0.45;
  const LEDGER_W = 0.45, BAR_W = 0.65;
  const STEM_W = 0.62;               // 날렵한 기둥 (0.6~0.7)
  const BEAM_T = 0.45 * SP;
  const STEM_LEN = 3.5 * SP;
  const STEM_LEN_BEAM = 3.5 * SP;
  const HEAD_HALF = 0.59;            // noteheadBlack/Half half width
  const MIN_GAP = 5.0 * SP;          // 한 줄 배치 시 인접 음표 중심 최소 간격
  const NUM_FS = 9.5, LYRIC_FS = 10.5, TEMPO_FS = 9.0, BARNO_FS = 8.0;
  const MARK_BAND = 6.5, REH_BAND = 13.0;
  // 위 단(오른손): 높은음자리표 · 아래 단(왼손): 낮은음자리표
  // 조표 플랫 3개(E♭장조): B♭·E♭·A♭ / 플랫 4개(A♭장조): B♭·E♭·A♭·D♭
  // 높은음자리표 B4·E5·A4·D5 / 낮은음자리표 B2·E3·A2·D3 (앞에서부터 곡의 조표 개수만큼 사용)
  const KEY_STEPS_TREBLE = [34, 37, 33, 36];
  const KEY_STEPS_BASS = [20, 23, 19, 22];
  const FLAT_W = 0.904;          // accidentalFlat 글리프 폭 (staff space)
  const KEY_FLAT_ADV = 1.14;     // 조표 플랫 간격 (staff space)
  const KEY_GAP_BEFORE = 0.55;   // 음자리표 → 첫 플랫
  const KEY_GAP_AFTER_TS = 0.55; // 마지막 플랫 → 박자표
  const KEY_GAP_AFTER = 1.15;    // 마지막 플랫 → 첫 마디선 (박자표 없는 줄)
  const STAFF_TREBLE = { baseStep: 30, midStep: 34, clef: "gClef", clefY: 0, keySteps: KEY_STEPS_TREBLE };
  const STAFF_BASS = { baseStep: 18, midStep: 22, clef: "fClef", clefY: 3 * SP, keySteps: KEY_STEPS_BASS };
  // 곡별 조율(조표) — songs25.js 의 keySig: 'Eb'(플랫 3개) | 'Ab'(플랫 4개)
  const KEY_INFO = {
    Eb: { sig: "Eb", flats: 3, name: "E♭장조", short: "E♭장조 · ♭3", note: "7·14·21번현 레(D)" },
    Ab: { sig: "Ab", flats: 4, name: "A♭장조", short: "A♭장조 · ♭4", note: "7·14·21번현 레♭(D♭)" }
  };
  function keyInfo(song) { return KEY_INFO[(song && song.keySig) === "Eb" ? "Eb" : "Ab"]; }
  const INK = "#111111", SOFT = "#8b9199", PERIOD = "#1b1b1b";
  const FONT = "Pretendard,system-ui,-apple-system,'Apple SD Gothic Neo',sans-serif";

  function esc(s) {
    return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }
  function f(n) { return Math.round(n * 100) / 100; }

  // rough advance width (used only to keep long lyrics inside the neighbor gap)
  function textW(s, fs) {
    let w = 0;
    for (const ch of String(s)) {
      const c = ch.codePointAt(0);
      w += (c > 0x2E80 ? 1.0 : 0.62) * fs;
    }
    return w;
  }

  // ---------- Bravura glyphs ----------
  function glyphStr(name, x, yUp, scaleSp) {
    const g = G[name];
    if (!g) return "";
    const sc = scaleSp / 250;
    return `<path d="${g.d}" transform="translate(${f(x)} ${f(yUp)}) scale(${f(sc)} ${f(-sc)})" fill="${INK}"/>`;
  }
  function glyphBox(name, x, yUp, scaleSp) {
    const b = G[name].bbox; // [x0, y0, x1, y1] staff spaces, y up
    return [x + b[0] * scaleSp, yUp + b[1] * scaleSp, x + b[2] * scaleSp, yUp + b[3] * scaleSp];
  }

  // ---------- system grouping ----------
  function tsHalfWidthSp(meter) {
    // 박자표 분자(여러 자리 가능)·분모 중 넓은 쪽의 절반 폭. 4/4 = 0.86sp (기존 배치 기준)
    const parts = String(meter || "4/4").split("/");
    const w = s => String(s || "").split("").reduce((a, ch) => {
      const g = G["timeSig" + ch];
      return a + (g ? (g.bbox[2] - g.bbox[0]) : 0);
    }, 0);
    return Math.max(w(parts[0]), w(parts[1])) / 2;
  }

  function clefLayout(withTs, nFlats, meter) {
    const sp = SP;
    const nf = nFlats || 4;
    const clefW = 2.684 * sp;
    const clefX = X0 + 2.0;
    // 음자리표 바로 뒤에 조표(플랫 3개 또는 4개)를 그리고, 그 너비만큼 뒤 요소를 오른쪽으로 민다
    const keyX = clefX + clefW + KEY_GAP_BEFORE * sp;
    const keyW = (KEY_FLAT_ADV * (nf - 1) + FLAT_W) * sp;
    const keyEnd = keyX + keyW;
    let tsCenter = null, barLeft;
    if (withTs) {
      // 10/8·12/8처럼 두 자리 분자는 기존 중심(0.86sp)보다 넓어 마지막 플랫과 겹치므로 그만큼 뒤로 민다
      const extra = Math.max(0, tsHalfWidthSp(meter) - 0.86) * sp;
      tsCenter = keyEnd + KEY_GAP_AFTER_TS * sp + 0.86 * sp + extra;
      barLeft = tsCenter + 0.86 * sp + 0.9 * sp + extra;
    } else {
      barLeft = keyEnd + KEY_GAP_AFTER * sp;
    }
    return { clefX, clefW, keyX, keyW, keyEnd, tsCenter, barLeft };
  }

  const DUET_PAD_SP = 2.5, DUET_GAP = 9.0;

  function measureBounds(song, barIndices, barLeft, lhKey) {
    const beats = song.beats;
    const weights = barIndices.map(bi => {
      const n1 = song.measures[bi].length;
      const n2 = (lhKey && song[lhKey] && song[lhKey][bi]) ? song[lhKey][bi].length : 0;
      return 0.60 + beats * 0.70 + 0.14 * Math.max(n1, n2);
    });
    const tw = weights.reduce((a, b) => a + b, 0);
    const span = X1 - barLeft;
    const bounds = [barLeft];
    let acc = barLeft;
    for (const w of weights) { acc += span * w / tw; bounds.push(acc); }
    bounds[bounds.length - 1] = X1;
    return bounds;
  }

  function beamUnitOf(meter) {
    // 4/4 → 2박(마디 가운데 2.0 경계에서 분리), 3/4 → 1박, 6/8·12/8 → 점4분음표(1.5박)
    return ({ "4/4": 2.0, "3/4": 1.0, "6/8": 1.5, "12/8": 1.5 })[meter] || 1.0;
  }

  function reqGap(song, sp, da, db) {
    if (song.meter === "12/8") return 3.8 * sp;
    if (Math.min(da, db) < 0.5 - 1e-6) return 3.0 * sp;
    if (Math.min(da, db) < 1.0 - 1e-6) return 4.2 * sp;
    return 5.0 * sp;
  }

  // 두 단(오른손 멜로디 + 왼손 반주)의 음표 밀도를 모두 검사한다
  function minGapRatio(song, barIndices, withTs, lhKey) {
    const sp = SP;
    const lay = clefLayout(withTs, keyInfo(song).flats, song.meter);
    const bounds = measureBounds(song, barIndices, lay.barLeft, lhKey);
    const beats = song.beats;
    const pad = DUET_PAD_SP * sp;
    let best = Infinity;
    const keys = ["measures", lhKey];
    for (const key of keys) {
      if (!song[key]) continue;
      barIndices.forEach((bi, k) => {
        const usable = (bounds[k + 1] - bounds[k]) - 2 * pad;
        const xs = [];
        for (const e of song[key][bi]) {
          if (e.p === null && Math.abs(e.d - beats) < 1e-6) continue;
          xs.push({ x: pad + (e.pos / beats) * usable, d: e.d });
        }
        xs.sort((a, b) => a.x - b.x);
        for (let i = 1; i < xs.length; i++) {
          best = Math.min(best, (xs[i].x - xs[i - 1].x) / reqGap(song, sp, xs[i - 1].d, xs[i].d));
        }
      });
    }
    return best;
  }

  // 한 줄에 4마디씩 고정 (마지막 줄만 4·3·2마디 — 한 마디만 남는 줄은 만들지 않는다)
  const BARS_PER_SYSTEM = 4;
  function candidateGroups(n) {
    const k = BARS_PER_SYSTEM;
    const out = [];
    let i = 0;
    while (i < n) {
      const rest = n - i;
      let take;
      if (rest <= k) take = rest;
      else if (rest === k + 1) take = k - 1;   // 마지막에 한 마디만 남지 않도록
      else take = k;
      const g = [];
      for (let j = i; j < i + take; j++) g.push(j);
      out.push(g);
      i += take;
    }
    return [out];
  }

  function systemGroups(song, lhKey) {
    return candidateGroups(song.measures.length)[0];
  }

  function yOfStep(step, sp, baseStep) { return (step - (baseStep == null ? 30 : baseStep)) * sp / 2; }
  function stemOffset(sp, up) {
    const off = HEAD_HALF * sp - STEM_W / 2;
    return up ? off : -off;
  }

  // ---------- 이음줄(붙임줄) 기하 — 음표머리 바깥쪽에 여유 있게 띄우고 가운데가 두툼한 초승달형 ----------
  function tieSideOf(n) {
    const mid = n.midStep != null ? n.midStep : 34;
    const up = n.up !== null && n.up !== undefined ? n.up : (n.step < mid);
    return up ? -1 : 1;
  }
  function tieArch(len, sp) {
    return Math.min(0.95 * sp, Math.max(0.42 * sp, len * 0.30));
  }
  function makeTie(n, nx, sp) {
    const side = tieSideOf(n);
    const mid = (n.cx + nx.cx) / 2;
    // 간격이 좁은 16분·8분음표에서도 최소 0.36sp 폭을 확보하고, 넉넉하면 음표머리에서 0.40sp만 띄운다
    let tx1 = Math.min(n.cx + 0.40 * sp, mid - 0.18 * sp);
    let tx2 = Math.max(nx.cx - 0.40 * sp, mid + 0.18 * sp);
    if (tx2 - tx1 < 0.36 * sp) { tx1 = mid - 0.18 * sp; tx2 = mid + 0.18 * sp; }
    const len = tx2 - tx1;
    const y = n.y + side * 0.45 * sp;
    const arch = tieArch(len, sp);
    const thick = Math.min(0.22 * sp, Math.max(0.18 * sp, len * 0.12));
    return { x1: tx1, x2: tx2, y, cy: y + side * arch, side, thick };
  }

  // ---------- plan a system (all coordinates relative to staff bottom, y up) ----------
  function planSystem(song, barIndices, withTs, isLast, withTempo, measureNo, eventsKey, boundsOverride, staff) {
    const sp = SP;
    const beats = song.beats;
    const st = staff || STAFF_TREBLE;
    const baseStep = st.baseStep, midStep = st.midStep, clefName = st.clef, clefY = st.clefY;
    const lay = clefLayout(withTs, keyInfo(song).flats, song.meter);
    const clefX = lay.clefX, clefW = lay.clefW, keyX = lay.keyX, tsCenter = lay.tsCenter, barLeft = lay.barLeft;
    const keySteps = (st.keySteps || []).slice(0, keyInfo(song).flats);
    const bounds = boundsOverride || measureBounds(song, barIndices, barLeft, eventsKey);
    const evKey = eventsKey || "measures";
    const pad = DUET_PAD_SP * sp;

    const notes = [], rests = [], beamed = [];
    const unit = beamUnitOf(song.meter);

    barIndices.forEach((bi, k) => {
      const ml = bounds[k], mr = bounds[k + 1];
      const mw = mr - ml;
      const usable = mw - 2 * pad;
      const ev = song[evKey][bi];
      const items = ev.map(e => {
        let cx;
        if (e.p === null && Math.abs(e.d - beats) < 1e-6) cx = ml + mw / 2;
        else cx = ml + pad + (e.pos / beats) * usable;
        return { cx, e };
      });
      // rests — SMuFL 등록 기준: 온쉼표는 4번째 줄(3.0sp) 아래에 매달리고, 나머지 쉼표는 가운데 줄(2.0sp)이 기준선
      for (const it of items) {
        const e = it.e, cx = it.cx;
        if (e.p === null) {
          const dotted = [0.75, 1.5, 3.0].some(v => Math.abs(e.d - v) < 1e-6);
          const base = dotted ? e.d / 1.5 : e.d;
          let gname, oy;
          if (base >= 4 - 1e-6) { gname = "restWhole"; oy = 3.0 * sp; }
          else if (base >= 2 - 1e-6) { gname = "restHalf"; oy = 2.0 * sp; }
          else if (base >= 1 - 1e-6) { gname = "restQuarter"; oy = 2.0 * sp; }
          else if (base >= 0.5 - 1e-6) { gname = "rest8th"; oy = 2.0 * sp; }
          else { gname = "rest16th"; oy = 2.0 * sp; }
          const bb = G[gname].bbox;
          const bw = (bb[2] - bb[0]) * sp;
          const r = { glyph: gname, ox: cx - (bb[0] + bb[2]) / 2 * sp, oy, d: e.d };
          // 점은 보표선이 아니라 3번째 칸 한가운데(2.5sp)에, 쉼표 몸체 끝에서 0.28sp 띄워 선명하게 찍는다
          if (dotted) r.dot = [cx + bw / 2 + 0.28 * sp, 2.5 * sp];
          rests.push(r);
        }
      }
      // beaming groups (within a measure) — d < 1.0 (8분·점8분·16분)만 묶는다
      const nots = items.filter(it => it.e.p !== null);
      const groups = [];
      let cur = [];
      for (const it of nots) {
        const e = it.e;
        if (e.d < 1.0 - 1e-6) {
          if (cur.length) {
            const prev = cur[cur.length - 1].e;
            const sameBucket = Math.floor((e.pos + 1e-6) / unit) === Math.floor((prev.pos + 1e-6) / unit);
            const adjacent = Math.abs(prev.pos + prev.d - e.pos) < 1e-6;
            if (sameBucket && adjacent) { cur.push(it); continue; }
          }
          if (cur.length >= 2) groups.push(cur);
          cur = [it];
        } else {
          if (cur.length >= 2) groups.push(cur);
          cur = [];
        }
      }
      if (cur.length >= 2) groups.push(cur);

      const mine = [];
      for (const it of nots) {
        const e = it.e;
        const n = {
          cx: it.cx, e, step: e.step, y: yOfStep(e.step, sp, baseStep), d: e.d,
          group: null, up: null, measure: k, ml, mr, midStep
        };
        notes.push(n); mine.push(n);
      }
      const byCx = new Map();
      mine.forEach(n => byCx.set(Math.round(n.cx * 1000), n));
      for (const g of groups) {
        const members = g.map(it => byCx.get(Math.round(it.cx * 1000)));
        const gid = beamed.length;
        beamed.push(members);
        members.forEach(n => { n.group = gid; });
      }
    });

    // stem directions
    for (const n of notes) {
      if (n.group === null) n.up = n.step < midStep;
      else {
        const g = beamed[n.group];
        n.up = g.reduce((a, m) => a + (m.step - midStep), 0) < 0;
      }
    }

    // beams
    const beams = [];
    const sbeams = [];   // 16분음표 보조 빔
    beamed.forEach((g, gid) => {
      const up = g[0].up;
      const pts = g.map(m => [m.cx, m.y]);
      const dx = pts[pts.length - 1][0] - pts[0][0];
      const dy = pts[pts.length - 1][1] - pts[0][1];
      let a = dx <= 0 ? 0 : (dy / dx) * 0.55;
      const maxRise = 0.8 * sp;
      if (dx > 0 && Math.abs(a * dx) > maxRise) a = (a > 0 ? maxRise : -maxRise) / dx;
      let b;
      if (up) b = Math.max(...pts.map(p => p[1] + STEM_LEN_BEAM - a * p[0]));
      else b = Math.min(...pts.map(p => p[1] - STEM_LEN_BEAM - a * p[0]));
      const off = stemOffset(sp, up);
      const xFirst = pts[0][0] + off, xLast = pts[pts.length - 1][0] + off;
      const xa = xFirst - STEM_W / 2, xb = xLast + STEM_W / 2;
      beams.push({ x1: xa, x2: xb, ya: a * xa + b, yb: a * xb + b, a, b, up, thick: BEAM_T });
      for (const m of g) {
        const sx = m.cx + off;
        m.stem = { x: sx, y0: m.y, y1: a * sx + b };
        m.stemX = sx;
      }
      const levels = g.map(m => m.d < 0.5 - 1e-6 ? 2 : 1);
      const sOff = up ? -0.80 * sp : 0.80 * sp;
      let i = 0;
      while (i < g.length) {
        if (levels[i] < 2) { i++; continue; }
        let j = i;
        while (j + 1 < g.length && levels[j + 1] >= 2) j++;
        if (j > i) {
          const x1s = g[i].stemX - STEM_W / 2, x2s = g[j].stemX + STEM_W / 2;
          sbeams.push({ x1: x1s, x2: x2s, ya: a * x1s + b + sOff, yb: a * x2s + b + sOff, up, thick: BEAM_T });
        } else {
          const sx = g[i].stemX;
          let x1s, x2s;
          if (i > 0) { x1s = sx - STEM_W / 2 - 0.55 * sp; x2s = sx + STEM_W / 2; }
          else { x1s = sx - STEM_W / 2; x2s = sx + STEM_W / 2 + 0.55 * sp; }
          sbeams.push({ x1: x1s, x2: x2s, ya: a * x1s + b + sOff, yb: a * x2s + b + sOff, up, thick: BEAM_T });
        }
        i = j + 1;
      }
    });

    // single stems / flags / dots
    for (const n of notes) {
      const cx = n.cx, y = n.y;
      if (n.group === null && n.d < 4 - 1e-6) {
        const tip = n.up ? y + STEM_LEN : y - STEM_LEN;
        const sx = cx + stemOffset(sp, n.up);
        n.stem = { x: sx, y0: y, y1: tip };
        n.tip = tip;
        if (n.d < 0.5 - 1e-6) n.flag = n.up ? "flag16thUp" : "flag16thDown";
        else if (n.d < 1.0 - 1e-6) n.flag = n.up ? "flag8thUp" : "flag8thDown";
      }
      if ([0.75, 1.5, 3.0].some(v => Math.abs(n.d - v) < 1e-6)) {
        n.dot = [cx + 0.59 * sp + 0.32 * sp, y + (n.step % 2 === 0 ? 0.5 * sp : 0)];
      }
    }

    // ties (같은 줄 안의 붙임줄: 마디 안/마디 넘어 다음 음이 같은 높이; 줄 넘어가는 붙임줄은 addCrossSystemTies에서 반쪽씩 추가)
    const ties = [];
    for (let i = 0; i + 1 < notes.length; i++) {
      const n = notes[i], nx = notes[i + 1];
      if (!n.e.tie) continue;
      if (nx.e.p !== n.e.p) continue;
      ties.push(makeTie(n, nx, sp));
    }

    // ink extents (현 번호·계이름 없음 — 가사만 아래)
    const clefBox = glyphBox(clefName, clefX, clefY, sp);
    let topInk = Math.max(4 * sp, clefBox[3]);
    let bottomInk = Math.min(0, clefBox[1]);
    const firstLedgerAbove = baseStep + 10, firstLedgerBelow = baseStep - 2;
    const include = bx => {
      if (bx[3] > topInk) topInk = bx[3];
      if (bx[1] < bottomInk) bottomInk = bx[1];
    };
    // 조표(플랫 4개) 글리프도 머리 위 여백 계산에 포함
    let headerTop = clefBox[3];
    keySteps.forEach((ks, i) => {
      const kbox = glyphBox("accidentalFlat", lay.keyX + i * KEY_FLAT_ADV * sp, yOfStep(ks, sp, baseStep), sp);
      if (kbox[3] > headerTop) headerTop = kbox[3];
      include(kbox);
    });
    for (const n of notes) {
      if (n.step >= firstLedgerAbove) {
        for (let s = firstLedgerAbove; s <= n.step; s += 2) include([n.cx - sp, yOfStep(s, sp, baseStep) - 0.04 * sp, n.cx + sp, yOfStep(s, sp, baseStep) + 0.04 * sp]);
      } else if (n.step <= firstLedgerBelow) {
        for (let s = firstLedgerBelow; s >= n.step; s -= 2) include([n.cx - sp, yOfStep(s, sp, baseStep) - 0.04 * sp, n.cx + sp, yOfStep(s, sp, baseStep) + 0.04 * sp]);
      }
      if (n.d >= 4 - 1e-6) include([n.cx - 0.844 * sp, n.y - 0.5 * sp, n.cx + 0.844 * sp, n.y + 0.5 * sp]);
      else include([n.cx - 0.59 * sp, n.y - 0.5 * sp, n.cx + 0.59 * sp, n.y + 0.5 * sp]);
      if (n.dot) include([n.dot[0], n.dot[1] - 0.2 * sp, n.dot[0] + 0.4 * sp, n.dot[1] + 0.2 * sp]);
      if (n.stem) {
        const stm = n.stem, hw = STEM_W / 2;
        include([stm.x - hw, Math.min(stm.y0, stm.y1), stm.x + hw, Math.max(stm.y0, stm.y1)]);
      }
      if (n.flag) {
        const fx = n.up ? n.cx + HEAD_HALF * sp : n.cx - HEAD_HALF * sp;
        const fy = n.up ? n.tip + 0.04 * sp : n.tip - 0.132 * sp;
        n.flagPos = [fx, fy];
        include(glyphBox(n.flag, fx, fy, sp));
      }
    }
    for (const bm of beams.concat(sbeams)) {
      include([bm.x1, Math.min(bm.ya, bm.yb) - bm.thick / 2, bm.x2, Math.max(bm.ya, bm.yb) + bm.thick / 2]);
    }
    for (const r of rests) {
      include(glyphBox(r.glyph, r.ox, r.oy, sp));
      if (r.dot) include([r.dot[0], r.dot[1] - 0.2 * sp, r.dot[0] + 0.4 * sp, r.dot[1] + 0.2 * sp]);
    }
    for (const t of ties) {
      const apex = t.y + 0.75 * (t.cy - t.y);
      include([t.x1, Math.min(t.y, apex) - 0.08 * sp, t.x2, Math.max(t.y, apex) + 0.08 * sp]);
    }

    // text baselines — 가사가 있는 단(오른손 멜로디)만 가사 자리를 비운다
    const hasLyrics = notes.some(n => n.e.ly);
    const numBase = topInk + 0.55 * sp + 1.2 + (evKey === "measures" ? MARK_BAND : 0);
    const lyricBase = bottomInk - 0.55 * sp - 0.84 * LYRIC_FS;

    let topExt = numBase + (evKey === "measures" ? 0.80 * NUM_FS + 15.5 : 0.80 * BARNO_FS);
    let tempo = null;
    if (withTempo) {
      const m = String(song.tempo || "").match(/(\d+)/);
      const bpm = m ? m[1] : String(song.tempo || "");
      const oy = Math.max(numBase - 0.62 * sp, headerTop + 0.95 * sp + 0.564 * sp);
      const dottedTempo = String(song.tempo || "").includes("♩.") || String(song.tempo || "").includes("♪.");
      tempo = {
        ox: X0 + 1.0, oy, text: "= " + bpm, dotted: dottedTempo,
        tx: X0 + 1.0 + 1.328 * sp + (dottedTempo ? 1.85 * sp : 1.4), ty: oy - 0.32 * TEMPO_FS
      };
      topExt = Math.max(topExt, oy + 2.752 * sp);
    }
    const bottomExt = hasLyrics ? lyricBase - 0.14 * LYRIC_FS - 1.08 * LYRIC_FS : lyricBase;

    return {
      song, barIndices, bounds, barLeft, clefX, keyX, keySteps, tsCenter,
      withTs, isLast, withTempo, measureNo,
      baseStep, midStep, clefName, clefY, hasLyrics, eventsKey: evKey,
      notes, rests, beams, sbeams, ties,
      numBase, lyricBase, tempo,
      topExt, bottomExt, bottomExtInk: bottomInk - 0.55 * sp, height: topExt - bottomExt
    };
  }

  // ---------- render one system to SVG ----------
  function renderSystem(P, plan, baseY) {
    const out = [];
    const song = plan.song;
    const sp = SP;
    const Y = rel => baseY - rel;
    const stroke = (x1, y1, x2, y2, w, color) =>
      `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${color || PERIOD}" stroke-width="${w}" stroke-linecap="butt"/>`;

    // staff lines
    for (let i = 0; i < 5; i++) {
      out.push(stroke(X0, Y(i * sp), X1, Y(i * sp), STAFF_LINE));
    }
    // clef (위 단 높은음자리표 · 아래 단 낮은음자리표)
    out.push(glyphStr(plan.clefName || "gClef", plan.clefX, Y(plan.clefY || 0), sp));
    // key signature — 곡의 조표(플랫 3개 또는 4개)를 음자리표 바로 뒤에 그린다
    if (plan.keySteps && plan.keySteps.length) {
      plan.keySteps.forEach((ks, i) => {
        out.push(glyphStr("accidentalFlat", plan.keyX + i * KEY_FLAT_ADV * sp, Y(yOfStep(ks, sp, plan.baseStep)), sp));
      });
    }
    // time signature
    if (plan.withTs) {
      const [num, den] = song.meter.split("/");
      const digits = num.split("").map(ch => "timeSig" + ch);
      const ws = digits.map(g => (G[g].bbox[2] - G[g].bbox[0]) * sp);
      let xcur = plan.tsCenter - ws.reduce((a, b) => a + b, 0) / 2;
      digits.forEach((g, i) => {
        const bb = G[g].bbox;
        out.push(glyphStr(g, xcur - bb[0] * sp, Y(3.0 * sp), sp));
        xcur += ws[i];
      });
      const g = "timeSig" + den;
      const bb = G[g].bbox;
      const w = (bb[2] - bb[0]) * sp;
      out.push(glyphStr(g, plan.tsCenter - w / 2 - bb[0] * sp, Y(1.0 * sp), sp));
    }
    // measure number (system start) for systems after the first
    if (plan.measureNo > 1 && !plan.withTempo) {
      out.push(`<text x="${f(X0)}" y="${f(Y(plan.numBase))}" font-family="${FONT}" font-size="${BARNO_FS}" fill="${SOFT}">${plan.measureNo}</text>`);
    }
    // tempo mark
    if (plan.tempo) {
      const t = plan.tempo;
      out.push(glyphStr("metNoteQuarterUp", t.ox, Y(t.oy), sp));
      if (t.dotted) out.push(glyphStr("augmentationDot", t.ox + 1.328 * sp + 0.10 * sp, Y(t.oy - 0.05 * sp), sp));
      out.push(`<text x="${f(t.tx)}" y="${f(Y(t.ty))}" font-family="${FONT}" font-size="${TEMPO_FS}" fill="${INK}">${esc(t.text)}</text>`);
    }
    // barlines
    const bounds = plan.bounds;
    const nb = bounds.length - 1;
    for (let k = 0; k < nb; k++) {
      out.push(stroke(bounds[k], Y(0), bounds[k], Y(4 * sp), BAR_W));
    }
    if (plan.isLast) {
      const thinX = X1 - 0.80 * sp;
      out.push(stroke(thinX, Y(0), thinX, Y(4 * sp), BAR_W));
      out.push(`<rect x="${f(X1 - 0.40 * sp)}" y="${f(Y(4 * sp))}" width="${f(0.40 * sp)}" height="${f(4 * sp)}" fill="${INK}"/>`);
    } else {
      out.push(stroke(X1, Y(0), X1, Y(4 * sp), BAR_W));
    }
    // rests
    for (const r of plan.rests) {
      out.push(glyphStr(r.glyph, r.ox, Y(r.oy), sp));
      if (r.dot) out.push(glyphStr("augmentationDot", r.dot[0], Y(r.dot[1]), sp));
    }
    // ledger lines
    const baseStep = plan.baseStep == null ? 30 : plan.baseStep;
    const firstLedgerAbove = baseStep + 10, firstLedgerBelow = baseStep - 2;
    for (const n of plan.notes) {
      if (n.step >= firstLedgerAbove) {
        for (let s = firstLedgerAbove; s <= n.step; s += 2) out.push(stroke(n.cx - sp, Y(yOfStep(s, sp, baseStep)), n.cx + sp, Y(yOfStep(s, sp, baseStep)), LEDGER_W));
      } else if (n.step <= firstLedgerBelow) {
        for (let s = firstLedgerBelow; s >= n.step; s -= 2) out.push(stroke(n.cx - sp, Y(yOfStep(s, sp, baseStep)), n.cx + sp, Y(yOfStep(s, sp, baseStep)), LEDGER_W));
      }
    }
    // stems
    for (const n of plan.notes) {
      if (n.stem) out.push(stroke(n.stem.x, Y(n.stem.y0), n.stem.x, Y(n.stem.y1), STEM_W));
    }
    // beams
    for (const bm of plan.beams.concat(plan.sbeams || [])) {
      const half = bm.thick / 2;
      out.push(`<path d="M ${f(bm.x1)} ${f(Y(bm.ya + half))} L ${f(bm.x2)} ${f(Y(bm.yb + half))} L ${f(bm.x2)} ${f(Y(bm.yb - half))} L ${f(bm.x1)} ${f(Y(bm.ya - half))} Z" fill="${INK}"/>`);
    }
    // noteheads
    for (const n of plan.notes) {
      if (n.d >= 4 - 1e-6) out.push(glyphStr("noteheadWhole", n.cx - 0.844 * sp, Y(n.y), sp));
      else if (n.d >= 2 - 1e-6) out.push(glyphStr("noteheadHalf", n.cx - 0.59 * sp, Y(n.y), sp));
      else out.push(glyphStr("noteheadBlack", n.cx - 0.59 * sp, Y(n.y), sp));
    }
    // flags & dots
    for (const n of plan.notes) {
      if (n.flagPos) out.push(glyphStr(n.flag, n.flagPos[0], Y(n.flagPos[1]), sp));
      if (n.dot) out.push(glyphStr("augmentationDot", n.dot[0], Y(n.dot[1]), sp));
    }
    // ties — 가운데가 두툼하고 양끝이 가늘게 떨어지는 초승달형 곡선
    for (const t of (plan.ties || [])) {
      const len = t.x2 - t.x1;
      const side = t.side || 1;
      const thick = t.thick || 0.18 * sp;
      const cyIn = t.cy - side * (thick / 0.75);
      out.push(`<path d="M ${f(t.x1)} ${f(Y(t.y))} C ${f(t.x1 + len * 0.25)} ${f(Y(t.cy))} ${f(t.x1 + len * 0.75)} ${f(Y(t.cy))} ${f(t.x2)} ${f(Y(t.y))} C ${f(t.x2 - len * 0.25)} ${f(Y(cyIn))} ${f(t.x1 + len * 0.25)} ${f(Y(cyIn))} ${f(t.x1)} ${f(Y(t.y))} Z" fill="${INK}" stroke="${INK}" stroke-width="0.12" stroke-linejoin="round"/>`);
    }
    // 25현은 현 번호를 적지 않는다 — 오선보와 가사만 그린다.
    // lyrics & sustain lines (인접 가사끼리 겹치지 않게 글자 크기 자동 맞춤 + 두 줄 나눔)
    const byMeasure = new Map();
    for (const n of plan.notes) {
      if (!byMeasure.has(n.measure)) byMeasure.set(n.measure, []);
      byMeasure.get(n.measure).push(n);
    }
    const lyricNotes = plan.notes
      .filter(n => { const ly = n.e.ly || ""; return ly && !"—–-".includes(ly.trim()); })
      .sort((a, b) => a.cx - b.cx);
    const lfs = new Map();
    const lwrap = new Map();
    const LY_PAD = 1.4, LY_MIN_FS = 7.0;
    for (const n of lyricNotes) {
      let fs = LYRIC_FS;
      if (n.e.ly.length > 4) fs = 8.3;
      else if (n.e.ly.length > 2) fs = 9.4;
      lfs.set(n, fs);
    }
    const lyLinesOf = n => lwrap.get(n) || [n.e.ly];
    const lyMaxW = (n, fs) => Math.max(...lyLinesOf(n).map(t => textW(t, fs)));
    const fitPass = () => {
      for (let pass = 0; pass < 4; pass++) {
        for (let i = 0; i + 1 < lyricNotes.length; i++) {
          const a = lyricNotes[i], b = lyricNotes[i + 1];
          const gap = b.cx - a.cx;
          if (gap <= 0) continue;
          const fa = lfs.get(a), fb = lfs.get(b);
          const half = lyMaxW(a, fa) / 2 + lyMaxW(b, fb) / 2;
          if (half + LY_PAD > gap) {
            const k = Math.max(0.45, (gap - LY_PAD) / half);
            lfs.set(a, Math.max(LY_MIN_FS, fa * k));
            lfs.set(b, Math.max(LY_MIN_FS, fb * k));
          }
        }
      }
    };
    fitPass();
    // 최소 글자 크기로도 인접 가사와 닿는 가사는 두 줄로 나눠 폭을 줄인다
    for (let round = 0; round < 12; round++) {
      let worst = null;
      for (let i = 0; i + 1 < lyricNotes.length; i++) {
        const a = lyricNotes[i], b = lyricNotes[i + 1];
        const gap = b.cx - a.cx;
        if (gap <= 0) continue;
        const fa = lfs.get(a), fb = lfs.get(b);
        const over = lyMaxW(a, fa) / 2 + lyMaxW(b, fb) / 2 + LY_PAD - gap;
        if (over > 0.05) {
          const cands = [a, b].filter(n => !lwrap.has(n) && n.e.ly.length >= 2);
          if (!cands.length) continue;
          const n = cands.sort((x, y) => y.e.ly.length - x.e.ly.length)[0];
          if (!worst || over > worst.over) worst = { n, over };
        }
      }
      if (!worst) break;
      const ly = worst.n.e.ly;
      const mid = Math.floor(ly.length / 2);
      let cut = -1;
      for (let k = 0; k < ly.length; k++) if (ly[k] === ' ' && (cut < 0 || Math.abs(k - mid) < Math.abs(cut - mid))) cut = k;
      if (cut < 0) cut = mid;
      const l1 = ly.slice(0, cut).trim(), l2 = ly.slice(cut).trim();
      if (!l1 || !l2) { lwrap.set(worst.n, [ly]); continue; }
      lwrap.set(worst.n, [l1, l2]);
      lfs.set(worst.n, Math.max(LY_MIN_FS, lfs.get(worst.n)));
      fitPass();
    }
    // 두 줄로 나눠도 미세하게 닿는 경우(긴 영문 가사 등)만 조금 더 줄여 여백을 확보한다
    for (let pass = 0; pass < 4; pass++) {
      for (let i = 0; i + 1 < lyricNotes.length; i++) {
        const a = lyricNotes[i], b = lyricNotes[i + 1];
        const gap = b.cx - a.cx;
        if (gap <= 0) continue;
        const fa = lfs.get(a), fb = lfs.get(b);
        const half = lyMaxW(a, fa) / 2 + lyMaxW(b, fb) / 2;
        if (half + 0.9 > gap) {
          const k = Math.max(0.4, (gap - 0.9) / half);
          lfs.set(a, Math.max(6.2, fa * k));
          lfs.set(b, Math.max(6.2, fb * k));
        }
      }
    }
    for (const arr of byMeasure.values()) {
      arr.sort((a, b) => a.cx - b.cx);
      arr.forEach((n, i) => {
        const ly = n.e.ly || "";
        if (!ly) return;
        const left = i > 0 ? arr[i - 1].cx : n.cx - 20;
        const right = i + 1 < arr.length ? arr[i + 1].cx : n.cx + 20;
        if ("—-–".includes(ly.trim())) {
          const xs = n.cx - Math.min(0.34 * (n.cx - left), 0.5 * sp);
          const xe = (i + 1 < arr.length) ? (right - 0.34 * (right - n.cx)) : (n.mr - 0.9 * sp);
          if (xe - xs > 3) out.push(stroke(xs, Y(plan.lyricBase + 0.30 * LYRIC_FS), xe, Y(plan.lyricBase + 0.30 * LYRIC_FS), 0.6, INK));
          return;
        }
        const fs = lfs.get(n) || LYRIC_FS;
        const lines = lwrap.get(n) || [ly];
        lines.forEach((line, li) => {
          const yRel = plan.lyricBase - li * fs * 1.05;
          out.push(`<text x="${f(n.cx)}" y="${f(Y(yRel))}" text-anchor="middle" font-family="${FONT}" font-size="${f(fs)}" font-weight="500" fill="${INK}">${esc(line)}</text>`);
        });
        const d = n.e.d;
        if (d >= 2 - 1e-6 && ly.length <= 2 && n.e.p !== null) {
          const w = textW(ly, fs);
          const start = n.cx + w / 2 + 3.2;
          const maxEnd = i + 1 < arr.length ? right - 8 : n.mr - 0.8 * sp;
          const beatW = (n.mr - n.ml - 2 * 1.85 * sp) / song.beats;
          const end = Math.min(start + Math.min(d * beatW * 0.30, 36), maxEnd);
          if (end - start > 4) out.push(stroke(start, Y(plan.lyricBase + 0.30 * fs), end, Y(plan.lyricBase + 0.30 * fs), 0.6, INK));
        }
      });
    }
    // ---- expression marks: 악센트·스타카토·페르미타·슬러·꾸밈음·롤·크레셴도 헤어핀 ----
    (function () {
      const markLine = (xa, ya, xb, yb, w) => stroke(xa, Y(ya), xb, Y(yb), w || 0.65, INK);
      const byM = new Map();
      for (const n of plan.notes) {
        if (!byM.has(n.measure)) byM.set(n.measure, []);
        byM.get(n.measure).push(n);
      }
      for (const arr of byM.values()) {
        arr.sort((a, b) => a.cx - b.cx);
        let i = 0;
        while (i < arr.length) {
          const a = arr[i];
          if (a.e.slur_s) {
            let j = i + 1;
            while (j < arr.length && !arr[j].e.slur_e) j++;
            if (j < arr.length) {
              const b = arr[j];
              const side = a.up ? 1 : -1;
              const x1s = a.cx + 0.45 * sp, x2s = b.cx - 0.45 * sp;
              if (x2s - x1s > 1.0 * sp) {
                const y1s = a.y + side * 1.05 * sp, y2s = b.y + side * 1.05 * sp;
                const arch = Math.min(1.15 * sp, Math.max(0.55 * sp, 0.22 * (x2s - x1s)));
                const mx = (x1s + x2s) / 2;
                out.push(`<path d="M ${f(x1s)} ${f(Y(y1s))} Q ${f(mx)} ${f(Y((y1s + y2s) / 2 + side * arch * 1.35))} ${f(x2s)} ${f(Y(y2s))}" fill="none" stroke="${INK}" stroke-width="0.65"/>`);
              }
              i = j;
            }
          }
          i++;
        }
      }
      for (const n of plan.notes) {
        const e = n.e, cx = n.cx, ny = n.y;
        if (e.acc) {
          const wch = 0.55 * sp, hch = 0.60 * sp;
          const yb0 = ny <= 4.0 * sp + 0.15 * sp ? 4.0 * sp + 5.1 : ny - 0.95 * sp;
          out.push(`<polyline points="${f(cx - wch)},${f(Y(yb0))} ${f(cx)},${f(Y(yb0 - hch))} ${f(cx + wch)},${f(Y(yb0))}" fill="none" stroke="${INK}" stroke-width="0.78"/>`);
        }
        if (e.stac) {
          const dy = n.up ? -1.0 * sp : 1.0 * sp, r = 0.19 * sp;
          out.push(`<circle cx="${f(cx)}" cy="${f(Y(ny + dy))}" r="${f(r)}" fill="${INK}"/>`);
        }
        if (e.ferm) {
          const rx = 0.78 * sp, ry = 0.60 * sp;
          let by0, flip;
          if (ny <= 4.0 * sp + 0.15 * sp) { by0 = 4.0 * sp + 4.9; flip = 1; }
          else if (ny <= 5.15 * sp) { by0 = ny + 0.95 * sp; flip = 1; }
          else { by0 = ny - 1.0 * sp; flip = -1; }
          out.push(`<path d="M ${f(cx - rx)} ${f(Y(by0))} C ${f(cx - rx)} ${f(Y(by0 + flip * ry * 1.33))} ${f(cx + rx)} ${f(Y(by0 + flip * ry * 1.33))} ${f(cx + rx)} ${f(Y(by0))}" fill="none" stroke="${INK}" stroke-width="0.8"/>`);
          out.push(`<circle cx="${f(cx)}" cy="${f(Y(by0 + flip * 0.28 * sp))}" r="${f(0.21 * sp)}" fill="${INK}"/>`);
        }
        if (e.roll) {
          const x0z = cx - 0.95 * sp, ya = ny - 1.55 * sp, yb1 = ny + 1.55 * sp, amp = 0.24 * sp;
          let prev = [x0z + amp, ya];
          for (let k = 1; k <= 4; k++) {
            const yy = ya + (yb1 - ya) * k / 4, xx = x0z + (k % 2 ? -amp : amp);
            out.push(markLine(prev[0], prev[1], xx, yy, 0.55));
            prev = [xx, yy];
          }
        }
        if (e.grace) {
          const prevN = plan.notes.filter(m => m.measure === n.measure && m.cx < cx);
          const gap = prevN.length ? cx - Math.max(...prevN.map(m => m.cx)) : cx - (n.ml + 0.5 * sp);
          if (gap >= 1.35 * sp) {
            const spg = 0.62 * sp, xg = cx - 1.25 * sp;
            const high = ny > 3.0 * sp, yg = high ? ny : ny + 1.05 * sp;
            out.push(glyphStr("noteheadBlack", xg - 0.59 * spg, Y(yg), spg));
            if (high) out.push(markLine(xg + 0.55 * spg, yg, xg + 0.55 * spg, yg + 2.0 * sp, 0.55));
            else out.push(markLine(xg - 0.55 * spg, yg, xg - 0.55 * spg, yg - 2.0 * sp, 0.55));
            if (high) out.push(`<path d="M ${f(xg + 0.35 * sp)} ${f(Y(yg + 0.55 * sp))} Q ${f((xg + cx) / 2)} ${f(Y(Math.max(yg, ny) + 1.35 * sp))} ${f(cx - 0.25 * sp)} ${f(Y(ny + 0.65 * sp))}" fill="none" stroke="${INK}" stroke-width="0.55"/>`);
            else out.push(`<path d="M ${f(xg + 0.3 * sp)} ${f(Y(yg - 0.55 * sp))} Q ${f((xg + cx) / 2)} ${f(Y(yg + 0.85 * sp))} ${f(cx - 0.25 * sp)} ${f(Y(ny + 0.72 * sp))}" fill="none" stroke="${INK}" stroke-width="0.55"/>`);
          }
        }
      }
      // 크레셴도 헤어핀 — 주선율 단(eventsKey == "measures")에만
      if ((plan.eventsKey || "measures") === "measures" && song.expr && song.expr.cresc) {
        for (const pair of song.expr.cresc) {
          const k0 = plan.barIndices.indexOf(pair[0]);
          if (k0 < 0) continue;
          const lastBar = plan.barIndices[plan.barIndices.length - 1];
          const k1 = plan.barIndices.indexOf(Math.min(pair[1], lastBar));
          if (k1 < 0) continue;
          const x0h = plan.bounds[k0] + 1.0 * sp, x1h = plan.bounds[k1 + 1] - 1.0 * sp;
          if (x1h - x0h <= 2.0 * sp) continue;
          const yh = plan.bottomExt - 0.42 * sp, hh = 0.42 * sp;
          out.push(markLine(x0h, yh, x1h, yh + hh, 0.6));
          out.push(markLine(x0h, yh, x1h, yh - hh, 0.6));
        }
      }
      // 리허설 레터 / 민요 섹션 라벨 — 주선율 단에만
      if ((plan.eventsKey || "measures") === "measures" && song.rehearsal) {
        const numTop = plan.numBase + Math.max(0.80 * NUM_FS, 0.80 * BARNO_FS);
        for (const r of song.rehearsal) {
          const ki = plan.barIndices.indexOf(r.bar);
          if (ki < 0) continue;
          const txt = String(r.label);
          const isKo = /[^\x00-\x7F]/.test(txt);
          const rfs = isKo ? 8.2 : 9.2;
          const tw = textW(txt, rfs) + (isKo ? 7.5 : 9.0);
          const bx0 = plan.bounds[ki] + 1.2, bx1 = bx0 + tw;
          const by1 = numTop + 15.5, by0 = by1 - 12.2;
          out.push(`<rect x="${f(bx0)}" y="${f(Y(by1))}" width="${f(tw)}" height="12.2" fill="none" stroke="#3f6b5a" stroke-width="0.75"/>`);
          out.push(`<text x="${f((bx0 + bx1) / 2)}" y="${f(Y(by0 + 3.4))}" text-anchor="middle" font-family="${isKo ? FONT : "'Noto Serif KR',Georgia,serif"}" font-size="${f(rfs)}" font-weight="${isKo ? 600 : 700}" fill="#3f6b5a">${esc(txt)}</text>`);
        }
      }
    })();

    return out.join("");
  }

  // ---------- full score ----------
  // 줄(line)을 넘어가는 붙임줄: 앞 줄 끝·다음 줄 처음에 반쪽 곡선
  function addCrossSystemTies(plans) {
    const flatRefs = [];
    plans.forEach((p, pi) => p.notes.forEach(n => flatRefs.push({ pi, p, n })));
    for (let i = 0; i + 1 < flatRefs.length; i++) {
      const a = flatRefs[i], b = flatRefs[i + 1], sp = SP;
      if (!a.n.e.tie || b.n.e.p !== a.n.e.p || a.pi === b.pi) continue;
      // 앞 줄 끝으로 이어지는 반쪽 곡선 — 줄 끝까지 여유 있게 뻗고 최소 0.9sp 폭을 확보
      const sa = tieSideOf(a.n);
      const x1a = a.n.cx + 0.40 * sp;
      const x2a = Math.max(x1a + 0.9 * sp, X1 - 0.12 * sp);
      const ya = a.n.y + sa * 0.45 * sp;
      const archA = tieArch(x2a - x1a, sp);
      a.p.ties.push({ x1: x1a, x2: x2a, y: ya, cy: ya + sa * archA, side: sa, thick: 0.18 * sp });
      // 다음 줄 처음에서 이어지는 반쪽 곡선
      const sb = tieSideOf(b.n);
      const x2b = b.n.cx - 0.40 * sp;
      const x1b = Math.max(X0 + 0.15 * sp, Math.min(x2b - 0.9 * sp, X0 + 0.45 * sp));
      const yb = b.n.y + sb * 0.45 * sp;
      const archB = tieArch(x2b - x1b, sp);
      b.p.ties.push({ x1: x1b, x2: x2b, y: yb, cy: yb + sb * archB, side: sb, thick: 0.18 * sp });
    }
  }

  // ---------- 미리보기 잠금 모드 (12현 score.js 와 동일한 계약) ----------
  // opts.maxBars 를 주면 앞 maxBars 마디만 잘라 선명한 미리보기 SVG 를 만든다.
  function slicePreview(song, maxBars) {
    const total = (song && song.measures) ? song.measures.length : 0;
    const limit = Number(maxBars) || 0;
    if (!song || !total || limit <= 0 || total <= limit) {
      return { view: song, truncated: false, shown: total, total: total };
    }
    const view = Object.assign({}, song);
    ["measures", "measures_easy", "measures_mid"].forEach(k => {
      if (Array.isArray(song[k])) view[k] = song[k].slice(0, limit);
    });
    return { view: view, truncated: true, shown: limit, total: total };
  }
  function tagPreview(svg, info) {
    const attrs = ` data-preview="${info.truncated ? "1" : "0"}" data-bars="${info.shown}" data-total-bars="${info.total}"`;
    const cls = info.truncated ? " score-preview" : "";
    return String(svg).replace("<svg class=\"score-svg\"", `<svg class="score-svg${cls}"${attrs}`);
  }

  function renderSoloScore(song, lhMode, truncated) {
    // 25현 가야금 독주 대보표 — 위 단: 오른손 주선율+가사(G clef) / 아래 단: 왼손 반주(F clef)
    const lhKey = lhMode === "mid" ? "measures_mid" : "measures_easy";
    const groups = systemGroups(song, lhKey);
    const p1s = [], p2s = [];
    let mNo = 1;
    groups.forEach((g, gi) => {
      const withTs = gi === 0;
      const lay = clefLayout(withTs, keyInfo(song).flats, song.meter);
      const bounds = measureBounds(song, g, lay.barLeft, lhKey);
      const isLast = gi === groups.length - 1 && !truncated;
      const p1 = planSystem(song, g, withTs, isLast, gi === 0, mNo, "measures", bounds, STAFF_TREBLE);
      const p2 = planSystem(song, g, withTs, isLast, false, 1, lhKey, bounds, STAFF_BASS);
      p1s.push(p1); p2s.push(p2);
      mNo += g.length;
    });
    addCrossSystemTies(p1s);
    const GAP = 34, TOP = 12, BOTTOM = 14, SGAP = DUET_GAP;
    const metrics = p1s.map((p1, i) => {
      const p2 = p2s[i];
      const yOff2 = -(p1.bottomExt - SGAP - p2.topExt);   // 위 단 기준선 → 아래 단 기준선 (SVG y 아래 방향)
      const bottomExt = p1.bottomExt - SGAP - p2.topExt + p2.bottomExtInk;
      const height = p1.topExt - bottomExt;
      return { p1, p2, yOff2, bottomExt, height };
    });
    const total = TOP + BOTTOM + metrics.reduce((a, m) => a + m.height, 0) + GAP * (metrics.length - 1);
    const out = [];
    const lvLabel = lhMode === "mid" ? "중급 (왼손 화음·분산)" : "초급 (왼손 1~2음)";
    out.push(`<svg class="score-svg" viewBox="0 0 ${VBW} ${f(total)}" role="img" aria-label="${esc(song.title)} 25현 가야금 독주 오선보 · ${lvLabel}" xmlns="http://www.w3.org/2000/svg">`);
    out.push(`<rect x="0" y="0" width="${VBW}" height="${f(total)}" fill="#FFFFFF"/>`);
    const stroke = (x1, y1, x2, y2, w) =>
      `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${PERIOD}" stroke-width="${w}" stroke-linecap="butt"/>`;
    let cursor = TOP;
    for (const m of metrics) {
      const baseY1 = cursor + m.p1.topExt;
      const baseY2 = baseY1 + m.yOff2;
      out.push(renderSystem(null, m.p1, baseY1));
      out.push(renderSystem(null, m.p2, baseY2));
      // 왼쪽 묶음괄호 (독주 대보표)
      const bx = X0 - 5.5;
      out.push(stroke(bx, baseY2, bx, baseY1 - 4 * SP, 1.05));
      out.push(stroke(bx, baseY1 - 4 * SP, bx + 2.4, baseY1 - 4 * SP, 0.9));
      out.push(stroke(bx, baseY2, bx + 2.4, baseY2, 0.9));
      // 세로 마디선 연결
      for (const x of m.p1.bounds) out.push(stroke(x, baseY2 - 4 * SP, x, baseY1, 0.45));
      cursor += m.height + GAP;
    }
    out.push("</svg>");
    return out.join("");
  }

  function renderScore(song, lhMode, opts) {
    const info = slicePreview(song, opts && opts.maxBars);
    const svg = renderSoloScore(info.view, lhMode === "mid" ? "mid" : "easy", info.truncated);
    return tagPreview(svg, info);
  }

  // 미리보기 잠금(앞 maxBars 마디만) 렌더 — shop.js 에서도 직접 사용
  function renderScorePreview(song, lhMode, maxBars) {
    return renderScore(song, lhMode, { maxBars: maxBars });
  }


  // ---------- 25현 웹사이트·PDF용 내보내기 (곡별 시스템 SVG 분리) ----------
  // renderSoloScore 와 같은 조판이지만, 한 줄(system)씩 따로 SVG 를 만들어
  // 홈페이지 상세의 오선보와 곡별 PDF 페이지 나눔에 함께 사용한다.
  function renderSystems(song, lhMode) {
    const mode = lhMode === "mid" ? "mid" : "easy";
    const lhKey = mode === "mid" ? "measures_mid" : "measures_easy";
    const groups = systemGroups(song, lhKey);
    const p1s = [], p2s = [];
    let mNo = 1;
    groups.forEach((g, gi) => {
      const withTs = gi === 0;
      const lay = clefLayout(withTs, keyInfo(song).flats, song.meter);
      const bounds = measureBounds(song, g, lay.barLeft, lhKey);
      const isLast = gi === groups.length - 1;
      const p1 = planSystem(song, g, withTs, isLast, gi === 0, mNo, "measures", bounds, STAFF_TREBLE);
      const p2 = planSystem(song, g, withTs, isLast, false, 1, lhKey, bounds, STAFF_BASS);
      p1s.push(p1); p2s.push(p2);
      mNo += g.length;
    });
    addCrossSystemTies(p1s);
    const TOP = 12, BOTTOM = 14, SGAP = DUET_GAP;
    const lvLabel = mode === "mid" ? "중급 (왼손 화음·분산)" : "초급 (왼손 1~2음)";
    const out = [];
    const stroke = (x1, y1, x2, y2, w) =>
      `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${PERIOD}" stroke-width="${w}" stroke-linecap="butt"/>`;
    p1s.forEach((p1, i) => {
      const p2 = p2s[i];
      const yOff2 = -(p1.bottomExt - SGAP - p2.topExt);
      const bottomExt = p1.bottomExt - SGAP - p2.topExt + p2.bottomExtInk;
      const height = p1.topExt - bottomExt;
      const total = TOP + BOTTOM + height;
      const parts = [];
      parts.push(`<svg class="score-svg" viewBox="0 0 ${VBW} ${f(total)}" role="img" aria-label="${esc(song.title)} 25현 가야금 독주 오선보 · ${lvLabel}" xmlns="http://www.w3.org/2000/svg">`);
      parts.push(`<rect x="0" y="0" width="${VBW}" height="${f(total)}" fill="#FFFFFF"/>`);
      const baseY1 = TOP + p1.topExt;
      const baseY2 = baseY1 + yOff2;
      parts.push(renderSystem(null, p1, baseY1));
      parts.push(renderSystem(null, p2, baseY2));
      // 왼쪽 묶음괄호 (독주 대보표)
      const bx = X0 - 5.5;
      parts.push(stroke(bx, baseY2, bx, baseY1 - 4 * SP, 1.05));
      parts.push(stroke(bx, baseY1 - 4 * SP, bx + 2.4, baseY1 - 4 * SP, 0.9));
      parts.push(stroke(bx, baseY2, bx + 2.4, baseY2, 0.9));
      // 세로 마디선 연결
      for (const x of p1.bounds) parts.push(stroke(x, baseY2 - 4 * SP, x, baseY1, 0.45));
      parts.push("</svg>");
      out.push({ svg: parts.join(""), height: total, width: VBW, bars: (groups[i] || []).map(b => b + 1), first: i === 0, last: i === p1s.length - 1 });
    });
    return out;
  }

  window.__renderScore = renderScore;
  window.__scoreMeta = { VBW, X0, X1, SP, TUNE_BASE };
  window.__songs25 = SONGS;
  window.GayageumScore25 = {
    renderScore: renderScore,
    renderScorePreview: renderScorePreview,
    PREVIEW_BARS: 12,
    renderSystems: renderSystems,
    MR_INFO: MR_INFO,
    KEY_INFO: KEY_INFO,
    keyInfo: keyInfo
  };
})();
