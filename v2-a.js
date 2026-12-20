// 시안 A — 프리미엄 국악 스튜디오 보완 레이어
// 원본 score.js / songs.js / bravura.js는 수정하지 않고, 스티키 미니 오디오 컨트롤만 덧붙입니다.
(function () {
  "use strict";

  function fmt(t) {
    if (!isFinite(t) || t < 0) t = 0;
    const m = Math.floor(t / 60);
    const s = Math.floor(t % 60);
    return m + ":" + String(s).padStart(2, "0");
  }

  function boot() {
    const detailBody = document.getElementById("detailBody");
    const mini = document.getElementById("miniAudio");
    if (!detailBody || !mini) return;

    const playBtn = document.getElementById("maPlay");
    const titleEl = document.getElementById("maTitle");
    const timeEl = document.getElementById("maTime");
    const seekEl = document.getElementById("maSeek");
    const rateBtns = Array.from(mini.querySelectorAll("[data-rate]"));
    const icoPlay = playBtn.querySelector(".ico-play");
    const icoPause = playBtn.querySelector(".ico-pause");

    let audio = null;
    let boundTitle = "";
    let seeking = false;

    function currentTitle() {
      const t = detailBody.querySelector(".d-title");
      return t && t.textContent ? t.textContent.trim() : "피아노 MR";
    }

    function setPlayState(playing) {
      mini.classList.toggle("is-playing", !!playing);
      playBtn.setAttribute("aria-label", playing ? "일시정지" : "재생");
      playBtn.setAttribute("aria-pressed", playing ? "true" : "false");
      if (icoPlay) icoPlay.style.display = playing ? "none" : "block";
      if (icoPause) icoPause.style.display = playing ? "block" : "none";
    }

    function setRateUi(rate) {
      const r = Number(rate) || 1;
      rateBtns.forEach(function (b) {
        const on = Math.abs(parseFloat(b.dataset.rate) - r) < 0.01;
        b.classList.toggle("on", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
    }

    function paintSeek() {
      if (!seekEl) return;
      const max = parseFloat(seekEl.max) || 0;
      const val = parseFloat(seekEl.value) || 0;
      const p = max > 0 ? Math.max(0, Math.min(100, (val / max) * 100)) : 0;
      seekEl.style.setProperty("--p", p.toFixed(2) + "%");
    }

    function syncTime(force) {
      if (!audio) return;
      const d = isFinite(audio.duration) ? audio.duration : 0;
      if (!seeking || force) {
        timeEl.textContent = fmt(audio.currentTime) + " / " + fmt(d);
        if (seekEl && !seeking) {
          seekEl.max = d > 0 ? String(d) : "100";
          seekEl.value = d > 0 ? String(Math.min(audio.currentTime, d)) : "0";
          paintSeek();
        }
      }
    }

    function bind(newAudio) {
      if (audio === newAudio) {
        // 같은 곡(예: 파트 전환·연주 완료 토글) — 그대로 둔다
        return;
      }
      if (audio) {
        try { audio.pause(); } catch (e) {}
      }
      audio = newAudio || null;
      boundTitle = currentTitle();

      if (!audio) {
        mini.hidden = true;
        setPlayState(false);
        if (seekEl) {
          seekEl.max = "100";
          seekEl.value = "0";
        }
        paintSeek();
        timeEl.textContent = "0:00 / 0:00";
        return;
      }

      mini.hidden = false;
      titleEl.innerHTML = "";
      titleEl.appendChild(document.createTextNode(boundTitle));
      const small = document.createElement("small");
      small.textContent = "피아노 MR 반주";
      titleEl.appendChild(small);

      setPlayState(!audio.paused);
      setRateUi(audio.playbackRate || 1);
      syncTime(true);

      audio.addEventListener("play", function () { setPlayState(true); });
      audio.addEventListener("pause", function () { setPlayState(false); });
      audio.addEventListener("ended", function () { setPlayState(false); syncTime(true); });
      audio.addEventListener("timeupdate", function () { if (!seeking) syncTime(); });
      audio.addEventListener("loadedmetadata", function () { syncTime(true); });
      audio.addEventListener("durationchange", function () { syncTime(true); });
      audio.addEventListener("ratechange", function () { setRateUi(audio.playbackRate); });
    }

    // ---- 미니 컨트롤 동작 ----
    playBtn.addEventListener("click", function () {
      if (!audio) return;
      if (audio.paused) {
        const p = audio.play();
        if (p && typeof p.catch === "function") p.catch(function () {});
      } else {
        audio.pause();
      }
    });

    rateBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        const rate = parseFloat(b.dataset.rate) || 1;
        if (audio) {
          try {
            audio.playbackRate = rate;
            audio.defaultPlaybackRate = rate;
          } catch (e) {}
        }
        setRateUi(rate);
      });
    });

    if (seekEl) {
      seekEl.addEventListener("input", function () {
        if (!audio) return;
        seeking = true;
        const d = isFinite(audio.duration) && audio.duration > 0 ? audio.duration : parseFloat(seekEl.max) || 0;
        const cur = parseFloat(seekEl.value) || 0;
        timeEl.textContent = fmt(cur) + " / " + fmt(d);
        paintSeek();
      });
      const commit = function () {
        if (!audio) { seeking = false; return; }
        const d = isFinite(audio.duration) && audio.duration > 0 ? audio.duration : parseFloat(seekEl.max) || 0;
        const cur = parseFloat(seekEl.value) || 0;
        if (d > 0) {
          try { audio.currentTime = Math.max(0, Math.min(cur, d)); } catch (e) {}
        }
        seeking = false;
        syncTime(true);
      };
      seekEl.addEventListener("change", commit);
      seekEl.addEventListener("pointerup", commit);
    }

    // ---- detailBody 변화 감시: openSong/renderEmpty 때마다 다시 연결 ----
    const obs = new MutationObserver(function () {
      const found = detailBody.querySelector(".mr-audio");
      bind(found);
    });
    obs.observe(detailBody, { childList: true, subtree: true });

    // 초기 상태
    bind(detailBody.querySelector(".mr-audio"));
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
