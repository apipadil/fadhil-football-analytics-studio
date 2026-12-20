// Shared lazy loader + in-memory cache for SkillCorner Open Data (A-League 2024/25)

let SKILLCORNER_CACHE = null;
let INFLIGHT_PROMISE = null;

export function buildSkillCornerUrl() {
  const rawBase = import.meta.env.BASE_URL || './';
  const baseUrl = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  return `${baseUrl}data/skillcorner/aleague_2024_2025.json`;
}

export function getCachedSkillCornerData() {
  return SKILLCORNER_CACHE;
}

export async function fetchSkillCornerData(signal) {
  if (SKILLCORNER_CACHE) return SKILLCORNER_CACHE;

  if (!INFLIGHT_PROMISE) {
    INFLIGHT_PROMISE = fetch(buildSkillCornerUrl(), { signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((payload) => {
        if (!Array.isArray(payload?.players) || payload.players.length === 0) {
          throw new Error('Invalid SkillCorner dataset payload');
        }
        SKILLCORNER_CACHE = payload;
        return payload;
      })
      .finally(() => {
        INFLIGHT_PROMISE = null;
      });
  }

  return INFLIGHT_PROMISE;
}
