/** State, action bus, draggable board, intuitive teach flow. */
(function () {
  const Viet = window.Viet;
  const COURSE = window.COURSE;

  let uid = 0;
  function nextId() {
    uid += 1;
    return "b" + uid;
  }

  const BLOCK_W = 88;
  const BLOCK_H = 100;
  const GAP = 12;

  /** Fonts that actually render Vietnamese (Mali/Pangolin = viết tay). */
  const FONT_LIST = {
    bevietnam: { label: "Be Vietnam Pro", stack: '"Be Vietnam Pro", system-ui, sans-serif' },
    nunito: { label: "Nunito", stack: '"Nunito", system-ui, sans-serif' },
    mali: { label: "Mali", stack: '"Mali", "Segoe Print", cursive' },
    pangolin: { label: "Pangolin", stack: '"Pangolin", "Segoe Print", cursive' },
    segoeprint: { label: "Segoe Print", stack: '"Segoe Print", "Comic Sans MS", cursive' },
    comic: { label: "Comic Sans MS", stack: '"Comic Sans MS", "Segoe Print", cursive' },
    patrick: { label: "Patrick Hand", stack: '"Patrick Hand", "Mali", cursive' }
  };

  function normalizeFontId(id) {
    const legacy = { in: "nunito", dam: "bevietnam", viettay: "mali" };
    const next = legacy[id] || id;
    return FONT_LIST[next] ? next : "mali";
  }

  function fontStack(id) {
    const f = FONT_LIST[normalizeFontId(id)];
    return f ? f.stack : FONT_LIST.mali.stack;
  }

  function cloneBlock(b) {
    return {
      id: nextId(),
      base: b.base,
      tone: b.tone,
      role: b.role,
      parts: b.parts
        ? b.parts.map((p) => ({
            id: nextId(),
            base: p.base,
            tone: p.tone,
            role: p.role,
            parts: null,
            groupId: null,
            wordStart: !!p.wordStart,
            x: p.x,
            y: p.y
          }))
        : null,
      groupId: null,
      wordStart: !!b.wordStart,
      x: b.x,
      y: b.y
    };
  }

  function makeBlock(text, extras) {
    const parsed = Viet.parseSpawn(text);
    const ex = extras || {};
    return {
      id: nextId(),
      base: parsed.base,
      tone: ex.tone || parsed.tone,
      role: ex.role != null ? ex.role : null,
      parts: null,
      groupId: null,
      wordStart: !!ex.wordStart,
      x: ex.x != null ? ex.x : 0,
      y: ex.y != null ? ex.y : 0
    };
  }

  function normToken(b) {
    const raw = Viet.stripTones(String(b.base || "")).toLowerCase();
    return raw.replace(/[^aăâbcdđeêghiklmnoôơpqrstuưvxy]/gi, "");
  }

  /** Letter / phụ âm / vần → hard-merge OK. Full words → keep separate boxes. */
  function isSyllablePiece(b) {
    if (b.parts && b.parts.length) return false;
    const t = normToken(b);
    if (!t) return true;
    const ph = (COURSE && COURSE.phuAmList) || [];
    const van = (COURSE && COURSE.vanList) || [];
    const alpha = (COURSE && COURSE.alphabet) || [];
    if (ph.indexOf(t) >= 0 || van.indexOf(t) >= 0 || alpha.indexOf(t) >= 0) return true;
    return t.length <= 2;
  }

  function shouldHardMerge(blocks) {
    return blocks.length >= 2 && blocks.every(isSyllablePiece);
  }

  function groupMembers(block) {
    if (!block || !block.groupId) return block ? [block] : [];
    return state.strip.filter((b) => b.groupId === block.groupId);
  }

  function syncBlockEl(b) {
    const board = document.getElementById("board");
    if (!board) return;
    const el = board.querySelector('.block[data-id="' + b.id + '"]');
    if (!el) return;
    el.style.left = b.x + "px";
    el.style.top = b.y + "px";
  }

  /** Move primary (+ soft-group peers) by placing primary at (x,y). */
  function moveBlockGroup(primary, x, y) {
    const { w, h } = boardSize();
    const members = groupMembers(primary);
    const dx = x - primary.x;
    const dy = y - primary.y;
    members.forEach((b) => {
      let nx = b.x + dx;
      let ny = b.y + dy;
      nx = Math.max(0, Math.min(w - blockWidth(b), nx));
      ny = Math.max(0, Math.min(h - BLOCK_H, ny));
      b.x = nx;
      b.y = ny;
      syncBlockEl(b);
    });
  }

  function boardSize() {
    const board = document.getElementById("board");
    if (!board) return { w: 800, h: 280 };
    return { w: board.clientWidth || 800, h: board.clientHeight || 280 };
  }

  function blockWidth(b) {
    const text = b.parts
      ? (b.parts.map((p) => p.base || "").join("") || b.base || "")
      : String(b.base || "");
    return Math.max(BLOCK_W, 28 + text.length * 20);
  }

  /** Pack strip into centered row(s) in the middle of the board. */
  function recenterStrip() {
    const blocks = state.strip;
    if (!blocks.length) return;
    const { w, h } = boardSize();
    const pad = 16;
    const maxW = Math.max(120, w - pad * 2);

    const rows = [];
    let row = [];
    let rowW = 0;
    blocks.forEach((b) => {
      const bw = blockWidth(b);
      if (row.length && rowW + GAP + bw > maxW) {
        rows.push(row);
        row = [];
        rowW = 0;
      }
      row.push({ b, bw });
      rowW += (row.length > 1 ? GAP : 0) + bw;
    });
    if (row.length) rows.push(row);

    const totalH = rows.length * BLOCK_H + Math.max(0, rows.length - 1) * GAP;
    let y = Math.max(pad, Math.round((h - totalH) / 2));
    rows.forEach((r) => {
      const tw = r.reduce((s, x) => s + x.bw, 0) + GAP * (r.length - 1);
      let x = Math.max(pad, Math.round((w - tw) / 2));
      r.forEach(({ b, bw }) => {
        b.x = x;
        b.y = y;
        x += bw + GAP;
      });
      y += BLOCK_H + GAP;
    });
  }

  function layoutRow(blocks) {
    // Keep API for loadCurrentStep — center via recenterStrip after push
    const { w, h } = boardSize();
    const n = blocks.length;
    if (!n) return;
    const widths = blocks.map(blockWidth);
    const total = widths.reduce((a, b) => a + b, 0) + Math.max(0, n - 1) * GAP;
    let x = Math.max(16, (w - total) / 2);
    const y = Math.max(16, Math.round(h / 2 - BLOCK_H / 2));
    blocks.forEach((b, i) => {
      b.x = x;
      b.y = y;
      x += widths[i] + GAP;
    });
  }

  function loadPrefs() {
    try {
      return {
        caseMode: localStorage.getItem("viet-doc-case") || "lower",
        font: localStorage.getItem("viet-doc-font") || "mali"
      };
    } catch (_) {
      return { caseMode: "lower", font: "mali" };
    }
  }

  const prefs = loadPrefs();

  const state = {
    mode: "lesson",
    stageIndex: 0,
    lessonIndex: 0,
    stepIndex: 0,
    strip: [],
    selected: new Set(),
    caseMode: prefs.caseMode,
    font: normalizeFontId(prefs.font),
    hintOpen: false,
    alphaOpen: false,
    marqueeMode: false,
    boardMode: "all", // no UI modes — click select, middle/2-palm drag, empty-drag marquee
    photoUrls: [],
    photoStatus: "",
    camOn: false,
    flowHighlight: "pick",
    _marquee: null,
    _gDrags: null
  };

  let drag = null;
  let suppressClick = false;

  function stage() {
    return COURSE.stages[state.stageIndex];
  }
  function lesson() {
    const s = stage();
    return s && s.lessons[state.lessonIndex];
  }
  function step() {
    const L = lesson();
    return L && L.steps[state.stepIndex];
  }

  function blockDisplay(block) {
    return Viet.displayText(block.base, block.tone, state.caseMode, block.wordStart);
  }
  function trayLabel(text) {
    return Viet.applyCase(text, state.caseMode, false);
  }
  function currentQuery() {
    const L = lesson();
    if (state.mode === "lesson" && L) return L.photoQuery || L.title;
    if (state.strip.length) {
      return state.strip.map(blockDisplay).join(" ").replace(/\./g, "").trim();
    }
    return (L && (L.photoQuery || L.title)) || "";
  }

  function inferFlow() {
    const st = step();
    if (state.mode === "free") {
      state.flowHighlight = state.strip.length ? "paint" : "pick";
      return;
    }
    if (!st) {
      state.flowHighlight = "pick";
      return;
    }
    if (st.tone) state.flowHighlight = "tone";
    else if (st.expectGroup) state.flowHighlight = "gom";
    else if (st.roleHint === "thanh") state.flowHighlight = "tone";
    else if (st.roleHint === "phuam" || st.roleHint === "van") state.flowHighlight = "paint";
    else if (st.spawn && st.spawn.length) state.flowHighlight = "paint";
    else state.flowHighlight = "next";
  }

  const actions = {
    pick(text) {
      const raw = text == null ? "" : String(text).trim();
      if (!raw) {
        pulseCue("Chọn phụ âm / vần / chữ cái");
        return;
      }
      if (/\s/.test(raw)) {
        actions.putText(raw);
        return;
      }
      const b = makeBlock(raw, { x: 0, y: 0, wordStart: true });
      state.strip.push(b);
      state.selected = new Set([b.id]);
      state.flowHighlight = "paint";
      recenterStrip();
      render();
    },

    /** Type letters / digraphs / words / sentence → blocks on canvas */
    putText(raw) {
      const input = document.getElementById("text-input");
      const text = (raw != null ? String(raw) : input ? input.value : "").trim();
      if (!text) {
        pulseCue("Gõ chữ vào ô rồi bấm Đưa lên bảng");
        return;
      }
      const tokens = text.split(/\s+/).filter(Boolean);
      const added = [];
      tokens.forEach((tok) => {
        const b = makeBlock(tok, { wordStart: true, x: 0, y: 0 });
        state.strip.push(b);
        added.push(b.id);
      });
      state.selected = new Set(added);
      state.flowHighlight = "paint";
      if (input) input.value = "";
      recenterStrip();
      render();
    },

    select(id) {
      const b = state.strip.find((bl) => bl.id === id);
      const ids =
        b && b.groupId
          ? groupMembers(b).map((m) => m.id)
          : [id];
      const onlyThese =
        ids.length > 0 &&
        ids.every((i) => state.selected.has(i)) &&
        state.selected.size === ids.length;
      if (onlyThese) {
        // Click lại đúng cụm đang chọn → bỏ chọn
        state.selected = new Set();
      } else {
        // Chọn cái khác → thay selection (không cộng dồn)
        state.selected = new Set(ids);
      }
      renderSelectionOnly();
    },

    paint(role) {
      state.strip.forEach((b) => {
        if (state.selected.has(b.id)) b.role = role;
      });
      state.flowHighlight = "gom";
      render();
    },

    tone(toneId) {
      state.strip.forEach((b) => {
        if (state.selected.has(b.id)) b.tone = toneId;
      });
      state.flowHighlight = "next";
      render();
    },

    gom(opts) {
      const options = opts || {};
      const selected = state.strip.filter((b) => state.selected.has(b.id));
      if (selected.length < 2) {
        if (!options.silent) pulseCue("Chọn từ 2 khối → bấm «Gom lại»");
        return false;
      }
      selected.sort((a, b) => a.x - b.x || a.y - b.y);

      // Words / câu: keep separate boxes + shared groupId (spacing preserved)
      if (!shouldHardMerge(selected)) {
        const gid = nextId();
        // Snapshot positions so render never collapses spacing
        const places = selected.map((b) => ({ id: b.id, x: b.x, y: b.y }));
        selected.forEach((b) => {
          b.groupId = gid;
        });
        places.forEach((p) => {
          const b = state.strip.find((bl) => bl.id === p.id);
          if (b) {
            b.x = p.x;
            b.y = p.y;
          }
        });
        state.selected = new Set(selected.map((b) => b.id));
        state.flowHighlight = "tone";
        if (!options.silent) {
          pulseCue("Nhóm từ — vẫn tách ô, kéo một cái là cả cụm đi");
        }
        render();
        // Re-apply positions after DOM rebuild (guard against layout side effects)
        places.forEach((p) => {
          const b = state.strip.find((bl) => bl.id === p.id);
          if (!b) return;
          b.x = p.x;
          b.y = p.y;
          syncBlockEl(b);
        });
        return true;
      }

      // Letters / vần: merge into one syllable cell
      const parts = selected.map((b) => cloneBlock(b));
      let tone = "ngang";
      parts.forEach((p) => {
        if (p.tone && p.tone !== "ngang") tone = p.tone;
      });
      const roles = parts.map((p) => p.role);
      const sameRole = roles.every((r) => r === roles[0]);
      const joined = parts
        .map((p) => Viet.displayText(p.base, p.tone, "lower", false))
        .join("");
      const minX = Math.min(...selected.map((b) => b.x));
      const minY = Math.min(...selected.map((b) => b.y));
      const merged = {
        id: nextId(),
        base: Viet.stripTones(joined),
        tone,
        role: sameRole ? roles[0] : null,
        parts,
        groupId: null,
        wordStart: parts[0].wordStart,
        x: minX,
        y: minY
      };
      const drop = new Set(selected.map((b) => b.id));
      state.strip = state.strip.filter((b) => !drop.has(b.id));
      state.strip.push(merged);
      state.selected = new Set([merged.id]);
      state.flowHighlight = "tone";
      if (!options.keepPlace) recenterStrip();
      if (!options.silent) {
        pulseCue("Đã ráp âm — kéo khối ghép để giải thích!");
      }
      render();
      return true;
    },

    /** After marquee: ≥2 blocks → group (hard merge only for chữ/vần). */
    finishMarqueeGroup() {
      hideMarquee();
      state._marquee = null;
      if (state.selected.size >= 2) {
        const selected = state.strip.filter((b) => state.selected.has(b.id));
        const ok = actions.gom({ keepPlace: true, silent: true });
        if (ok) {
          pulseCue(
            shouldHardMerge(selected)
              ? "Đã ráp âm — kéo khối ghép"
              : "Nhóm từ — giữ khoảng cách, kéo cả cụm"
          );
        }
      } else {
        renderSelectionOnly();
      }
    },

    tach() {
      const selected = state.strip.filter((b) => state.selected.has(b.id));
      if (!selected.length) {
        pulseCue("Chọn khối đã Gom để Tách");
        return;
      }

      // Soft word-group: clear groupId
      const soft = selected.filter((b) => b.groupId);
      if (soft.length) {
        const gids = new Set(soft.map((b) => b.groupId));
        state.strip.forEach((b) => {
          if (b.groupId && gids.has(b.groupId)) b.groupId = null;
        });
        render();
        return;
      }

      if (selected.length !== 1) {
        pulseCue("Chọn một khối đã ráp âm để Tách");
        return;
      }
      const id = selected[0].id;
      const i = state.strip.findIndex((b) => b.id === id);
      if (i < 0) return;
      const b = state.strip[i];
      if (!b.parts || !b.parts.length) {
        pulseCue("Khối này chưa Gom");
        return;
      }
      const restored = b.parts.map((p) => cloneBlock(p));
      state.strip.splice(i, 1, ...restored);
      state.selected = new Set(restored.map((r) => r.id));
      recenterStrip();
      render();
    },

    clear() {
      state.strip = [];
      state.selected = new Set();
      state.mode = "free";
      state.flowHighlight = "pick";
      hideMarquee();
      render();
    },

    deleteSelected() {
      if (!state.selected.size) {
        pulseCue("Chưa chọn khối nào — khung chọn hoặc chạm khối");
        return;
      }
      state.strip = state.strip.filter((b) => !state.selected.has(b.id));
      state.selected = new Set();
      hideMarquee();
      recenterStrip();
      render();
    },

    toggleMarquee() {
      /* kept for old hooks — no-op UI */
    },

    setBoardMode() {
      /* Mode panel removed */
    },

    getBoardMode() {
      return "all";
    },

    isMarqueeMode() {
      return false;
    },

    isDragMode() {
      return true;
    },

    isSelectMode() {
      return true;
    },

    /** Two palm corners (client coords) → live marquee on board */
    marqueeUpdateClient(c0, c1) {
      const board = document.getElementById("board");
      if (!board || !c0 || !c1) return;
      const rect = board.getBoundingClientRect();
      const toLocal = (c) => ({
        x: c.x - rect.left,
        y: c.y - rect.top
      });
      const a = toLocal(c0);
      const b = toLocal(c1);
      const x = Math.min(a.x, b.x);
      const y = Math.min(a.y, b.y);
      const w = Math.abs(a.x - b.x);
      const h = Math.abs(a.y - b.y);
      state._marquee = { x, y, w, h, active: true };
      showMarquee(x, y, w, h);
      selectIntersecting(x, y, w, h);
      renderSelectionOnly();
    },

    marqueeCommit() {
      if (!state._marquee || !state._marquee.active) {
        actions.finishMarqueeGroup();
        return;
      }
      const { x, y, w, h } = state._marquee;
      selectIntersecting(x, y, w, h);
      state._marquee.active = false;
      actions.finishMarqueeGroup();
    },

    marqueeCancel() {
      hideMarquee();
      state._marquee = null;
    },

    setMode(mode) {
      state.mode = mode;
      if (mode === "free") state.flowHighlight = "pick";
      render();
    },

    setLessonMode(mode) {
      actions.setMode(mode);
    },

    setStage(index) {
      state.stageIndex = index;
      state.lessonIndex = 0;
      state.stepIndex = 0;
      state.mode = "lesson";
      // Keep canvas — only update cues / bài list
      render();
    },

    setLesson(index) {
      state.lessonIndex = Number(index);
      state.stepIndex = 0;
      state.mode = "lesson";
      // Clicking a lesson chip puts its text on the canvas (title / sentence)
      const L = lesson();
      if (L) {
        const st = L.steps && L.steps[0];
        const text =
          st && st.spawn && st.spawn.length
            ? st.spawn.join(" ")
            : L.title || "";
        if (text) {
          actions.putText(text);
          return;
        }
      }
      render();
    },

    nextStep() {
      const L = lesson();
      if (!L) return;
      if (state.stepIndex < L.steps.length - 1) {
        state.stepIndex += 1;
        loadCurrentStep(false);
      } else if (state.lessonIndex < stage().lessons.length - 1) {
        state.lessonIndex += 1;
        state.stepIndex = 0;
        loadCurrentStep(false);
      } else {
        pulseCue("Hết bài — chọn Bước 2/3/4 ở trên");
      }
    },

    prevStep() {
      if (state.stepIndex > 0) {
        state.stepIndex -= 1;
        render();
      } else if (state.lessonIndex > 0) {
        state.lessonIndex -= 1;
        state.stepIndex = lesson().steps.length - 1;
        render();
      }
    },

    setCase(mode) {
      state.caseMode = mode;
      try {
        localStorage.setItem("viet-doc-case", mode);
      } catch (_) {}
      render();
    },

    setFont(font) {
      state.font = normalizeFontId(font);
      try {
        localStorage.setItem("viet-doc-font", state.font);
      } catch (_) {}
      render();
    },

    toggleHint() {
      state.hintOpen = !state.hintOpen;
      render();
    },

    toggleAlpha() {
      state.alphaOpen = !state.alphaOpen;
      render();
      if (state.alphaOpen) {
        requestAnimationFrame(() => {
          const wrap = document.getElementById("alphabet-wrap");
          if (wrap) wrap.scrollIntoView({ behavior: "smooth", block: "nearest" });
        });
      }
    },

    async fetchPhotos(force) {
      const q = currentQuery();
      state.photoStatus = "Đang tìm ảnh…";
      render();
      const result = await Photos.fetchPhotos(q, { force: !!force });
      if (result.error) {
        state.photoUrls = [];
        state.photoStatus = result.error;
      } else {
        state.photoUrls = result.urls;
        state.photoStatus = result.fromCache
          ? "Từ bộ nhớ đệm (Tải lại = tìm mới)"
          : "5 ảnh từ Google";
        state.hintOpen = true;
      }
      render();
    },

    reloadLesson() {
      state.mode = "lesson";
      state.stepIndex = 0;
      loadCurrentStep(true);
    },

    /** Palm-drag API — handIndex 0|1 for two-hand support. */
    gestureDragStart(clientX, clientY, handIndex) {
      const hi = handIndex || 0;
      const board = document.getElementById("board");
      if (!board) return;
      const rect = board.getBoundingClientRect();
      if (!state._gDrags) state._gDrags = {};

      let target = null;
      const stack = document.elementsFromPoint(clientX, clientY);
      for (let i = 0; i < stack.length; i++) {
        const bl = stack[i].closest && stack[i].closest(".block");
        if (bl) {
          target = state.strip.find((b) => b.id === bl.getAttribute("data-id"));
          break;
        }
      }
      if (!target && state.selected.size) {
        const id = [...state.selected][0];
        target = state.strip.find((b) => b.id === id);
      }
      if (!target) return;

      // Don't steal a block already dragged by the other hand
      const other = hi === 0 ? state._gDrags[1] : state._gDrags[0];
      if (other && other.id === target.id) return;

      const localX = clientX - rect.left;
      const localY = clientY - rect.top;
      state._gDrags[hi] = {
        id: target.id,
        ox: localX - target.x,
        oy: localY - target.y
      };
      state.selected = new Set(groupMembers(target).map((m) => m.id));
      renderSelectionOnly();
      groupMembers(target).forEach((m) => {
        const el = board.querySelector('.block[data-id="' + m.id + '"]');
        if (el) el.classList.add("dragging");
      });
    },

    gestureDragMove(clientX, clientY, handIndex) {
      const hi = handIndex || 0;
      if (!state._gDrags || !state._gDrags[hi]) {
        actions.gestureDragStart(clientX, clientY, hi);
        return;
      }
      const board = document.getElementById("board");
      if (!board) return;
      const rect = board.getBoundingClientRect();
      const drag = state._gDrags[hi];
      const b = state.strip.find((bl) => bl.id === drag.id);
      if (!b) return;
      let x = clientX - rect.left - drag.ox;
      let y = clientY - rect.top - drag.oy;
      moveBlockGroup(b, x, y);
    },

    gestureDragEnd(handIndex) {
      const hi = handIndex || 0;
      if (!state._gDrags || !state._gDrags[hi]) return;
      const board = document.getElementById("board");
      const drag = state._gDrags[hi];
      const primary = state.strip.find((b) => b.id === drag.id);
      const members = primary ? groupMembers(primary) : [];
      members.forEach((m) => {
        const el = board && board.querySelector('.block[data-id="' + m.id + '"]');
        if (el) el.classList.remove("dragging");
      });
      delete state._gDrags[hi];
    }
  };

  function showMarquee(x, y, w, h) {
    const el = document.getElementById("marquee-rect");
    if (!el) return;
    el.hidden = false;
    el.style.left = x + "px";
    el.style.top = y + "px";
    el.style.width = w + "px";
    el.style.height = h + "px";
  }

  function hideMarquee() {
    const el = document.getElementById("marquee-rect");
    if (el) el.hidden = true;
    if (state._marquee) state._marquee.active = false;
  }

  function selectIntersecting(x, y, w, h) {
    const x2 = x + w;
    const y2 = y + h;
    state.selected = new Set();
    state.strip.forEach((b) => {
      const bw = Math.max(BLOCK_W, 28 + String(b.base || "").length * 18);
      const bh = BLOCK_H;
      const hit = !(b.x + bw < x || b.x > x2 || b.y + bh < y || b.y > y2);
      if (hit) state.selected.add(b.id);
    });
  }

  function endAllGestureDrags() {
    if (!state._gDrags) return;
    Object.keys(state._gDrags).forEach((k) => {
      actions.gestureDragEnd(Number(k));
    });
  }

  function loadCurrentStep(resetStrip) {
    const st = step();
    if (!st) {
      render();
      return;
    }
    if (resetStrip || st.reset) {
      state.strip = [];
      state.selected = new Set();
    }
    if (st.spawn && st.spawn.length) {
      const fresh = st.spawn.map((t) =>
        makeBlock(t, { wordStart: !!(st.sentence || st.wordStart) })
      );
      if (resetStrip || st.reset) {
        state.strip = fresh;
      } else {
        fresh.forEach((b) => state.strip.push(b));
      }
      state.selected = new Set(fresh.map((b) => b.id));
      recenterStrip();
    }
    if (st.tone && state.strip.length) {
      const last = state.strip[state.strip.length - 1];
      last.tone = st.tone;
      state.selected = new Set([last.id]);
    }
    state.photoUrls = [];
    state.photoStatus = "";
    inferFlow();
    render();
  }

  function pulseCue(msg) {
    const el = document.getElementById("cue");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("pulse");
    setTimeout(() => {
      el.classList.remove("pulse");
      render();
    }, 1800);
  }

  window.Bus = actions;

  const STAGE_BLURB = [
    "Nhận phụ âm ghép (ch, nh…)",
    "Vần = một khối phía sau",
    "Phụ âm + vần + thanh",
    "Đọc liền — không đánh vần to"
  ];

  function renderSelectionOnly() {
    document.querySelectorAll(".block").forEach((el) => {
      el.classList.toggle("selected", state.selected.has(el.getAttribute("data-id")));
    });
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function escapeAttr(s) {
    return escapeHtml(s);
  }

  function render() {
    try {
      inferFlow();
      document.documentElement.style.setProperty(
        "--block-font",
        fontStack(state.font)
      );

      const stageTabs = document.getElementById("stage-tabs");
      if (stageTabs) {
        stageTabs.innerHTML = COURSE.stages
          .map(
            (s, i) => `<button type="button" class="stage-card ${
              i === state.stageIndex ? "active" : ""
            }" data-act="setStage" data-arg="${i}">
        <span class="stage-num">Bước ${s.short}</span>
        <span class="stage-name">${escapeHtml(s.name)}</span>
        <span class="stage-blurb">${STAGE_BLURB[i] || ""}</span>
      </button>`
          )
          .join("");
      }

      const lessonList = document.getElementById("lesson-list");
      if (lessonList) {
        lessonList.innerHTML = stage()
          .lessons.map(
            (L, i) =>
              `<button type="button" class="lesson-chip hit-lg ${
                i === state.lessonIndex ? "active" : ""
              }" data-act="setLesson" data-arg="${i}" style="font-family:var(--block-font)">${escapeHtml(
                L.title
              )}</button>`
          )
          .join("");
      }

      const L = lesson();
      const st = step();
      const cueEl = document.getElementById("cue");
      if (cueEl) {
        cueEl.textContent =
          state.mode === "free"
            ? "Tự do: chọn Phụ âm / Vần bên dưới → tô → Gom (canvas giữ nguyên khi đổi Bước)"
            : (st && st.cue) || "Chọn Phụ âm / Vần · canvas không xóa khi đổi Bước 1–4";
      }
      const modeBadge = document.getElementById("mode-badge");
      if (modeBadge) {
        modeBadge.textContent = state.mode === "lesson" ? "Bài học" : "Tự do";
      }
      const stepMeta = document.getElementById("step-meta");
      if (stepMeta) {
        stepMeta.textContent = L
          ? `Trong bài: ${state.stepIndex + 1}/${L.steps.length}`
          : "";
      }

      document.querySelectorAll(".side-block").forEach((card) => {
        const key = card.getAttribute("data-card");
        if (!key) return;
        card.classList.toggle("active", key === state.flowHighlight);
      });

      const boardElRender = document.getElementById("board");
      const empty = document.getElementById("board-empty");
      if (empty) empty.style.display = state.strip.length ? "none" : "block";
      if (boardElRender) {
        boardElRender.querySelectorAll(".block").forEach((el) => el.remove());

        state.strip.forEach((b) => {
          const el = document.createElement("button");
          el.type = "button";
          el.className =
            "block" +
            (state.selected.has(b.id) ? " selected" : "") +
            (b.role ? " role-" + b.role : "") +
            (b.parts ? " grouped" : "") +
            (b.groupId ? " soft-group" : "");
          el.setAttribute("data-id", b.id);
          el.setAttribute("data-act", "select");
          el.setAttribute("data-arg", b.id);
          el.style.left = b.x + "px";
          el.style.top = b.y + "px";
          el.style.minWidth = blockWidth(b) + "px";
          el.style.fontFamily = "var(--block-font)";
          if (b.parts) {
            el.innerHTML =
              `<span class="block-text">${escapeHtml(blockDisplay(b))}</span>` +
              `<span class="group-badge">ráp âm · kéo được</span>`;
          } else if (b.groupId) {
            el.innerHTML =
              `<span class="block-text">${escapeHtml(blockDisplay(b))}</span>` +
              `<span class="group-badge">nhóm từ</span>`;
          } else {
            el.textContent = blockDisplay(b);
          }
          boardElRender.appendChild(el);
        });
      }

      const bankPhuam = document.getElementById("bank-phuam");
      const bankVan = document.getElementById("bank-van");
      const phuAm = COURSE.phuAmList || [];
      const van = COURSE.vanList || [];
      if (bankPhuam) {
        bankPhuam.innerHTML = phuAm
          .map(
            (t) =>
              `<button type="button" class="chip hit-lg chip-phuam" data-act="pick" data-arg="${escapeAttr(
                t
              )}" style="font-family:var(--block-font)">${escapeHtml(trayLabel(t))}</button>`
          )
          .join("");
      }
      if (bankVan) {
        bankVan.innerHTML = van
          .map(
            (t) =>
              `<button type="button" class="chip hit-lg chip-van" data-act="pick" data-arg="${escapeAttr(
                t
              )}" style="font-family:var(--block-font)">${escapeHtml(trayLabel(t))}</button>`
          )
          .join("");
      }

      const alphaWrap = document.getElementById("alphabet-wrap");
      if (alphaWrap) alphaWrap.classList.toggle("open", state.alphaOpen);
      const alphabetEl = document.getElementById("alphabet");
      if (alphabetEl) {
        alphabetEl.innerHTML = COURSE.alphabet
          .map(
            (t) =>
              `<button type="button" class="chip alpha-chip hit-lg" data-act="pick" data-arg="${escapeAttr(
                t
              )}" style="font-family:var(--block-font)">${escapeHtml(trayLabel(t))}</button>`
          )
          .join("");
      }
      const alphaBtn = document.getElementById("alpha-toggle-btn");
      if (alphaBtn) {
        alphaBtn.classList.toggle("active", state.alphaOpen);
        alphaBtn.textContent = state.alphaOpen ? "✕ Đóng chữ cái" : "+ Chữ cái";
      }

      document.querySelectorAll("[data-case]").forEach((btn) => {
        btn.classList.toggle("active", btn.getAttribute("data-case") === state.caseMode);
      });
      const fontSelect = document.getElementById("font-select");
      if (fontSelect) {
        const fid = normalizeFontId(state.font);
        if (fontSelect.value !== fid) fontSelect.value = fid;
        fontSelect.style.fontFamily = fontStack(fid);
      }

      const hintPanel = document.getElementById("hint-panel");
      if (hintPanel) hintPanel.classList.toggle("open", state.hintOpen);
      const hint = document.getElementById("hint-body");
      if (hint) {
        if (L) {
          hint.innerHTML = `<p><strong>${escapeHtml(L.title)}</strong> — ${escapeHtml(
            L.gloss
          )}</p><p class="example">Vd: ${escapeHtml(L.example)}</p>`;
        } else {
          hint.innerHTML = `<p class="muted">Chọn bài để xem gợi ý.</p>`;
        }
      }
      const photoGrid = document.getElementById("photo-grid");
      if (photoGrid) {
        photoGrid.innerHTML = state.photoUrls
          .map(
            (u) =>
              `<a href="${escapeAttr(u)}" target="_blank" rel="noopener"><img src="${escapeAttr(
                u
              )}" alt="" loading="lazy" /></a>`
          )
          .join("");
      }
      const photoStatus = document.getElementById("photo-status");
      if (photoStatus) photoStatus.textContent = state.photoStatus;

      const camBtn = document.getElementById("cam-btn");
      const camLabel = document.getElementById("cam-label");
      if (camBtn) camBtn.classList.toggle("active", state.camOn);
      if (camLabel) camLabel.textContent = state.camOn ? "Tắt camera tay" : "Bật camera tay";
    } catch (err) {
      console.error("render failed", err);
    }
  }

  function onAction(act, arg) {
    if (act === "setStage") actions.setStage(Number(arg));
    else if (act === "setLesson") actions.setLesson(Number(arg));
    else if (act === "pick") actions.pick(arg);
    else if (act === "putText") actions.putText();
    else if (act === "select") actions.select(arg);
    else if (act === "paint") actions.paint(arg);
    else if (act === "tone") actions.tone(arg);
    else if (act === "gom") actions.gom();
    else if (act === "tach") actions.tach();
    else if (act === "clear") actions.clear();
    else if (act === "deleteSelected") actions.deleteSelected();
    else if (act === "toggleMarquee") actions.toggleMarquee();
    else if (act === "setBoardMode") actions.setBoardMode(arg);
    else if (act === "nextStep") actions.nextStep();
    else if (act === "prevStep") actions.prevStep();
    else if (act === "setCase") actions.setCase(arg);
    else if (act === "setFont") actions.setFont(arg);
    else if (act === "toggleHint") actions.toggleHint();
    else if (act === "fetchPhotos") actions.fetchPhotos(false);
    else if (act === "reloadPhotos") actions.fetchPhotos(true);
    else if (act === "reloadLesson") actions.reloadLesson();
    else if (act === "setMode" || act === "setLessonMode") actions.setMode(arg);
    else if (act === "toggleAlpha") actions.toggleAlpha();
    else if (act === "toggleCam") toggleCam();
  }

  document.addEventListener("click", (e) => {
    // Only swallow the click that finishes a board drag/marquee — never block khay chips
    if (suppressClick) {
      suppressClick = false;
      if (e.target.closest && e.target.closest("#board")) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
    }
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    if (btn.classList.contains("block") && btn.getAttribute("data-act") === "select") return;
    onAction(btn.getAttribute("data-act"), btn.getAttribute("data-arg"));
  });

  const fontSelectEl = document.getElementById("font-select");
  if (fontSelectEl) {
    fontSelectEl.addEventListener("change", () => {
      actions.setFont(fontSelectEl.value);
    });
  }

  const textInput = document.getElementById("text-input");
  if (textInput) {
    textInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        actions.putText();
      }
    });
  }

  const boardEl = document.getElementById("board");
  let mouseMarquee = null;

  // Prevent browser auto-scroll on middle mouse
  boardEl.addEventListener("auxclick", (e) => {
    if (e.button === 1) e.preventDefault();
  });
  boardEl.addEventListener("mousedown", (e) => {
    if (e.button === 1) e.preventDefault();
  });

  boardEl.addEventListener("pointerdown", (e) => {
    const isMiddle = e.button === 1;
    const isLeft = e.button === 0;

    // Empty board: click = bỏ chọn; drag = khung chọn
    if (isLeft && !e.target.closest(".block")) {
      e.preventDefault();
      const rect = boardEl.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      mouseMarquee = {
        x0: x,
        y0: y,
        pointerId: e.pointerId,
        moved: false,
        lastW: 0,
        lastH: 0
      };
      boardEl.setPointerCapture(e.pointerId);
      // Click chỗ trống → bỏ chọn ngay
      if (state.selected.size) {
        state.selected = new Set();
        renderSelectionOnly();
      }
      hideMarquee();
      return;
    }

    const el = e.target.closest(".block");
    if (!el) return;

    const id = el.getAttribute("data-id");
    const b = state.strip.find((bl) => bl.id === id);
    if (!b) return;

    // Left or middle: prepare drag (left click without move = toggle select)
    if (isLeft || isMiddle) {
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      const rect = boardEl.getBoundingClientRect();
      drag = {
        id,
        offsetX: e.clientX - rect.left - b.x,
        offsetY: e.clientY - rect.top - b.y,
        moved: false,
        el,
        leftClick: isLeft,
        startX: e.clientX,
        startY: e.clientY
      };
      if (isMiddle && !state.selected.has(id)) {
        state.selected = new Set([id]);
        renderSelectionOnly();
      }
      el.classList.add("dragging");
    }
  });

  boardEl.addEventListener("pointermove", (e) => {
    if (mouseMarquee) {
      const rect = boardEl.getBoundingClientRect();
      const x1 = e.clientX - rect.left;
      const y1 = e.clientY - rect.top;
      const w = Math.abs(x1 - mouseMarquee.x0);
      const h = Math.abs(y1 - mouseMarquee.y0);
      if (!mouseMarquee.moved) {
        if (Math.hypot(x1 - mouseMarquee.x0, y1 - mouseMarquee.y0) < 8) return;
        mouseMarquee.moved = true;
      }
      const x = Math.min(mouseMarquee.x0, x1);
      const y = Math.min(mouseMarquee.y0, y1);
      mouseMarquee.lastW = w;
      mouseMarquee.lastH = h;
      showMarquee(x, y, w, h);
      selectIntersecting(x, y, w, h);
      renderSelectionOnly();
      return;
    }
    if (!drag) return;
    if (!drag.moved) {
      if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) < 6) return;
      drag.moved = true;
      if (!state.selected.has(drag.id)) {
        const primary = state.strip.find((bl) => bl.id === drag.id);
        state.selected = new Set(groupMembers(primary).map((m) => m.id));
        renderSelectionOnly();
      }
    }
    const b = state.strip.find((bl) => bl.id === drag.id);
    if (!b) return;
    const rect = boardEl.getBoundingClientRect();
    let x = e.clientX - rect.left - drag.offsetX;
    let y = e.clientY - rect.top - drag.offsetY;
    moveBlockGroup(b, x, y);
  });

  function endDrag() {
    if (mouseMarquee) {
      const didDraw = mouseMarquee.moved && (mouseMarquee.lastW > 8 || mouseMarquee.lastH > 8);
      mouseMarquee = null;
      suppressClick = true;
      if (didDraw) {
        actions.finishMarqueeGroup();
      } else {
        // Pure click on empty → keep deselected
        hideMarquee();
        state._marquee = null;
        state.selected = new Set();
        renderSelectionOnly();
      }
      return;
    }
    if (!drag) return;
    const { el, leftClick, moved, id } = drag;
    el.classList.remove("dragging");
    if (leftClick && !moved) {
      actions.select(id);
    } else if (moved) {
      suppressClick = true;
    }
    drag = null;
  }

  boardEl.addEventListener("pointerup", endDrag);
  boardEl.addEventListener("pointercancel", endDrag);

  async function toggleCam() {
    state.camOn = !state.camOn;
    const wrap = document.getElementById("cam-wrap");
    wrap.classList.toggle("on", state.camOn);
    if (state.camOn && window.Gestures) {
      try {
        await Gestures.start();
      } catch (err) {
        state.camOn = false;
        wrap.classList.remove("on");
        pulseCue("Không mở được camera — dùng chuột");
      }
    } else if (window.Gestures) {
      Gestures.stop();
    }
    render();
  }

  window.hitActionAt = function (clientX, clientY) {
    const el = document.elementFromPoint(clientX, clientY);
    if (!el) return;
    const btn = el.closest("[data-act]");
    if (btn) {
      onAction(btn.getAttribute("data-act"), btn.getAttribute("data-arg"));
      return;
    }
    const block = el.closest(".block");
    if (block) actions.select(block.getAttribute("data-id"));
  };

  loadCurrentStep(true);
})();
