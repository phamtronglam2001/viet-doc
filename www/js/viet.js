/** Vietnamese tone + case helpers (view/domain shared). */
(function (global) {
  const TONES = ["ngang", "sac", "huyen", "hoi", "nga", "nang"];

  const VOWEL_TONES = {
    a: ["a", "á", "à", "ả", "ã", "ạ"],
    ă: ["ă", "ắ", "ằ", "ẳ", "ẵ", "ặ"],
    â: ["â", "ấ", "ầ", "ẩ", "ẫ", "ậ"],
    e: ["e", "é", "è", "ẻ", "ẽ", "ẹ"],
    ê: ["ê", "ế", "ề", "ể", "ễ", "ệ"],
    i: ["i", "í", "ì", "ỉ", "ĩ", "ị"],
    o: ["o", "ó", "ò", "ỏ", "õ", "ọ"],
    ô: ["ô", "ố", "ồ", "ổ", "ỗ", "ộ"],
    ơ: ["ơ", "ớ", "ờ", "ở", "ỡ", "ợ"],
    u: ["u", "ú", "ù", "ủ", "ũ", "ụ"],
    ư: ["ư", "ứ", "ừ", "ử", "ữ", "ự"],
    y: ["y", "ý", "ỳ", "ỷ", "ỹ", "ỵ"]
  };

  const CHAR_TO_BASE_TONE = {};
  Object.keys(VOWEL_TONES).forEach((base) => {
    VOWEL_TONES[base].forEach((ch, i) => {
      CHAR_TO_BASE_TONE[ch] = { base, tone: TONES[i] };
      CHAR_TO_BASE_TONE[ch.toUpperCase()] = {
        base: base.toUpperCase(),
        tone: TONES[i]
      };
    });
  });

  function toneIndex(toneId) {
    const i = TONES.indexOf(toneId);
    return i < 0 ? 0 : i;
  }

  function normalizeChar(ch) {
    const info = CHAR_TO_BASE_TONE[ch];
    if (info) return info;
    const lower = ch.toLowerCase();
    if (VOWEL_TONES[lower]) {
      return { base: ch === ch.toUpperCase() ? lower.toUpperCase() : lower, tone: "ngang" };
    }
    return { base: ch, tone: "ngang" };
  }

  /** Strip all tones from a string; keep vowel quality (ăâêôơư). */
  function stripTones(text) {
    return Array.from(text)
      .map((ch) => {
        const info = CHAR_TO_BASE_TONE[ch];
        if (!info) return ch;
        const isUpper = ch !== ch.toLowerCase();
        const b = info.base.toLowerCase();
        return isUpper ? b.toUpperCase() : b;
      })
      .join("");
  }

  /** Detect dominant tone in text (last non-ngang wins). */
  function detectTone(text) {
    let tone = "ngang";
    for (const ch of text) {
      const info = CHAR_TO_BASE_TONE[ch];
      if (info && info.tone !== "ngang") tone = info.tone;
    }
    return tone;
  }

  /**
   * Apply tone to the main vowel of a syllable/chunk.
   * Heuristic: prefer marked vowel quality; else last vowel; special oa/oe/uy.
   */
  function applyTone(text, toneId) {
    const chars = Array.from(stripTones(text));
    if (!chars.length) return text;
    const ti = toneIndex(toneId);

    const isVowel = (c) => {
      const L = c.toLowerCase();
      return !!VOWEL_TONES[L];
    };

    let idx = -1;
    const lower = chars.map((c) => c.toLowerCase()).join("");

    // Priority: ê ô ơ ư â ă already in string
    const priority = ["ê", "ô", "ơ", "ư", "â", "ă"];
    for (const p of priority) {
      const i = lower.indexOf(p);
      if (i >= 0) {
        idx = i;
        break;
      }
    }

    if (idx < 0) {
      // uyê / uyên → ê already handled; oa/oe/uy → second vowel often takes tone
      if (/o[ae]/.test(lower) || /u[ya]/.test(lower) || /ư[ơa]/.test(lower)) {
        for (let i = chars.length - 1; i >= 0; i--) {
          if (isVowel(chars[i])) {
            idx = i;
            break;
          }
        }
      }
    }

    if (idx < 0) {
      for (let i = chars.length - 1; i >= 0; i--) {
        if (isVowel(chars[i])) {
          idx = i;
          break;
        }
      }
    }

    if (idx < 0) return chars.join("");

    const ch = chars[idx];
    const upper = ch !== ch.toLowerCase();
    const base = ch.toLowerCase();
    const forms = VOWEL_TONES[base];
    if (!forms) return chars.join("");
    chars[idx] = upper ? forms[ti].toUpperCase() : forms[ti];
    return chars.join("");
  }

  function toLowerViet(text) {
    return text.toLocaleLowerCase("vi-VN");
  }

  function toUpperViet(text) {
    return text.toLocaleUpperCase("vi-VN");
  }

  function capitalizeFirst(text) {
    const chars = Array.from(text);
    if (!chars.length) return text;
    chars[0] = toUpperViet(chars[0]);
    for (let i = 1; i < chars.length; i++) {
      chars[i] = toLowerViet(chars[i]);
    }
    return chars.join("");
  }

  /**
   * caseMode: 'lower' | 'upper' | 'camel'
   * wordStart: capitalize if camel
   */
  function applyCase(text, caseMode, wordStart) {
    if (caseMode === "upper") return toUpperViet(text);
    if (caseMode === "camel" && wordStart) return capitalizeFirst(text);
    return toLowerViet(text);
  }

  /** Full display from base + tone + case. */
  function displayText(base, tone, caseMode, wordStart) {
    const toned = applyTone(base, tone || "ngang");
    return applyCase(toned, caseMode || "lower", !!wordStart);
  }

  /** Parse a spawn string into { base, tone }. */
  function parseSpawn(text) {
    const tone = detectTone(text);
    const base = stripTones(text);
    return { base, tone };
  }

  global.Viet = {
    TONES,
    TONE_LABELS: {
      ngang: "ngang",
      sac: "sắc",
      huyen: "huyền",
      hoi: "hỏi",
      nga: "ngã",
      nang: "nặng"
    },
    stripTones,
    detectTone,
    applyTone,
    applyCase,
    displayText,
    parseSpawn,
    toLowerViet,
    toUpperViet
  };
})(window);
