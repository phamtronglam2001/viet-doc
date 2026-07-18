/** MediaPipe Hands — index = click; 1 palm = marquee; 2 palms = drag. */
(function (global) {
  let camera = null;
  let hands = null;
  let running = false;

  const DWELL_MS = 280;
  const SMOOTH = 0.45;
  const MARGIN = 0.2;
  const CIRC = 113;

  /** Per-hand tracking state (0 and 1). */
  const handState = [
    makeHandState(),
    makeHandState()
  ];

  let onePalmMarquee = false;
  let onePalmOrigin = null;
  let twoPalmActive = false;

  function makeHandState() {
    return {
      sx: 0.5,
      sy: 0.5,
      dwellTarget: null,
      dwellStart: 0,
      coolUntil: 0,
      lastPinch: false,
      pinchCool: 0,
      palmDragging: false,
      _lastPalmPos: null
    };
  }

  function cursorEl(i) {
    let el = document.getElementById(i === 0 ? "hand-cursor" : "hand-cursor-2");
    if (!el && i === 1) {
      const base = document.getElementById("hand-cursor");
      if (!base) return null;
      el = base.cloneNode(true);
      el.id = "hand-cursor-2";
      const ring = el.querySelector("#dwell-ring");
      if (ring) ring.id = "dwell-ring-2";
      document.body.appendChild(el);
    }
    return el;
  }

  function ringEl(i) {
    return document.getElementById(i === 0 ? "dwell-ring" : "dwell-ring-2");
  }

  function statusEl() {
    return document.getElementById("cam-status");
  }

  function dist(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  function setStatus(t) {
    const el = statusEl();
    if (el) el.textContent = t;
  }

  function setDwellProgress(i, p) {
    const r = ringEl(i);
    if (!r) return;
    r.style.strokeDashoffset = String(CIRC * (1 - Math.min(1, Math.max(0, p))));
  }

  function mapAxis(v) {
    return Math.min(1, Math.max(0, (v - MARGIN) / (1 - 2 * MARGIN)));
  }

  function fingerUp(lm, tip, pip) {
    return lm[tip].y < lm[pip].y - 0.02;
  }

  function isIndexPoint(lm) {
    return (
      fingerUp(lm, 8, 6) &&
      !fingerUp(lm, 12, 10) &&
      !fingerUp(lm, 16, 14) &&
      !fingerUp(lm, 20, 18)
    );
  }

  function isOpenPalm(lm) {
    return (
      fingerUp(lm, 8, 6) &&
      fingerUp(lm, 12, 10) &&
      fingerUp(lm, 16, 14) &&
      fingerUp(lm, 20, 18)
    );
  }

  function findHitEl(x, y) {
    const stack = document.elementsFromPoint(x, y);
    for (let i = 0; i < stack.length; i++) {
      const el = stack[i];
      if (!el || (el.closest && el.closest("#hand-cursor, #hand-cursor-2"))) continue;
      if (el.closest && el.closest("#cam-video")) continue;
      const btn = el.closest("[data-act]");
      if (btn) return btn;
    }
    return null;
  }

  function hitKey(btn) {
    if (!btn) return null;
    return btn.getAttribute("data-act") + "|" + (btn.getAttribute("data-arg") || "");
  }

  function screenFromNorm(hs, nx, ny) {
    const rawX = mapAxis(1 - nx);
    const rawY = mapAxis(ny);
    hs.sx = hs.sx + (rawX - hs.sx) * SMOOTH;
    hs.sy = hs.sy + (rawY - hs.sy) * SMOOTH;
    return { x: hs.sx * window.innerWidth, y: hs.sy * window.innerHeight };
  }

  function endPalmDrag(handIndex) {
    const hs = handState[handIndex];
    if (hs.palmDragging && global.Bus && Bus.gestureDragEnd) {
      Bus.gestureDragEnd(handIndex);
    }
    hs.palmDragging = false;
    const cur = cursorEl(handIndex);
    if (cur) cur.classList.remove("palm");
  }

  function endAllPalmDrags() {
    endPalmDrag(0);
    endPalmDrag(1);
  }

  function processHand(handIndex, lm, trackPalm) {
    const hs = handState[handIndex];
    const cur = cursorEl(handIndex);
    const tip = lm[8];
    const thumb = lm[4];
    const palmPt = {
      x: (lm[0].x + lm[9].x) / 2,
      y: (lm[0].y + lm[9].y) / 2
    };

    const pinching = dist(tip, thumb) < 0.05;
    const now = performance.now();
    const palm = isOpenPalm(lm);
    const pointing = isIndexPoint(lm);

    if (pinching && !palm) {
      endPalmDrag(handIndex);
      hs._lastPalmPos = null;
      setDwellProgress(handIndex, 0);
      hs.dwellTarget = null;
      if (handIndex === 0) setStatus("Chụm = Gom");
      if (!hs.lastPinch && now > hs.pinchCool) {
        hs.pinchCool = now + 700;
        if (global.Bus) Bus.gom();
      }
      hs.lastPinch = true;
      const pos = screenFromNorm(hs, tip.x, tip.y);
      if (cur) {
        cur.style.transform = `translate(${pos.x}px, ${pos.y}px)`;
        cur.classList.add("visible");
        cur.classList.remove("palm");
      }
      return;
    }
    hs.lastPinch = false;

    /* Open palm: track for 1-palm marquee or 2-palm drag (see onResults). */
    if (palm && trackPalm) {
      hs.dwellTarget = null;
      setDwellProgress(handIndex, 0);
      const pos = screenFromNorm(hs, palmPt.x, palmPt.y);
      if (cur) {
        cur.style.transform = `translate(${pos.x}px, ${pos.y}px)`;
        cur.classList.add("visible", "palm");
      }
      hs._lastPalmPos = pos;
      return;
    }

    hs._lastPalmPos = null;
    if (hs.palmDragging) endPalmDrag(handIndex);

    const pos = screenFromNorm(hs, tip.x, tip.y);
    if (cur) {
      cur.style.transform = `translate(${pos.x}px, ${pos.y}px)`;
      cur.classList.add("visible");
      cur.classList.remove("palm");
    }

    if (now < hs.coolUntil) {
      setDwellProgress(handIndex, 0);
      return;
    }

    if (!pointing) {
      hs.dwellTarget = null;
      setDwellProgress(handIndex, 0);
      if (handIndex === 0) {
        setStatus("Ngón trỏ = bấm · 1 lòng tay = khung · 2 lòng tay = kéo");
      }
      return;
    }

    const btn = findHitEl(pos.x, pos.y);
    const key = hitKey(btn);

    if (!key) {
      hs.dwellTarget = null;
      setDwellProgress(handIndex, 0);
      if (handIndex === 0) setStatus("Ngón trỏ: chỉ nút · giữ ~0.3s");
      return;
    }

    if (key !== hs.dwellTarget) {
      hs.dwellTarget = key;
      hs.dwellStart = now;
      setDwellProgress(handIndex, 0);
      if (handIndex === 0) setStatus("Giữ ngón trỏ…");
      return;
    }

    const p = (now - hs.dwellStart) / DWELL_MS;
    setDwellProgress(handIndex, p);
    if (p >= 1) {
      hs.coolUntil = now + 350;
      hs.dwellTarget = null;
      setDwellProgress(handIndex, 0);
      if (handIndex === 0) setStatus("Đã bấm ✓");
      if (global.hitActionAt) global.hitActionAt(pos.x, pos.y);
    }
  }

  function commitOnePalmMarquee() {
    if (!onePalmMarquee) return;
    onePalmMarquee = false;
    onePalmOrigin = null;
    if (global.Bus && Bus.marqueeCommit) Bus.marqueeCommit();
  }

  function cancelOnePalmMarquee() {
    onePalmMarquee = false;
    onePalmOrigin = null;
    if (global.Bus && Bus.marqueeCancel) Bus.marqueeCancel();
  }

  function onResults(results) {
    const landmarks = results.multiHandLandmarks || [];
    const n = landmarks.length;

    for (let i = 0; i < 2; i++) {
      if (i >= n) {
        const cur = cursorEl(i);
        if (cur) cur.classList.remove("visible", "palm");
        endPalmDrag(i);
        handState[i].dwellTarget = null;
        handState[i]._lastPalmPos = null;
        setDwellProgress(i, 0);
      }
    }

    if (!n) {
      twoPalmActive = false;
      endAllPalmDrags();
      commitOnePalmMarquee();
      setStatus("Đưa tay vào giữa khung hình");
      return;
    }

    let palmCount = 0;
    let palmHand = -1;
    for (let i = 0; i < n && i < 2; i++) {
      if (isOpenPalm(landmarks[i])) {
        palmCount += 1;
        if (palmHand < 0) palmHand = i;
      }
    }
    const twoPalms = palmCount >= 2;
    const onePalm = palmCount === 1;

    for (let i = 0; i < n && i < 2; i++) {
      processHand(i, landmarks[i], palmCount >= 1);
    }

    if (twoPalms) {
      // Switch to drag — drop unfinished marquee
      if (onePalmMarquee) cancelOnePalmMarquee();
      const p0 = handState[0]._lastPalmPos;
      const p1 = handState[1]._lastPalmPos;
      if (p0 && p1) {
        for (let i = 0; i < 2; i++) {
          const hs = handState[i];
          const pos = hs._lastPalmPos;
          if (!pos) continue;
          if (!hs.palmDragging) {
            hs.palmDragging = true;
            if (Bus.gestureDragStart) Bus.gestureDragStart(pos.x, pos.y, i);
          } else if (Bus.gestureDragMove) {
            Bus.gestureDragMove(pos.x, pos.y, i);
          }
        }
        setStatus("2 lòng tay = kéo");
      }
      twoPalmActive = true;
      return;
    }

    if (twoPalmActive) {
      twoPalmActive = false;
      endAllPalmDrags();
    }

    if (onePalm && palmHand >= 0) {
      const pos = handState[palmHand]._lastPalmPos;
      if (pos && global.Bus && Bus.marqueeUpdateClient) {
        if (!onePalmOrigin) {
          onePalmOrigin = { x: pos.x, y: pos.y };
          onePalmMarquee = true;
        }
        Bus.marqueeUpdateClient(onePalmOrigin, pos);
        setStatus("1 lòng tay = khung chọn · hạ tay = gom");
      }
      return;
    }

    // No open palm → finish marquee if we were drawing
    commitOnePalmMarquee();
  }

  async function start() {
    if (running) return;
    const video = document.getElementById("cam-video");
    if (!video) throw new Error("no video");
    if (typeof Hands === "undefined") throw new Error("MediaPipe Hands not loaded");

    hands = new Hands({
      locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
    });
    hands.setOptions({
      maxNumHands: 2,
      modelComplexity: 1,
      minDetectionConfidence: 0.65,
      minTrackingConfidence: 0.6
    });
    hands.onResults(onResults);

    camera = new Camera(video, {
      onFrame: async () => {
        if (hands) await hands.send({ image: video });
      },
      width: 640,
      height: 480
    });
    await camera.start();
    running = true;
    setStatus("Ngón trỏ = bấm · 1 lòng tay = khung · 2 lòng tay = kéo");
  }

  function stop() {
    running = false;
    cancelOnePalmMarquee();
    endPalmDrag(0);
    endPalmDrag(1);
    if (camera) {
      try {
        camera.stop();
      } catch (_) {}
      camera = null;
    }
    hands = null;
    [0, 1].forEach((i) => {
      const cur = cursorEl(i);
      if (cur) cur.classList.remove("visible", "palm");
      setDwellProgress(i, 0);
    });
  }

  global.Gestures = { start, stop };
})(window);
