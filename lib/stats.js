/**
 * Statistics Calculator
 *
 * Calculates comprehensive statistics about the icon database
 * including counts, distributions, and metadata.
 *
 * @module icon-intelligence/lib/stats
 */

'use strict';

/**
 * Count occurrences in an array
 * @param {Array} items - Items to count
 * @returns {Object} Count map
 */
function countBy(items) {
  const counts = {};
  for (const item of items) {
    if (item) {
      counts[item] = (counts[item] || 0) + 1;
    }
  }
  return counts;
}

/**
 * Calculate statistics for the icon database
 * @param {Array} icons - Array of icon objects
 * @returns {Object} Statistics object
 */
function calculate(icons) {
  if (!Array.isArray(icons) || icons.length === 0) {
    return {
      total: 0,
      categories: 0,
      styles: 0,
      packs: 0,
      byCategory: {},
      byStyle: {},
      byPack: {},
      byFormat: {},
      topTags: [],
      withTags: 0,
      withDescription: 0,
      avgTagsPerIcon: 0
    };
  }

  // Collect all values
  const categories = icons.map(i => i.category).filter(Boolean);
  const styles = icons.map(i => i.style).filter(Boolean);
  const sources = icons.map(i => i.source).filter(Boolean);
  const formats = icons.map(i => i.format).filter(Boolean);

  // Count by each dimension
  const byCategory = countBy(categories);
  const byStyle = countBy(styles);
  const byPack = countBy(sources);
  const byFormat = countBy(formats);

  // Tag analysis
  const allTags = [];
  let withTags = 0;
  let withDescription = 0;

  for (const icon of icons) {
    if (icon.tags && Array.isArray(icon.tags) && icon.tags.length > 0) {
      withTags++;
      allTags.push(...icon.tags);
    }
    if (icon.description && icon.description.trim()) {
      withDescription++;
    }
  }

  const tagCounts = countBy(allTags);
  const topTags = Object.entries(tagCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 20)
    .map(([tag, count]) => ({ tag, count }));

  // Unique counts
  const uniqueCategories = new Set(categories);
  const uniqueStyles = new Set(styles);
  const uniquePacks = new Set(sources);

  return {
    total: icons.length,
    categories: uniqueCategories.size,
    styles: uniqueStyles.size,
    packs: uniquePacks.size,

    byCategory,
    byStyle,
    byPack,
    byFormat,

    topTags,
    withTags,
    withDescription,
    avgTagsPerIcon: icons.length > 0
      ? Math.round((allTags.length / icons.length) * 10) / 10
      : 0,

    categoryList: Array.from(uniqueCategories).sort(),
    styleList: Array.from(uniqueStyles).sort(),
    packList: Array.from(uniquePacks).sort()
  };
}

/**
 * Get summary statistics as formatted text
 * @param {Array} icons - Array of icon objects
 * @returns {string} Formatted statistics
 */
function formatSummary(icons) {
  const stats = calculate(icons);

  let output = `Icon Database Statistics\n`;
  output += `${'='.repeat(40)}\n\n`;
  output += `Total Icons:     ${stats.total}\n`;
  output += `Categories:      ${stats.categories}\n`;
  output += `Styles:          ${stats.styles}\n`;
  output += `Icon Packs:      ${stats.packs}\n\n`;

  if (Object.keys(stats.byCategory).length > 0) {
    output += `Icons by Category:\n`;
    for (const [cat, count] of Object.entries(stats.byCategory).sort(([, a], [, b]) => b - a)) {
      output += `  ${cat}: ${count}\n`;
    }
    output += `\n`;
  }

  if (Object.keys(stats.byPack).length > 0) {
    output += `Icons by Pack:\n`;
    for (const [pack, count] of Object.entries(stats.byPack).sort(([, a], [, b]) => b - a)) {
      output += `  ${pack}: ${count}\n`;
    }
    output += `\n`;
  }

  if (stats.topTags.length > 0) {
    output += `Top Tags:\n`;
    for (const { tag, count } of stats.topTags.slice(0, 10)) {
      output += `  ${tag}: ${count}\n`;
    }
  }

  return output;
}

// Export public API
module.exports = {
  calculate,
  formatSummary,
  countBy
};
