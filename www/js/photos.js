/** On-demand Google CSE image search (5 results) + localStorage cache. */
(function (global) {
  const CACHE_PREFIX = "viet-doc-photos:";

  function getConfig() {
    const c = global.VIET_DOC_CONFIG || {};
    return {
      apiKey: (c.apiKey || "").trim(),
      cx: (c.cx || "").trim()
    };
  }

  function cacheKey(query) {
    return CACHE_PREFIX + query.toLowerCase().trim();
  }

  function readCache(query) {
    try {
      const raw = localStorage.getItem(cacheKey(query));
      if (!raw) return null;
      const data = JSON.parse(raw);
      return Array.isArray(data) ? data : null;
    } catch (_) {
      return null;
    }
  }

  function writeCache(query, urls) {
    try {
      localStorage.setItem(cacheKey(query), JSON.stringify(urls));
    } catch (_) {}
  }

  /**
   * @param {string} query
   * @param {{ force?: boolean }} opts
   * @returns {Promise<{ urls: string[], fromCache: boolean, error?: string }>}
   */
  async function fetchPhotos(query, opts) {
    const q = (query || "").trim();
    if (!q) return { urls: [], fromCache: false, error: "Chưa có từ để tìm ảnh." };

    if (!opts || !opts.force) {
      const cached = readCache(q);
      if (cached && cached.length) {
        return { urls: cached.slice(0, 5), fromCache: true };
      }
    }

    const { apiKey, cx } = getConfig();
    if (!apiKey || !cx) {
      return {
        urls: [],
        fromCache: false,
        error:
          "Chưa cấu hình Google CSE. Sao chép www/js/config.example.js → config.js và điền apiKey + cx (xem README)."
      };
    }

    const url =
      "https://www.googleapis.com/customsearch/v1?" +
      new URLSearchParams({
        key: apiKey,
        cx: cx,
        q: q,
        searchType: "image",
        num: "5",
        safe: "active"
      });

    try {
      const res = await fetch(url);
      if (!res.ok) {
        const body = await res.text();
        return {
          urls: [],
          fromCache: false,
          error: "Lỗi API (" + res.status + "). Kiểm tra key/cx. " + body.slice(0, 120)
        };
      }
      const data = await res.json();
      const urls = (data.items || [])
        .map((it) => it.link || (it.image && it.image.thumbnailLink))
        .filter(Boolean)
        .slice(0, 5);
      writeCache(q, urls);
      return { urls, fromCache: false };
    } catch (e) {
      return {
        urls: [],
        fromCache: false,
        error: "Không tải được ảnh (mạng?). " + (e && e.message ? e.message : "")
      };
    }
  }

  global.Photos = { fetchPhotos, readCache, getConfig };
})(window);
