'use strict';

/**
 * Fuzzy search engine for icon database
 * Implements Levenshtein distance + substring matching + relevance scoring
 */

/**
 * Calculate Levenshtein distance between two strings
 */
function levenshtein(a, b) {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}

/**
 * Score how well a query matches an icon (higher = better)
 */
function scoreMatch(icon, query) {
  const q = query.toLowerCase();
  const name = (icon.name || '').toLowerCase();
  const category = (icon.category || '').toLowerCase();
  const pack = (icon.pack || '').toLowerCase();
  const style = (icon.style || '').toLowerCase();

  let score = 0;

  // Exact name match = highest score
  if (name === q) return 1000;

  // Name starts with query
  if (name.startsWith(q)) score += 500;

  // Name contains query as substring
  if (name.includes(q)) score += 300;

  // Category matches
  if (category.includes(q)) score += 200;

  // Pack/collection matches
  if (pack.includes(q)) score += 100;

  // Style matches
  if (style.includes(q)) score += 50;

  // Word-level matching (e.g. "arrow left" matches "left arrow")
  const queryWords = q.split(/[\s\-_]+/);
  const nameWords = name.split(/[\s\-_]+/);
  for (const qw of queryWords) {
    for (const nw of nameWords) {
      if (nw === qw) score += 150;
      else if (nw.startsWith(qw)) score += 100;
      else if (nw.includes(qw)) score += 50;
    }
  }

  // Fuzzy match (Levenshtein) for typo tolerance
  if (score === 0) {
    const dist = levenshtein(q, name.substring(0, Math.min(name.length, q.length + 3)));
    if (dist <= 2) score += 100 - dist * 30;
    // Also check word-level fuzzy
    for (const nw of nameWords) {
      const wdist = levenshtein(q, nw);
      if (wdist <= 2) score += 80 - wdist * 25;
    }
  }

  return score;
}

/**
 * Search icons with fuzzy matching, filtering, and pagination
 *
 * @param {Array} icons - Full icon array
 * @param {string} query - Search query
 * @param {Object} options
 * @param {string} [options.category] - Filter by category
 * @param {string} [options.style] - Filter by style
 * @param {string} [options.source] - Filter by source
 * @param {string} [options.tag] - Filter by tag
 * @param {string} [options.type] - Filter by type (svg|png)
 * @param {number} [options.limit=20] - Max results
 * @param {number} [options.offset=0] - Pagination offset
 * @returns {Object} { results: Array, total: number, query: string, limit: number, offset: number }
 */
function search(icons, query, options = {}) {
  const {
    category,
    style,
    source,
    tag,
    type,
    limit = 20,
    offset = 0,
  } = options;

  let filtered = icons;

  // Apply filters
  if (category) {
    filtered = filtered.filter(i =>
      i.category && i.category.toLowerCase().includes(category.toLowerCase()),
    );
  }
  if (style) {
    filtered = filtered.filter(i =>
      i.style && i.style.toLowerCase().includes(style.toLowerCase()),
    );
  }
  if (source) {
    filtered = filtered.filter(i =>
      i.source && i.source.toLowerCase().includes(source.toLowerCase()),
    );
  }
  if (type) {
    filtered = filtered.filter(i => i.type === type);
  }
  if (tag) {
    const needle = tag.toLowerCase();
    filtered = filtered.filter(i =>
      Array.isArray(i.tags) && i.tags.some(t => t.toLowerCase() === needle),
    );
  }

  // Score and sort
  const scored = filtered
    .map(icon => ({ ...icon, _score: scoreMatch(icon, query) }))
    .filter(i => i._score > 0)
    .sort((a, b) => b._score - a._score);

  const total = scored.length;
  const results = scored.slice(offset, offset + limit).map(({ _score, ...icon }) => ({
    ...icon,
    // _score tops out at 1000 (exact match) => cap relevance at 100
    relevance: Math.min(100, Math.round(_score / 10)),
  }));

  return { results, total, query, limit, offset };
}

module.exports = { search, scoreMatch, levenshtein };
