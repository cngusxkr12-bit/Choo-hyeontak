// 12현 가야금 악보 · MR 스토어 — Bravura SMuFL 기반 SVG 오선보 렌더러 (오프라인 번들)
// 곡 데이터·상점 UI·플레이어는 shop.js 에서 이 렌더러(GayageumScore.renderScore)를 불러 씁니다.
(function () {
  const G = window.GAYAGEUM_GLYPHS || {};
  const SONGS = (window.GAYAGEUM_SONGS || []).slice();
  const DONE_PREFIX = "gayageum_site_done_v1:";
  // ---------- MR 반주 (전 110곡 완곡: 가요·OST·밴드 20 + 12/19 단선율 10 + 찬송가·CCM 10 + 12/22~12/28 스튜디오 MR 70) ----------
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
    // 2026-12-22 신규 10곡 — 야금야금 MR 믹서 v3 스튜디오 MR (곡별 장르 프리셋·반 마디 코드 변화 반영)
    "nuni-ojanha": { file: "mr/01-눈이오잖아-MR.mp3", bpm: 96, bars: 24, dur: 66.8, studio: true },
    "geunyeoga-cheoeum-uldeon-nal": { file: "mr/02-그녀가처음울던날-MR.mp3", bpm: 106, bars: 32, dur: 79.1, studio: true },
    "bimilbeonho-486": { file: "mr/03-비밀번호486-MR.mp3", bpm: 138, bars: 36, dur: 67.9, studio: true },
    "manchanga": { file: "mr/04-만찬가-MR.mp3", bpm: 103, bars: 24, dur: 62.6, studio: true },
    "aroha": { file: "mr/05-아로하-MR.mp3", bpm: 100, bars: 40, dur: 102.8, studio: true },
    "gieogeul-geotneun-sigan": { file: "mr/06-기억을걷는시간-MR.mp3", bpm: 89, bars: 31, dur: 91.4, studio: true },
    "geugeosmani-nae-sesang": { file: "mr/07-그것만이내세상-MR.mp3", bpm: 47, bars: 51, dur: 271.9, studio: true },
    "sarangeuro": { file: "mr/08-사랑으로-MR.mp3", bpm: 62, bars: 26, dur: 110.9, studio: true },
    "yeppeosseo": { file: "mr/09-예뻤어-MR.mp3", bpm: 84, bars: 34, dur: 105.2, studio: true },
    "jujeohaneun-yeondul": { file: "mr/10-주저하는연인들을위해-MR.mp3", bpm: 72, bars: 54, dur: 188.5, studio: true },
    // 2026-12-23 신규 10곡 — 야금야금 Studio MR v4 (차임 카운트인·-14 LUFS·48kHz 320k 매스터의 320k 유료·128k 20초 미리듣기)
    "keuriseumaseunikka": { file: "mr/01-크리스마스니까-MR.mp3", bpm: 75, bars: 44, dur: 149.9, studio: true },
    "naneun-banditbul": { file: "mr/02-나는반딧불-MR.mp3", bpm: 77, bars: 45, dur: 149.3, studio: true },
    "oraedoen-norae": { file: "mr/03-오래된노래-MR.mp3", bpm: 72, bars: 31, dur: 112.6, studio: true },
    "ditto": { file: "mr/04-Ditto-MR.mp3", bpm: 134, bars: 52, dur: 98.4, studio: true },
    "biwa-dangsin": { file: "mr/05-비와당신-MR.mp3", bpm: 82, bars: 52, dur: 161.0, studio: true },
    "butter-fly": { file: "mr/06-Butter-Fly-MR.mp3", bpm: 165, bars: 46, dur: 71.9, studio: true },
    "hi-bully": { file: "mr/07-HiBully-MR.mp3", bpm: 99, bars: 38, dur: 99.0, studio: true },
    "far-away": { file: "mr/08-Faraway-MR.mp3", bpm: 122, bars: 36, dur: 76.3, studio: true },
    "aengkol-yocheong-geumji": { file: "mr/09-앵콜요청금지-MR.mp3", bpm: 124, bars: 45, dur: 92.5, studio: true },
    "naneun-nabi": { file: "mr/10-나는나비-MR.mp3", bpm: 128, bars: 45, dur: 89.8, studio: true },

    // 2026-12-24·25 신규 20곡 — 야금야금 Studio MR v5 (차임 카운트인·-14 LUFS·48kHz 320k 마스터)
    "love-dive": { file: "mr/01-LOVEDIVE-MR.mp3", bpm: 118, bars: 52, dur: 111.5, studio: true },
    "dynamite": { file: "mr/02-Dynamite-MR.mp3", bpm: 114, bars: 44, dur: 98.5, studio: true },
    "oneul-only-i-love-you": { file: "mr/03-오늘만ILOVEYOU-MR.mp3", bpm: 136, bars: 40, dur: 75.9, studio: true },
    "love-attack": { file: "mr/04-LOVEATTACK-MR.mp3", bpm: 112, bars: 48, dur: 108.8, studio: true },
    "first-snow-exo": { file: "mr/05-첫눈-MR.mp3", bpm: 83, bars: 48, dur: 148.2, studio: true },
    "every-moment-of-you": { file: "mr/06-너의모든순간-MR.mp3", bpm: 82, bars: 50, dur: 155.8, studio: true },
    "akmu-heartbreak": { file: "mr/07-어떻게이별까지사랑하겠어-MR.mp3", bpm: 65, bars: 42, dur: 165.3, studio: true },
    "sarang-inga-bwa": { file: "mr/08-사랑인가봐-MR.mp3", bpm: 85, bars: 44, dur: 133.6, studio: true },
    "sonagi": { file: "mr/09-소나기-MR.mp3", bpm: 67, bars: 44, dur: 167.7, studio: true },
    "first-snow-go": { file: "mr/10-첫눈처럼너에게가겠다-MR.mp3", bpm: 67, bars: 40, dur: 153.4, studio: true },
    "jingle-bells": { file: "mr/01-징글벨-MR.mp3", bpm: 120, bars: 52, dur: 110.0, studio: true },
    "changbak-outside": { file: "mr/02-창밖을보라-MR.mp3", bpm: 126, bars: 48, dur: 97.3, studio: true },
    "merry-christmas-in-advance": { file: "mr/03-미리메리크리스마스-MR.mp3", bpm: 122, bars: 48, dur: 100.2, studio: true },
    "apt": { file: "mr/04-APT-MR.mp3", bpm: 149, bars: 48, dur: 82.5, studio: true },
    "happy-day6": { file: "mr/05-HAPPY-MR.mp3", bpm: 160, bars: 60, dur: 95.2, studio: true },
    "to-reach-you-10cm": { file: "mr/06-너에게닿기를-MR.mp3", bpm: 126, bars: 56, dur: 112.3, studio: true },
    "every-day-every-moment": { file: "mr/07-모든날모든순간-MR.mp3", bpm: 67, bars: 56, dur: 210.7, studio: true },
    "oreumakgil-uphill": { file: "mr/08-오르막길-MR.mp3", bpm: 66, bars: 60, dur: 228.4, studio: true },
    "inyeon-fate": { file: "mr/09-인연-MR.mp3", bpm: 70, bars: 64, dur: 229.4, studio: true },
    "wind-blowing-place": { file: "mr/10-바람이불어오는곳-MR.mp3", bpm: 96, bars: 60, dur: 157.8, studio: true },

    // 2026-12-26·27·28 신규 30곡 — 야금야금 Studio MR v5 (차임 카운트인·-14 LUFS·48kHz 320k 마스터)
    "magnetic-illit": { file: "mr/01-Magnetic-MR.mp3", bpm: 131, bars: 56, dur: 108.1, studio: true },
    "super-shy-newjeans": { file: "mr/02-SuperShy-MR.mp3", bpm: 150, bars: 52, dur: 88.3, studio: true },
    "butter-bts": { file: "mr/03-Butter-MR.mp3", bpm: 110, bars: 48, dur: 110.6, studio: true },
    "chwijung-gobaek-kimminseok": { file: "mr/04-취중고백-MR.mp3", bpm: 61, bars: 51, dur: 211.1, studio: true },
    "bam-yanggaeng-bibi": { file: "mr/05-밤양갱-MR.mp3", bpm: 88.5, bars: 62, dur: 134.7, studio: true },
    "geudaeman-isseumyeon-nerdconnection": { file: "mr/06-그대만있다면-MR.mp3", bpm: 69, bars: 53, dur: 194.4, studio: true },
    "neoreul-manna-paulkim": { file: "mr/07-너를만나-MR.mp3", bpm: 72, bars: 44, dur: 156.6, studio: true },
    "yeoubi-leesunhee": { file: "mr/08-여우비-MR.mp3", bpm: 70, bars: 69, dur: 186.8, studio: true },
    "heejae-sungsky": { file: "mr/09-희재-MR.mp3", bpm: 60, bars: 58, dur: 242.6, studio: true },
    "bulgeun-noeul-bigbang": { file: "mr/10-붉은노을-MR.mp3", bpm: 125, bars: 49, dur: 99.8, studio: true },
    "golden-huntrx": { file: "mr/01-Golden-MR.mp3", bpm: 125, bars: 79, dur: 157.4, studio: true },
    "hype-boy-newjeans": { file: "mr/02-HypeBoy-MR.mp3", bpm: 100, bars: 77, dur: 193.8, studio: true },
    "seven-jungkook": { file: "mr/03-Seven-MR.mp3", bpm: 125, bars: 85, dur: 168.7, studio: true },
    "episode-leemujin": { file: "mr/04-에피소드-MR.mp3", bpm: 118, bars: 65, dur: 138.1, studio: true },
    "love-always-runs-away-lim": { file: "mr/05-사랑은늘도망가-MR.mp3", bpm: 66, bars: 60, dur: 228.4, studio: true },
    "gradation-10cm": { file: "mr/06-그라데이션-MR.mp3", bpm: 104, bars: 77, dur: 186.6, studio: true },
    "bogo-sipda-kimbeomsu": { file: "mr/07-보고싶다-MR.mp3", bpm: 64, bars: 56, dur: 220.3, studio: true },
    "insa-bumjin": { file: "mr/08-인사-MR.mp3", bpm: 73, bars: 52, dur: 180.8, studio: true },
    "your-number-annyeong": { file: "mr/09-너의번호를누르고-MR.mp3", bpm: 68, bars: 57, dur: 211.3, studio: true },
    "airplane-turtles": { file: "mr/10-비행기-MR.mp3", bpm: 120, bars: 78, dur: 161.7, studio: true },
    "supernova-aespa": { file: "mr/01-Supernova-MR.mp3", bpm: 120, bars: 72, dur: 149.8, studio: true },
    "gomin-jungdok-qwer": { file: "mr/02-고민중독-MR.mp3", bpm: 176, bars: 63, dur: 91.0, studio: true },
    "heeojija-malhaeyo-parkjaejung": { file: "mr/03-헤어지자말해요-MR.mp3", bpm: 68, bars: 72, dur: 264.2, studio: true },
    "eunggeupsil-izi": { file: "mr/04-응급실-MR.mp3", bpm: 72, bars: 51, dur: 179.9, studio: true },
    "geowi-kkum-insooni": { file: "mr/05-거위의꿈-MR.mp3", bpm: 68, bars: 60, dur: 221.8, studio: true },
    "geokjeong-marayo-geudae-leejeok": { file: "mr/06-걱정말아요그대-MR.mp3", bpm: 68, bars: 45, dur: 168.9, studio: true },
    "soju-hanjan-limchangjung": { file: "mr/07-소주한잔-MR.mp3", bpm: 75, bars: 60, dur: 201.8, studio: true },
    "joheun-nal-iu": { file: "mr/08-좋은날-MR.mp3", bpm: 128, bars: 67, dur: 131.2, studio: true },
    "eoreun-sondia": { file: "mr/09-어른-MR.mp3", bpm: 61, bars: 61, dur: 250.7, studio: true },
    "ijen-geuraesseumyeon-joyongpil": { file: "mr/10-이젠그랬으면좋겠네-MR.mp3", bpm: 67, bars: 61, dur: 228.6, studio: true }
  };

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
  const PRESS_FS = 5.8;              // '8누름' 처럼 현 번호에 붙는 '누름' 글자 크기
  const PRESS_DY = 0.80 * NUM_FS + 1.5;   // 숫자 기준선 → 그 위 '누름' 기준선
  const PRESS_TOP = PRESS_DY + 0.95 * PRESS_FS;  // 숫자 기준선 → '누름' 글자 꼭대기
  const isPressString = s => s != null && String(s).indexOf("누름") >= 0;
  const MIDDLE_STEP = 34;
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

  function clefLayout(withTs, meter) {
    const sp = SP;
    const clefW = 2.684 * sp;
    const clefX = X0 + 2.0;
    let tsCenter = null, barLeft;
    if (withTs) {
      // 12/8처럼 두 자리 분자는 기존 중심(0.86sp)보다 넓어 음자리표와 겹치므로 그만큼 뒤로 민다
      const extra = Math.max(0, tsHalfWidthSp(meter) - 0.86) * sp;
      tsCenter = clefX + clefW + 0.45 * sp + 0.86 * sp + extra;
      barLeft = tsCenter + 0.86 * sp + 0.9 * sp + extra;
    } else {
      barLeft = clefX + clefW + 1.4 * sp;
    }
    return { clefX, clefW, tsCenter, barLeft };
  }

  const DUET_PAD_SP = 2.5, DUET_GAP = 9.0;

  function measureBounds(song, barIndices, barLeft) {
    const beats = song.beats;
    const weights = barIndices.map(bi => {
      const n1 = song.measures[bi].length;
      const n2 = (song.measures2 && song.measures2[bi]) ? song.measures2[bi].length : 0;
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

  // 2중주일 때는 두 단의 음표 밀도를 모두 검사한다
  function minGapRatio(song, barIndices, withTs) {
    const sp = SP;
    const lay = clefLayout(withTs, song.meter);
    const bounds = measureBounds(song, barIndices, lay.barLeft);
    const beats = song.beats;
    const pad = (song.measures2 ? DUET_PAD_SP : 1.85) * sp;
    let best = Infinity;
    const keys = song.measures2 ? ["measures", "measures2"] : ["measures"];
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

  function systemGroups(song) {
    return candidateGroups(song.measures.length)[0];
  }

  function yOfStep(step, sp) { return (step - 30) * sp / 2; }
  function stemOffset(sp, up) {
    const off = HEAD_HALF * sp - STEM_W / 2;
    return up ? off : -off;
  }

  // ---------- 이음줄(붙임줄) 기하 — 음표머리 바깥쪽에 여유 있게 띄우고 가운데가 두툼한 초승달형 ----------
  function tieSideOf(n) {
    const up = n.up !== null && n.up !== undefined ? n.up : (n.step < MIDDLE_STEP);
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
  function planSystem(song, barIndices, withTs, isLast, withTempo, measureNo, eventsKey, boundsOverride) {
    const sp = SP;
    const beats = song.beats;
    const lay = clefLayout(withTs, song.meter);
    const clefX = lay.clefX, clefW = lay.clefW, tsCenter = lay.tsCenter, barLeft = lay.barLeft;
    const bounds = boundsOverride || measureBounds(song, barIndices, barLeft);
    const evKey = eventsKey || "measures";
    const pad = (song.measures2 ? DUET_PAD_SP : 1.85) * sp;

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
          cx: it.cx, e, step: e.step, y: yOfStep(e.step, sp), d: e.d,
          group: null, up: null, measure: k, ml, mr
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
      if (n.group === null) n.up = n.step < MIDDLE_STEP;
      else {
        const g = beamed[n.group];
        n.up = g.reduce((a, m) => a + (m.step - MIDDLE_STEP), 0) < 0;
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

    // ink extents (계이름 줄 없음 — 현 번호는 위, 가사만 아래)
    let topInk = 4.392 * sp;
    let bottomInk = -2.632 * sp;
    const include = bx => {
      if (bx[3] > topInk) topInk = bx[3];
      if (bx[1] < bottomInk) bottomInk = bx[1];
    };
    for (const n of notes) {
      if (n.step >= 40) {
        for (let s = 40; s <= n.step; s += 2) include([n.cx - sp, yOfStep(s, sp) - 0.04 * sp, n.cx + sp, yOfStep(s, sp) + 0.04 * sp]);
      } else if (n.step <= 28) {
        for (let s = 28; s >= n.step; s -= 2) include([n.cx - sp, yOfStep(s, sp) - 0.04 * sp, n.cx + sp, yOfStep(s, sp) + 0.04 * sp]);
      }
      if (n.d >= 4 - 1e-6) include([n.cx - 0.844 * sp, n.y - 0.5 * sp, n.cx + 0.844 * sp, n.y + 0.5 * sp]);
      else include([n.cx - 0.59 * sp, n.y - 0.5 * sp, n.cx + 0.59 * sp, n.y + 0.5 * sp]);
      if (n.dot) include([n.dot[0], n.dot[1] - 0.2 * sp, n.dot[0] + 0.4 * sp, n.dot[1] + 0.2 * sp]);
      if (n.stem) {
        const st = n.stem, hw = STEM_W / 2;
        include([st.x - hw, Math.min(st.y0, st.y1), st.x + hw, Math.max(st.y0, st.y1)]);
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

    // text baselines
    const numBase = topInk + 0.55 * sp + 1.2 + (evKey === "measures" ? MARK_BAND : 0);
    const lyricBase = bottomInk - 0.55 * sp - 0.84 * LYRIC_FS;

    let topExt = evKey === "measures" ? numBase + Math.max(0.80 * NUM_FS + 15.5, PRESS_TOP + 15.5) : numBase + 0.80 * NUM_FS;
    if (evKey !== "measures" && notes.some(n => isPressString(n.e.string))) topExt = Math.max(topExt, numBase + PRESS_TOP);
    let tempo = null;
    if (withTempo) {
      const m = String(song.tempo || "").match(/(\d+)/);
      const bpm = m ? m[1] : String(song.tempo || "");
      const oy = Math.max(numBase - 0.62 * sp, 4.392 * sp + 0.55 * sp + 0.564 * sp);
      const dottedTempo = String(song.tempo || "").includes("♩.") || String(song.tempo || "").includes("♪.");
      tempo = {
        ox: X0 + 1.0, oy, text: "= " + bpm, dotted: dottedTempo,
        tx: X0 + 1.0 + 1.328 * sp + (dottedTempo ? 1.85 * sp : 1.4), ty: oy - 0.32 * TEMPO_FS
      };
      topExt = Math.max(topExt, oy + 2.752 * sp);
    }
    const bottomExt = lyricBase - 0.14 * LYRIC_FS - (evKey === "measures" ? 1.08 * LYRIC_FS : 0);

    return {
      song, barIndices, bounds, barLeft, clefX, tsCenter, eventsKey: evKey,
      withTs, isLast, withTempo, measureNo,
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
    // clef
    out.push(glyphStr("gClef", plan.clefX, Y(0), sp));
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
    for (const n of plan.notes) {
      if (n.step >= 40) {
        for (let s = 40; s <= n.step; s += 2) out.push(stroke(n.cx - sp, Y(yOfStep(s, sp)), n.cx + sp, Y(yOfStep(s, sp)), LEDGER_W));
      } else if (n.step <= 28) {
        for (let s = 28; s >= n.step; s -= 2) out.push(stroke(n.cx - sp, Y(yOfStep(s, sp)), n.cx + sp, Y(yOfStep(s, sp)), LEDGER_W));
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
    // string numbers (neighbor-aware shrink: 16분음표처럼 간격이 좁으면 숫자 크기를 줄인다)
    const byMeasureN = new Map();
    for (const n of plan.notes) {
      if (!byMeasureN.has(n.measure)) byMeasureN.set(n.measure, []);
      byMeasureN.get(n.measure).push(n);
    }
    for (const arr of byMeasureN.values()) {
      arr.sort((a, b) => a.cx - b.cx);
      arr.forEach((n, i) => {
        if (!n.e.string) return;
        const left = i > 0 ? arr[i - 1].cx : n.cx - 30;
        const right = i + 1 < arr.length ? arr[i + 1].cx : n.cx + 30;
        const avail = Math.max(4.0, Math.min(n.cx - left, right - n.cx) - 0.6);
        const full = String(n.e.string);
        const press = isPressString(full);
        // '8누름' → 숫자 '8' 은 일반 현 번호와 같은 자리·모양으로, '누름' 은 그 위에 작게
        const label = press ? full.replace(/누름/g, "") : full;
        let fs = NUM_FS;
        while (textW(label, fs) > avail && fs > 4.8) fs -= 0.25;
        out.push(`<text x="${f(n.cx)}" y="${f(Y(plan.numBase))}" text-anchor="middle" font-family="${FONT}" font-size="${f(fs)}" font-weight="500" fill="${INK}">${esc(label)}</text>`);
        if (press) {
          // '누름' 은 숫자 줄 위의 띄워진 자리에 그려 이웃 숫자와 세로로 겹치지 않는다.
          // 바로 옆 음표에도 '누름' 이 붙을 때만 서로 닿지 않게 가로 폭을 줄인다.
          const prevPress = i > 0 && isPressString(arr[i - 1].e.string);
          const nextPress = i + 1 < arr.length && isPressString(arr[i + 1].e.string);
          let wLimit = Infinity;
          if (prevPress) wLimit = Math.min(wLimit, 2 * (n.cx - left) - 0.8);
          if (nextPress) wLimit = Math.min(wLimit, 2 * (right - n.cx) - 0.8);
          let nfs = PRESS_FS;
          while (textW("누름", nfs) > wLimit && nfs > 3.0) nfs -= 0.2;
          out.push(`<text x="${f(n.cx)}" y="${f(Y(plan.numBase + PRESS_DY))}" text-anchor="middle" font-family="${FONT}" font-size="${f(nfs)}" font-weight="600" fill="${INK}">누름</text>`);
        }
      });
    }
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
          lfs.set(a, Math.max(6.0, fa * k));
          lfs.set(b, Math.max(6.0, fb * k));
        }
      }
    }
    // 마디 경계(세로 마디선) 넘지 않게 양끝 가사 폭 보정
    for (const arr of byMeasure.values()) {
      const lyrs = arr.filter(n => { const ly = n.e.ly || ""; return ly && !"—–-".includes(ly.trim()); }).sort((a, b) => a.cx - b.cx);
      if (!lyrs.length) continue;
      [[lyrs[0], "L"], [lyrs[lyrs.length - 1], "R"]].forEach(([n, side]) => {
        const fs0 = lfs.get(n) || LYRIC_FS;
        const hw = lyMaxW(n, fs0) / 2;
        const avail = side === "L" ? n.cx - (n.ml + 0.55 * sp) - 0.45 : (n.mr - 0.55 * sp - 0.45) - n.cx;
        if (avail > 2.0 && hw > avail) lfs.set(n, Math.max(6.0, fs0 * avail / hw));
      });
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

  // ---------- 미리보기 잠금 모드 ----------
  // opts.maxBars 를 주면 앞 maxBars 마디만 잘라서 선명한 미리보기 SVG 를 만든다.
  // (shop.js 가 미결제 곡에 이 옵션을 넘겨 12마디 미리보기 + 잠금 배너를 표시한다)
  function slicePreview(song, maxBars) {
    const total = (song && song.measures) ? song.measures.length : 0;
    const limit = Number(maxBars) || 0;
    if (!song || !total || limit <= 0 || total <= limit) {
      return { view: song, truncated: false, shown: total, total: total };
    }
    const view = Object.assign({}, song);
    view.measures = song.measures.slice(0, limit);
    if (Array.isArray(song.measures2)) view.measures2 = song.measures2.slice(0, limit);
    return { view: view, truncated: true, shown: limit, total: total };
  }
  function tagPreview(svg, info) {
    const attrs = ` data-preview="${info.truncated ? "1" : "0"}" data-bars="${info.shown}" data-total-bars="${info.total}"`;
    const cls = info.truncated ? " score-preview" : "";
    return String(svg).replace("<svg class=\"score-svg\"", `<svg class="score-svg${cls}"${attrs}`);
  }

  function renderSingleScore(song, evKey, truncated) {
    // 한 단만 보기 (1파트 또는 2파트) — 줄 배치와 여백은 기존 단일 오선보와 같다
    let view;
    if (evKey === "measures2") view = Object.assign({}, song, { measures: song.measures2, measures2: null });
    else view = Object.assign({}, song, { measures2: null });
    const groups = systemGroups(view);
    const plans = [];
    let mNo = 1;
    groups.forEach((g, gi) => {
      const p = planSystem(view, g, gi === 0, gi === groups.length - 1 && !truncated, gi === 0, mNo);
      plans.push(p);
      mNo += g.length;
    });
    addCrossSystemTies(plans);
    const GAP = 30, TOP = 10, BOTTOM = 14;
    const total = TOP + BOTTOM + plans.reduce((a, p) => a + p.height, 0) + GAP * (plans.length - 1);
    const out = [];
    const label = evKey === "measures2" ? "가야금 2파트" : (song.measures2 ? "가야금 1파트" : "12현 가야금 오선보");
    out.push(`<svg class="score-svg" viewBox="0 0 ${VBW} ${f(total)}" role="img" aria-label="${esc(song.title)} ${label}" focusable="false" xmlns="http://www.w3.org/2000/svg">`);
    out.push(`<g aria-hidden="true">`);
    out.push(`<rect x="0" y="0" width="${VBW}" height="${f(total)}" fill="#FFFFFF"/>`);
    let cursor = TOP;
    for (const p of plans) {
      const baseY = cursor + p.topExt;
      out.push(renderSystem(null, p, baseY));
      cursor += p.height + GAP;
    }
    out.push("</g></svg>");
    return out.join("");
  }

  function renderDuetScore(song, truncated) {
    const groups = systemGroups(song);
    const p1s = [], p2s = [];
    let mNo = 1;
    groups.forEach((g, gi) => {
      const withTs = gi === 0;
      const lay = clefLayout(withTs, song.meter);
      const bounds = measureBounds(song, g, lay.barLeft);
      const isLast = gi === groups.length - 1 && !truncated;
      const p1 = planSystem(song, g, withTs, isLast, gi === 0, mNo, "measures", bounds);
      const p2 = planSystem(song, g, withTs, isLast, false, 1, "measures2", bounds);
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
    out.push(`<svg class="score-svg" viewBox="0 0 ${VBW} ${f(total)}" role="img" aria-label="${esc(song.title)} 12현 가야금 2중주 오선보" focusable="false" xmlns="http://www.w3.org/2000/svg">`);
    out.push(`<g aria-hidden="true">`);
    out.push(`<rect x="0" y="0" width="${VBW}" height="${f(total)}" fill="#FFFFFF"/>`);
    const stroke = (x1, y1, x2, y2, w) =>
      `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${PERIOD}" stroke-width="${w}" stroke-linecap="butt"/>`;
    let cursor = TOP;
    for (const m of metrics) {
      const baseY1 = cursor + m.p1.topExt;
      const baseY2 = baseY1 + m.yOff2;
      out.push(renderSystem(null, m.p1, baseY1));
      out.push(renderSystem(null, m.p2, baseY2));
      // 왼쪽 묶음괄호 (2단 대보표)
      const bx = X0 - 5.5;
      out.push(stroke(bx, baseY2, bx, baseY1 - 4 * SP, 1.05));
      out.push(stroke(bx, baseY1 - 4 * SP, bx + 2.4, baseY1 - 4 * SP, 0.9));
      out.push(stroke(bx, baseY2, bx + 2.4, baseY2, 0.9));
      // 세로 마디선 연결
      for (const x of m.p1.bounds) out.push(stroke(x, baseY2 - 4 * SP, x, baseY1, 0.45));
      cursor += m.height + GAP;
    }
    out.push("</g></svg>");
    return out.join("");
  }

  function renderScore(song, mode, opts) {
    const info = slicePreview(song, opts && opts.maxBars);
    const view = info.view;
    let svg;
    if (view && view.measures2) {
      if (mode === "part1") svg = renderSingleScore(view, "measures", info.truncated);
      else if (mode === "part2") svg = renderSingleScore(view, "measures2", info.truncated);
      else svg = renderDuetScore(view, info.truncated);
    } else {
      svg = renderSingleScore(view, "measures", info.truncated);
    }
    return tagPreview(svg, info);
  }

  // 미리보기 잠금(앞 maxBars 마디만) 렌더 — shop.js 에서도 직접 사용
  function renderScorePreview(song, mode, maxBars) {
    return renderScore(song, mode, { maxBars: maxBars });
  }

  // compute top/bottom extents of a planned system (same rules as the PDF engine)
  function computeExtents(plan) {
    const sp = SP;
    let topInk = 4.392 * sp;
    let bottomInk = -2.632 * sp;
    const inc = bx => { if (bx[3] > topInk) topInk = bx[3]; if (bx[1] < bottomInk) bottomInk = bx[1]; };
    for (const n of plan.notes) {
      if (n.step >= 40) for (let s = 40; s <= n.step; s += 2) inc([n.cx - sp, yOfStep(s, sp) - 0.04 * sp, n.cx + sp, yOfStep(s, sp) + 0.04 * sp]);
      if (n.step <= 28) for (let s = 28; s >= n.step; s -= 2) inc([n.cx - sp, yOfStep(s, sp) - 0.04 * sp, n.cx + sp, yOfStep(s, sp) + 0.04 * sp]);
      if (n.d >= 4 - 1e-6) inc([n.cx - 0.844 * sp, n.y - 0.5 * sp, n.cx + 0.844 * sp, n.y + 0.5 * sp]);
      else inc([n.cx - 0.59 * sp, n.y - 0.5 * sp, n.cx + 0.59 * sp, n.y + 0.5 * sp]);
      if (n.dot) inc([n.dot[0], n.dot[1] - 0.2 * sp, n.dot[0] + 0.4 * sp, n.dot[1] + 0.2 * sp]);
      if (n.stem) { const st = n.stem, hw = STEM_W / 2; inc([st.x - hw, Math.min(st.y0, st.y1), st.x + hw, Math.max(st.y0, st.y1)]); }
      if (n.flagPos) inc(glyphBox(n.flag, n.flagPos[0], n.flagPos[1], sp));
    }
    for (const bm of plan.beams.concat(plan.sbeams || [])) inc([bm.x1, Math.min(bm.ya, bm.yb) - bm.thick / 2, bm.x2, Math.max(bm.ya, bm.yb) + bm.thick / 2]);
    for (const r of plan.rests) {
      inc(glyphBox(r.glyph, r.ox, r.oy, sp));
      if (r.dot) inc([r.dot[0], r.dot[1] - 0.2 * sp, r.dot[0] + 0.4 * sp, r.dot[1] + 0.2 * sp]);
    }
    for (const t of (plan.ties || [])) {
      const apex = t.y + 0.75 * (t.cy - t.y);
      inc([t.x1, Math.min(t.y, apex) - 0.08 * sp, t.x2, Math.max(t.y, apex) + 0.08 * sp]);
    }
    let topExt = plan.numBase + 0.80 * NUM_FS;
    if (plan.notes.some(n => isPressString(n.e.string))) topExt = Math.max(topExt, plan.numBase + PRESS_TOP);
    if (plan.tempo) topExt = Math.max(topExt, plan.tempo.oy + 2.752 * sp);
    const bottomExt = plan.lyricBase - 0.14 * LYRIC_FS;
    return { topExt, bottomExt };
  }
  // ---------- 상점(shop.js) · 오프라인 검수용 공개 ----------
  window.__renderScore = renderScore;
  window.__scoreMeta = { VBW, X0, X1, SP };
  window.GayageumScore = { renderScore: renderScore, renderScorePreview: renderScorePreview, PREVIEW_BARS: 12, MR_INFO: MR_INFO };
})();
