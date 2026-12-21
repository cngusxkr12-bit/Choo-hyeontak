// 12현 가야금 악보 · MR 스토어 — Bravura SMuFL 기반 SVG 오선보 렌더러 & 화면 동작
// (오프라인 번들: bravura.js 의 글리프 외곽선을 그대로 벡터로 그립니다.)
(function () {
  const G = window.GAYAGEUM_GLYPHS || {};
  const SONGS = (window.GAYAGEUM_SONGS || []).slice();
  const DONE_PREFIX = "gayageum_site_done_v1:";
  // ---------- 피아노 MR 반주 (통합본 30곡: 가요·OST·밴드 20곡 + 찬송가·CCM 10곡) ----------
  const MR_INFO = {
    "dambae-agassi": { file: "mr/01-담배가게아가씨-MR.mp3", bpm: 108, bars: 29, dur: 68.7 },
    "heundeullineun-kkot": { file: "mr/02-흔들리는꽃들속에서-MR.mp3", bpm: 100, bars: 24, dur: 62.0 },
    "eight": { file: "mr/03-에잇-MR.mp3", bpm: 117, bars: 37, dur: 79.9 },
    "wing-wing": { file: "mr/04-위잉위잉-MR.mp3", bpm: 120, bars: 32, dur: 68.0 },
    "yeohaeng": { file: "mr/05-여행-MR.mp3", bpm: 128, bars: 32, dur: 63.9 },
    "bomnal": { file: "mr/06-봄날-MR.mp3", bpm: 107, bars: 36, dur: 85.0 },
    "oktapbang": { file: "mr/07-옥탑방-MR.mp3", bpm: 97, bars: 28, dur: 73.8 },
    "deureotda-nwatda": { file: "mr/08-들었다놨다-MR.mp3", bpm: 93, bars: 24, dur: 66.5 },
    "noraebang-eseo": { file: "mr/09-노래방에서-MR.mp3", bpm: 104, bars: 31, dur: 75.8 },
    "bami-gipeotne": { file: "mr/10-밤이깊었네-MR.mp3", bpm: 115, bars: 41, dur: 89.7 },
    "blueming": { file: "mr/01-Blueming-MR.mp3", bpm: 106, bars: 33, dur: 79.0 },
    "ort-cloud": { file: "mr/02-오르트구름-MR.mp3", bpm: 128, bars: 32, dur: 63.9 },
    "event-horizon": { file: "mr/03-사건의지평선-MR.mp3", bpm: 98, bars: 39, dur: 100.0 },
    "han-page": { file: "mr/04-한페이지가될수있게-MR.mp3", bpm: 176, bars: 44, dur: 63.4 },
    "beotkkot-ending": { file: "mr/05-벚꽃엔딩-MR.mp3", bpm: 114, bars: 32, dur: 71.5 },
    "bam-pyeonji": { file: "mr/06-밤편지-MR.mp3", bpm: 76, bars: 41, dur: 134.6 },
    "25-21": { file: "mr/07-스물다섯스물하나-MR.mp3", bpm: 78, bars: 32, dur: 103.5 },
    "ijeoya-haneun-maeum": { file: "mr/08-잊어야한다는마음으로-MR.mp3", bpm: 70, bars: 32, dur: 115.1 },
    "sijak": { file: "mr/09-시작-MR.mp3", bpm: 108, bars: 49, dur: 113.1 },
    "gobaek": { file: "mr/10-고백-MR.mp3", bpm: 80, bars: 24, dur: 77.0 },
    "amazing-grace": { file: "mr/31-나같은죄인살리신-MR.mp3", bpm: 84, bars: 34, dur: 77.0 },
    "jesus-loves-me": { file: "mr/32-예수사랑하심은-MR.mp3", bpm: 96, bars: 32, dur: 84.5 },
    "nearer-my-god": { file: "mr/33-내주를가까이하게함은-MR.mp3", bpm: 76, bars: 32, dur: 106.2 },
    "how-great-thou-art": { file: "mr/34-주하나님지으신모든세계-MR.mp3", bpm: 76, bars: 34, dur: 112.5 },
    "silent-night": { file: "mr/35-고요한밤거룩한밤-MR.mp3", bpm: 72, bars: 23, dur: 62.0 },
    "born-to-be-loved": { file: "mr/36-당신은사랑받기위해태어난사람-MR.mp3", bpm: 72, bars: 24, dur: 85.3 },
    "jacobs-blessing": { file: "mr/37-야곱의축복-MR.mp3", bpm: 72, bars: 28, dur: 98.7 },
    "mission": { file: "mr/38-사명-MR.mp3", bpm: 86, bars: 25, dur: 74.6 },
    "grace": { file: "mr/39-은혜-MR.mp3", bpm: 68, bars: 21, dur: 79.7 },
    "hands-in-hands": { file: "mr/40-주의손에나의손을포개고-MR.mp3", bpm: 80, bars: 28, dur: 89.0 }
  };

  // ---------- layout constants (SVG user units) ----------
  const VBW = 344;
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
  const NUM_FS = 8.0, LYRIC_FS = 8.8, TEMPO_FS = 8.2, BARNO_FS = 7.0;
  const PRESS_FS = 4.8;              // '8누름' 처럼 현 번호에 붙는 '누름' 글자 크기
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
  function clefLayout(withTs) {
    const sp = SP;
    const clefW = 2.684 * sp;
    const clefX = X0 + 2.0;
    let tsCenter = null, barLeft;
    if (withTs) {
      tsCenter = clefX + clefW + 0.45 * sp + 0.86 * sp;
      barLeft = tsCenter + 0.86 * sp + 0.9 * sp;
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
    const lay = clefLayout(withTs);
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

  function candidateGroups(n) {
    const chunk = k => {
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
      return out;
    };
    const cands = [];
    for (const k of [4, 3, 2]) {
      const g = chunk(k);
      if (g.every(x => x.length <= k) && !cands.some(c => JSON.stringify(c) === JSON.stringify(g))) cands.push(g);
    }
    return cands;
  }

  function systemGroups(song) {
    const n = song.measures.length;
    const cands = candidateGroups(n);
    for (const groups of cands) {
      let ok = true;
      for (let gi = 0; gi < groups.length; gi++) {
        if (minGapRatio(song, groups[gi], gi === 0) < 1.0) { ok = false; break; }
      }
      if (ok) return groups;
    }
    return cands[cands.length - 1];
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
    const lay = clefLayout(withTs);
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
    const numBase = topInk + 0.55 * sp + 1.2;
    const lyricBase = bottomInk - 0.55 * sp - 0.84 * LYRIC_FS;

    let topExt = numBase + 0.80 * NUM_FS;
    if (notes.some(n => isPressString(n.e.string))) topExt = Math.max(topExt, numBase + PRESS_TOP);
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
    const bottomExt = lyricBase - 0.14 * LYRIC_FS;

    return {
      song, barIndices, bounds, barLeft, clefX, tsCenter,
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
    // lyrics & sustain lines
    const byMeasure = new Map();
    for (const n of plan.notes) {
      if (!byMeasure.has(n.measure)) byMeasure.set(n.measure, []);
      byMeasure.get(n.measure).push(n);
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
        let fs = LYRIC_FS;
        if (ly.length > 4) fs = 6.6;
        else if (ly.length > 2) fs = 7.8;
        const avail = Math.max(10, 2 * Math.min(n.cx - left, right - n.cx) - 4);
        while (textW(ly, fs) > avail && fs > 5.2) fs -= 0.4;
        out.push(`<text x="${f(n.cx)}" y="${f(Y(plan.lyricBase))}" text-anchor="middle" font-family="${FONT}" font-size="${f(fs)}" font-weight="500" fill="${INK}">${esc(ly)}</text>`);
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

  function renderSingleScore(song, evKey) {
    // 한 단만 보기 (1파트 또는 2파트) — 줄 배치와 여백은 기존 단일 오선보와 같다
    let view;
    if (evKey === "measures2") view = Object.assign({}, song, { measures: song.measures2, measures2: null });
    else view = Object.assign({}, song, { measures2: null });
    const groups = systemGroups(view);
    const plans = [];
    let mNo = 1;
    groups.forEach((g, gi) => {
      const p = planSystem(view, g, gi === 0, gi === groups.length - 1, gi === 0, mNo);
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

  function renderDuetScore(song) {
    const groups = systemGroups(song);
    const p1s = [], p2s = [];
    let mNo = 1;
    groups.forEach((g, gi) => {
      const withTs = gi === 0;
      const lay = clefLayout(withTs);
      const bounds = measureBounds(song, g, lay.barLeft);
      const isLast = gi === groups.length - 1;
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

  function renderScore(song, mode) {
    if (song && song.measures2) {
      if (mode === "part1") return renderSingleScore(song, "measures");
      if (mode === "part2") return renderSingleScore(song, "measures2");
      return renderDuetScore(song);
    }
    return renderSingleScore(song, "measures");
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

  // ---------- 저장 ----------
  function isDone(id) { try { return localStorage.getItem(DONE_PREFIX + id) === '1'; } catch (e) { return false; } }
  function setDone(id, v) {
    try {
      if (v) localStorage.setItem(DONE_PREFIX + id, '1');
      else localStorage.removeItem(DONE_PREFIX + id);
    } catch (e) {}
  }

  // ---------- 사이트 설정 (정식 판매 전환 시 여기에 외부 결제 링크를 넣으면 구매 버튼이 활성화됩니다) ----------
  // 예) "bundle-unified": "https://smartstore.naver.com/...",  purchase.song["blueming"]: "https://..."
  const SITE = {
    pdf: { file: "pdf/12현-가야금-악보집-통합본.pdf", name: "12현-가야금-악보집-통합본.pdf", label: "12현 가야금 악보집 통합본 (40곡)", pages: 116 },
    mrZip: { file: "mr/피아노-MR-30곡.zip", name: "피아노-MR-30곡.zip" },
    purchase: {
      "bundle-unified": "",
      "mr-20": "",
      song: {}
    }
  };

  function buyUrl(key) {
    if (String(key).indexOf("song:") === 0) return (SITE.purchase.song && SITE.purchase.song[key.slice(5)]) || "";
    return SITE.purchase[key] || "";
  }

  function applyBuyButtons(scope) {
    const root = scope || document;
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll("[data-buy-key]").forEach(el => {
      const url = buyUrl(el.dataset.buyKey);
      if (url) {
        el.setAttribute("href", url);
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener");
        el.classList.add("live");
        el.removeAttribute("role");
        el.removeAttribute("tabindex");
        el.textContent = el.dataset.buyLive || "구매하기 →";
      } else {
        el.removeAttribute("href");
        el.removeAttribute("target");
        el.removeAttribute("rel");
        el.classList.remove("live");
        el.setAttribute("role", "button");
        el.setAttribute("tabindex", "0");
        el.textContent = el.dataset.buyIdle || "구매 링크 연결 예정";
      }
    });
  }

  function checkSvg(checked) {
    return `<svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true"><path d="M4.5 10.4l3.4 3.4 7.6-8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }

  // ---------- 화면 ----------
  function init() {
    const byId = id => document.getElementById(id);
    const listEl = byId("songList");
    const detailBody = byId("detailBody");
    const detailPane = byId("detailPane");
    const tabsEl = byId("genreTabs");
    const summaryEl = byId("listSummary");
    const doneCountEl = byId("doneCount");
    const searchEl = byId("searchInput");
    const toastEl = byId("toast");
    const GENRES = ["가요·발라드", "드라마·OST", "밴드·인디", "찬송가·CCM"];
    const state = { genre: "all", query: "", level: "all", kind: "all", currentId: null };
    let toastTimer = null;

    function toast(msg) {
      if (!toastEl) return;
      toastEl.textContent = msg;
      toastEl.classList.add("show");
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2800);
    }

    function songNo(s) { return String(SONGS.indexOf(s) + 1).padStart(2, "0"); }
    function songsIn() { return state.genre === "all" ? SONGS.slice() : SONGS.filter(s => s.genre === state.genre); }
    function isMobile() {
      try {
        if (window.matchMedia) return window.matchMedia("(max-width: 979px)").matches;
      } catch (e) {}
      return (window.innerWidth || 1200) < 980;
    }

    function visibleSongs() {
      return songsIn().filter(s => {
        const diff = String(s.difficulty || "");
        if (state.level !== "all" && diff.indexOf(state.level) < 0) return false;
        if (state.kind === "duet" && !s.measures2) return false;
        if (state.kind === "single" && s.measures2) return false;
        if (state.query) {
          const q = state.query.toLowerCase();
          const hay = [s.title, s.artist, s.sub, s.genre || ""].join(" ").toLowerCase();
          if (hay.indexOf(q) < 0) return false;
        }
        return true;
      });
    }

    // ----- 장르 탭 -----
    function renderTabs() {
      if (!tabsEl) return;
      tabsEl.innerHTML = "";
      const items = [{ key: "all", label: `전체 ${SONGS.length}곡` }].concat(GENRES.map(g => {
        const n = SONGS.filter(s => s.genre === g).length;
        return { key: g, label: n ? `${g} ${n}곡` : `${g} · 예정` };
      }));
      items.forEach(it => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "date-tab" + (it.key === state.genre ? " on" : "");
        b.setAttribute("role", "tab");
        b.setAttribute("aria-selected", it.key === state.genre ? "true" : "false");
        b.textContent = it.label;
        b.addEventListener("click", () => setGenre(it.key));
        tabsEl.appendChild(b);
      });
    }

    function setGenre(g, rerender) {
      if (!g || state.genre === g) return;
      state.genre = g;
      renderTabs();
      if (rerender !== false) renderList();
    }

    function updateSummary() {
      if (!summaryEl) return;
      const all = songsIn();
      const shown = visibleSongs().length;
      const doneN = all.filter(s => isDone(s.id)).length;
      summaryEl.textContent = `표시 ${shown}곡 · 연주 완료 ${doneN}/${all.length}곡`;
    }

    // ----- 목록 -----
    function renderList() {
      if (!listEl) return;
      const list = visibleSongs();
      listEl.innerHTML = "";
      if (!list.length) {
        const empty = document.createElement("div");
        empty.className = "list-empty";
        if (state.genre === "찬송가·CCM") {
          empty.innerHTML = "<b>아직 이 장르의 곡은 없어요 🎶</b>다른 장르를 골라 보세요.";
        } else {
          empty.innerHTML = "조건에 맞는 곡이 없어요.<br>검색어나 필터를 바꿔 보세요.";
        }
        listEl.appendChild(empty);
        updateSummary();
        return;
      }
      list.forEach((s, i) => {
        const done = isDone(s.id);
        const isDuet = !!s.measures2;
        // 접근성: 행 전체를 버튼으로 만들면 안에 든 체크 버튼과 겹치므로,
        // '악보 열기' 버튼과 '연주 완료' 버튼을 나란히 둔다.
        const row = document.createElement("div");
        row.className = "song-row" + (done ? " done" : "") + (s.id === state.currentId ? " active" : "");
        row.dataset.id = s.id;
        row.innerHTML = `
          <button type="button" class="song-open" aria-label="${esc(s.title)} 악보 열기" ${s.id === state.currentId ? 'aria-current="true"' : ''}>
            <span class="song-no">${songNo(s)}</span>
            <span class="song-main">
              <span class="song-top">
                <span class="song-title">${esc(s.title)}</span>
                ${isDuet ? '<span class="tag tag-duet">2중주</span>' : ''}
                ${done ? '<span class="tag tag-done">완료</span>' : ''}
              </span>
              <span class="song-sub">${esc(s.artist)}</span>
              <span class="song-meta">${state.genre === "all" ? esc(s.genre || "") + " · " : ""}${esc(s.meter)} · ${esc(s.tempo)} · ${esc(s.difficulty)}</span>
            </span>
          </button>
          <button class="check${done ? " on" : ""}" type="button" aria-label="${esc(s.title)} 연주 완료" aria-pressed="${done ? "true" : "false"}">${checkSvg(done)}</button>`;
        row.querySelector(".song-open").addEventListener("click", () => openSong(s.id, true));
        const btn = row.querySelector(".check");
        if (btn) btn.addEventListener("click", () => {
          setDone(s.id, !isDone(s.id));
          renderList();
          const again = listEl.querySelector(`.song-row[data-id="${CSS.escape(s.id)}"] .check`);
          if (again) again.focus();
          if (state.currentId === s.id) syncDoneButton();
        });
        listEl.appendChild(row);
      });
      updateSummary();
    }

    function syncDoneButton() {
      const b = byId("doneBtn");
      if (!b || !state.currentId) return;
      const d = isDone(state.currentId);
      b.classList.toggle("on", d);
      b.textContent = d ? "연주 완료 ✓" : "연주 완료 표시";
      b.setAttribute("aria-pressed", d ? "true" : "false");
    }

    function updateDoneCount() {
      if (!doneCountEl) return;
      const list = songsIn();
      const n = list.filter(x => isDone(x.id)).length;
      doneCountEl.textContent = list.length ? `연주 완료 ${n} / ${list.length}곡` : "";
    }

    // ----- 빈 상세 화면 (데스크톱) -----
    function renderEmpty() {
      if (!detailBody) return;
      detailBody.innerHTML = `
        <div class="empty-detail">
          <svg class="empty-icon" viewBox="0 0 40 40" aria-hidden="true">
            <path class="lg-body" d="M6.5 11h27l-4.2 19H10.7z"/>
            <path class="lg-str" d="M12 11.5v18M16 11.5v18M20 11.5v18M24 11.5v18M28 11.5v18" fill="none"/>
            <circle class="lg-seal" cx="32" cy="30" r="4.4"/>
          </svg>
          <h3>곡을 선택해 주세요</h3>
          <p>왼쪽 목록에서 곡을 고르면 오선보 악보와 피아노 MR 반주, 통합본 PDF 내려받기가 여기에 나타나요.</p>
          <button class="btn primary" type="button" id="pickFirst">첫 곡 보기</button>
        </div>`;
      const b = byId("pickFirst");
      if (b) b.addEventListener("click", () => {
        const first = visibleSongs()[0] || SONGS[0];
        if (first) openSong(first.id, true);
      });
      applyBuyButtons(detailBody);
    }

    // ----- MR 카드 -----
    function mrCardHtml(s, mr) {
      if (!mr) {
        return `
        <div class="mr-card mr-empty">
          <div class="mr-head">
            <div class="mr-title-wrap"><span class="mr-dot"></span><span class="mr-title">피아노 MR 반주</span></div>
            <span class="mr-meta">아직 없음</span>
          </div>
          <div class="mr-note" style="margin-top:8px">이 곡은 아직 피아노 MR 반주가 없어요. 2중주 26곡과 찬송가·CCM 10곡에는 피아노 MR 반주가 함께 준비되어 있어요.</div>
        </div>`;
      }
      const mm = Math.floor(mr.dur / 60), ss = String(Math.round(mr.dur % 60)).padStart(2, "0");
      const href = encodeURI(mr.file);
      const fname = mr.file.split("/").pop();
      const zipHref = encodeURI(SITE.mrZip.file);
      return `
        <div class="mr-card">
          <div class="mr-head">
            <div class="mr-title-wrap"><span class="mr-dot"></span><span class="mr-title">피아노 MR 반주</span></div>
            <span class="mr-meta">♩=${mr.bpm} · ${mr.bars}마디 · ${mm}:${ss} · 48kHz MP3</span>
          </div>
          <audio class="mr-audio" controls preload="metadata" src="${href}"></audio>
          <div class="mr-foot">
            <div class="mr-note">첫 1마디는 우드블록 예비박이에요. 카운트에 맞춰 악보 1마디로 들어가세요.</div>
            <div class="mr-links">
              <a class="text-link" href="${href}" download="${esc(fname)}">이 곡 MP3 내려받기</a>
              <a class="text-link" href="${zipHref}" download="${esc(SITE.mrZip.name)}">MR 30곡 ZIP 전체</a>
            </div>
          </div>
        </div>`;
    }

    // ----- 곡 상세 -----
    function openSong(id, push, opts) {
      const s = SONGS.find(x => x.id === id);
      if (!s) return;
      opts = opts || {};
      if (state.genre !== "all" && state.genre !== s.genre) { state.genre = "all"; renderTabs(); }
      state.currentId = id;
      const isDuet = !!s.measures2;
      const pdf = SITE.pdf;
      const mr = MR_INFO[s.id];
      const done = isDone(id);
      const list = visibleSongs();
      const inList = list.indexOf(s) >= 0;
      const nav = inList ? list : songsIn();
      const ni = nav.indexOf(s);
      const pdfHref = pdf ? encodeURI(pdf.file) : "";
      const noTxt = `${songNo(s)} / ${SONGS.length}${s.genre ? " · " + s.genre : ""}`;
      const partsHtml = isDuet ? `
        <div class="part-tabs" role="tablist" aria-label="악보 보기 선택">
          <button type="button" class="part-tab on" data-mode="duet" role="tab" aria-selected="true">2중주 전체</button>
          <button type="button" class="part-tab" data-mode="part1" role="tab" aria-selected="false">가야금 1</button>
          <button type="button" class="part-tab" data-mode="part2" role="tab" aria-selected="false">가야금 2</button>
        </div>` : "";
      const legendHtml = isDuet
        ? '<span><b>위 단</b> 가야금 1 · 주선율+가사</span><span><b>아래 단</b> 가야금 2 · 베이스+분산화음</span><span><b>숫자</b> 현 번호 1~12</span>'
        : '<span><b>위 숫자</b> 현 번호 1~12</span><span><b>아래 가사</b> 노랫말</span>';

      detailBody.innerHTML = `
        <article class="detail" aria-live="polite">
          <header class="d-head">
            <div class="d-no">${esc(noTxt)}</div>
            <h2 class="d-title">${esc(s.title)}</h2>
            <div class="d-artist">${esc(s.artist)}</div>
            ${s.sub ? `<div class="d-sub">${esc(s.sub)}</div>` : ""}
            <div class="meta-row">
              <span class="pill">${esc(s.meter)}</span>
              <span class="pill">${esc(s.tempo)}</span>
              <span class="pill">${esc(s.difficulty)}</span>
              ${isDuet ? `<span class="pill pill-accent">2중주 · ${s.bars}마디</span>` : (s.bars ? `<span class="pill">${s.bars}마디</span>` : "")}
            </div>
          </header>

          <div class="d-actions">
            ${pdf ? `<a class="btn primary" href="${pdfHref}" download="${esc(pdf.name)}">통합본 PDF 내려받기</a>
            <a class="btn" href="${pdfHref}" target="_blank" rel="noopener noreferrer">PDF 새 창에서 보기</a>` : ""}
            <button class="btn" type="button" id="zoomBtn">크게 보기</button>
            <button class="btn done-btn${done ? " on" : ""}" type="button" id="doneBtn" aria-pressed="${done ? "true" : "false"}">${done ? "연주 완료 ✓" : "연주 완료 표시"}</button>
          </div>

          ${mrCardHtml(s, mr)}

          ${partsHtml}
          <div class="legend-row" id="scoreLegend">${legendHtml}</div>
          <div class="score-card">
            <div class="score-scroll" id="scoreScroll">${renderScore(s, isDuet ? "duet" : "single")}</div>
          </div>
          ${pdf ? `<div class="pdf-hint">이 곡은 <b>${esc(pdf.label)}</b>(40곡 · ${pdf.pages}쪽)에 수록되어 있어요. <a class="text-link" href="${pdfHref}" download="${esc(pdf.name)}">통합본 PDF 내려받기</a></div>` : ""}

          <div class="tip-card">
            <div class="tip-label">연주 팁</div>
            <div class="tip-text">${esc(s.tip)}</div>
            <div class="source">${esc(s.source)}</div>
          </div>

          <div class="buy-card">
            <div class="buy-copy">
              <div class="buy-title">단품 구매 · ${esc(s.title)}</div>
              <div class="buy-desc">정식 판매가 시작되면 이 곡의 악보 PDF와 MR을 단품으로 내려받을 수 있어요. 지금은 무료 체험 기간이에요.</div>
            </div>
            <a class="btn buy" data-buy-key="song:${esc(s.id)}" data-buy-idle="단품 구매 링크 연결 예정" data-buy-live="단품 구매하기 →" role="button" tabindex="0">단품 구매 링크 연결 예정</a>
          </div>

          <div class="nav-row">
            <button class="btn" type="button" id="prevBtn" ${ni <= 0 ? "disabled" : ""}>← 이전 곡</button>
            <button class="btn" type="button" id="nextBtn" ${ni >= nav.length - 1 ? "disabled" : ""}>다음 곡 →</button>
          </div>
        </article>`;

      document.body.classList.add("detail-open");
      if (push) { try { history.pushState({ song: id }, "", "#song/" + encodeURIComponent(id)); } catch (e) {} }

      // 이벤트 연결
      const doneBtn = byId("doneBtn");
      if (doneBtn) doneBtn.addEventListener("click", () => {
        setDone(id, !isDone(id));
        syncDoneButton();
        updateDoneCount();
        renderList();
      });
      const zoomBtn = byId("zoomBtn");
      if (zoomBtn) zoomBtn.addEventListener("click", () => {
        const sc = byId("scoreScroll");
        if (!sc) return;
        sc.classList.toggle("zoom");
        zoomBtn.textContent = sc.classList.contains("zoom") ? "화면에 맞추기" : "크게 보기";
      });
      if (isDuet) {
        const partTabs = detailBody.querySelectorAll(".part-tab");
        const legendEl = byId("scoreLegend");
        const legends = {
          duet: '<span><b>위 단</b> 가야금 1 · 주선율+가사</span><span><b>아래 단</b> 가야금 2 · 베이스+분산화음</span><span><b>숫자</b> 현 번호 1~12</span>',
          part1: '<span><b>가야금 1파트</b> 주선율 + 가사</span><span><b>위 숫자</b> 현 번호 1~12</span>',
          part2: '<span><b>가야금 2파트</b> 저음 베이스 + 분산화음</span><span><b>위 숫자</b> 현 번호 1~12</span>'
        };
        const setMode = (mode) => {
          partTabs.forEach(t => {
            const on = t.dataset.mode === mode;
            t.classList.toggle("on", on);
            t.setAttribute("aria-selected", on ? "true" : "false");
          });
          const sc = byId("scoreScroll");
          if (!sc) return;
          sc.classList.remove("zoom");
          sc.innerHTML = renderScore(s, mode);
          if (legendEl && legends[mode]) legendEl.innerHTML = legends[mode];
          const zb = byId("zoomBtn");
          if (zb) zb.textContent = "크게 보기";
        };
        partTabs.forEach(t => t.addEventListener("click", () => setMode(t.dataset.mode)));
      }
      const prev = byId("prevBtn"), next = byId("nextBtn");
      if (prev && !prev.disabled) prev.addEventListener("click", () => openSong(nav[ni - 1].id, true));
      if (next && !next.disabled) next.addEventListener("click", () => openSong(nav[ni + 1].id, true));

      applyBuyButtons(detailBody);
      updateDoneCount();
      renderList();

      if (isMobile()) scrollToPane(detailPane);
      else if (opts.scroll) scrollToPane(detailPane);
    }

    function scrollToPane(el) {
      const target = el || byId("detailPane") || byId("library");
      const head = byId("siteHead");
      const hh = head && head.getBoundingClientRect ? head.getBoundingClientRect().height || 60 : 60;
      const top = target && target.getBoundingClientRect ? target.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0) - hh - 8 : 0;
      try { window.scrollTo({ top: Math.max(0, top), behavior: "instant" }); }
      catch (e) { window.scrollTo(0, Math.max(0, top)); }
    }

    function closeDetail(push) {
      const lastId = state.currentId;
      state.currentId = null;
      document.body.classList.remove("detail-open");
      renderEmpty();
      renderList();
      if (push) { try { history.pushState({}, "", "#library"); } catch (e) {} }
      // 접근성: 방금 보던 곡으로 키보드 포커스를 돌려준다.
      const back = lastId && listEl.querySelector(`.song-row[data-id="${CSS.escape(lastId)}"] .song-open`);
      if (back) {
        try { back.focus({ preventScroll: true }); } catch (e) { back.focus(); }
        if (isMobile() && back.scrollIntoView) back.scrollIntoView({ block: "center" });
        else scrollToPane(byId("library"));
      } else {
        scrollToPane(byId("library"));
      }
    }

    // ----- 해시 라우팅 -----
    function readHash() {
      const h = location.hash || "";
      if (h.indexOf("#song/") === 0) {
        try { return { song: decodeURIComponent(h.slice(6)) }; } catch (e) { return {}; }
      }
      return { section: h.slice(1) || "" };
    }

    window.addEventListener("popstate", () => {
      const r = readHash();
      if (r.song && SONGS.some(s => s.id === r.song)) { openSong(r.song, false, { scroll: isMobile() }); return; }
      if (state.currentId) { state.currentId = null; document.body.classList.remove("detail-open"); renderEmpty(); renderList(); }
      if (r.section) {
        const t = byId(r.section);
        if (t && t.scrollIntoView) t.scrollIntoView();
      }
    });

    // ----- 정적 링크 · 필터 · 검색 -----
    document.querySelectorAll("[data-scroll]").forEach(el => {
      el.addEventListener("click", ev => {
        ev.preventDefault();
        const target = el.dataset.scroll;
        if (el.dataset.gotoGenre) setGenre(el.dataset.gotoGenre);
        if (target === "top") {
          window.scrollTo({ top: 0, behavior: "smooth" });
          try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
          return;
        }
        if (document.body.classList.contains("detail-open")) {
          state.currentId = null;
          document.body.classList.remove("detail-open");
          renderEmpty();
          renderList();
        }
        const t = byId(target);
        if (t && t.scrollIntoView) t.scrollIntoView({ behavior: "smooth", block: "start" });
        try { history.replaceState(null, "", "#" + target); } catch (e) {}
      });
    });

    document.querySelectorAll("[data-level]").forEach(ch => {
      ch.addEventListener("click", () => {
        state.level = ch.dataset.level;
        document.querySelectorAll("[data-level]").forEach(x => { x.classList.toggle("on", x === ch); x.setAttribute("aria-pressed", x === ch ? "true" : "false"); });
        renderList();
      });
    });
    document.querySelectorAll("[data-kind]").forEach(ch => {
      ch.addEventListener("click", () => {
        state.kind = ch.dataset.kind;
        document.querySelectorAll("[data-kind]").forEach(x => { x.classList.toggle("on", x === ch); x.setAttribute("aria-pressed", x === ch ? "true" : "false"); });
        renderList();
      });
    });
    if (searchEl) searchEl.addEventListener("input", () => {
      state.query = String(searchEl.value || "").trim();
      renderList();
    });

    const backBtn = byId("backBtn");
    if (backBtn) backBtn.addEventListener("click", () => closeDetail(true));

    // 구매 버튼 자리: 결제 링크가 아직 없으면 안내 토스트
    document.addEventListener("click", ev => {
      const b = ev.target && ev.target.closest ? ev.target.closest("[data-buy-key]") : null;
      if (!b) return;
      if (!b.getAttribute("href")) {
        ev.preventDefault();
        toast("결제 링크는 아직 연결 전이에요. 지금은 무료 체험 파일을 내려받아 보세요.");
      }
    });
    document.addEventListener("keydown", ev => {
      if (ev.key !== "Enter" && ev.key !== " ") return;
      const b = ev.target && ev.target.closest ? ev.target.closest("[data-buy-key]") : null;
      if (!b) return;
      if (!b.getAttribute("href")) {
        ev.preventDefault();
        toast("결제 링크는 아직 연결 전이에요. 지금은 무료 체험 파일을 내려받아 보세요.");
      }
    });

    // ----- 시작 -----
    applyBuyButtons(document);
    renderTabs();
    renderList();
    renderEmpty();

    const r0 = readHash();
    if (r0.song && SONGS.some(s => s.id === r0.song)) {
      openSong(r0.song, false, { scroll: true });
    } else if (r0.section && r0.section !== "top") {
      const t = byId(r0.section);
      if (t && t.scrollIntoView) setTimeout(() => t.scrollIntoView(), 0);
    }

    window.__site = { openSong, closeDetail, visibleSongs, setGenre, getState: () => state, SITE };
  }

  // 오프라인 검수용 (페이지 동작에는 영향 없음)
  window.__renderScore = renderScore;
  window.__scoreMeta = { VBW, X0, X1, SP };

  if (typeof document !== "undefined" && document.readyState) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
  }
})();
