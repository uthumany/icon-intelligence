#!/usr/bin/env node
/**
 * Icon Intelligence - icon discovery and management
 *
 * Main entry point for the icon-intelligence package.
 * Provides a comprehensive API for searching, filtering, and exporting
 * icons from multiple sources and formats.
 *
 * All records conform to the unified schema v2 produced by the
 * normalization pipeline (icons/normalized/database.json).
 *
 * @module icon-intelligence
 */

'use strict';

const path = require('path');
const loader = require('./lib/loader');
const searcher = require('./lib/search');
const stats = require('./lib/stats');

/**
 * @private Validate that a numeric option is a non-negative integer.
 * @throws {TypeError} when value is not a number, or an integer
 * @throws {RangeError} when value is negative
 */
function validateCount(name, value, min = 0) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new TypeError(`${name} must be a finite number, got ${typeof value}`);
  }
  if (!Number.isInteger(value)) {
    throw new TypeError(`${name} must be an integer, got ${value}`);
  }
  if (value < min) {
    throw new RangeError(`${name} must be >= ${min}, got ${value}`);
  }
}

/**
 * @private Unbiased in-place Fisher-Yates shuffle.
 * The previous `sort(() => Math.random() - 0.5)` implementation produced a
 * biased distribution (elements near their original positions are
 * over-represented).
 */
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Get all icons from the database
 * @returns {Array} Array of icon objects
 */
function getAll() {
  return loader.loadAll();
}

/**
 * Search icons by query with fuzzy matching
 * @param {string} query - Search query
 * @param {Object} options - Search options
 * @param {string} [options.category] - Filter by category
 * @param {string} [options.style] - Filter by style (outline, filled, duotone, flat, multicolor, ...)
 * @param {string} [options.source] - Filter by source/pack
 * @param {string} [options.tag] - Filter by tag
 * @param {number} [options.limit=20] - Max results to return
 * @param {number} [options.offset=0] - Pagination offset
 * @returns {Object} Search results with metadata
 */
function search(query, options = {}) {
  const icons = loader.loadAll();
  if (options.limit !== undefined) validateCount('limit', options.limit, 0);
  if (options.offset !== undefined) validateCount('offset', options.offset, 0);
  return searcher.search(icons, query, options);
}

/**
 * Filter icons by category
 * @param {string} category - Category name
 * @returns {Array} Filtered icons
 */
function filterByCategory(category) {
  const icons = loader.loadAll();
  return icons.filter(icon =>
    icon.category && icon.category.toLowerCase() === category.toLowerCase(),
  );
}

/**
 * Filter icons by style
 * @param {string} style - Style name (outline, filled, duotone, flat, multicolor, etc.)
 * @returns {Array} Filtered icons
 */
function filterByStyle(style) {
  const icons = loader.loadAll();
  return icons.filter(icon =>
    icon.style && icon.style.toLowerCase() === style.toLowerCase(),
  );
}

/**
 * Filter icons by source pack
 * @param {string} source - Source name (svgrepo, iconarchive, icon-icons)
 * @returns {Array} Filtered icons
 */
function filterBySource(source) {
  const icons = loader.loadAll();
  return icons.filter(icon =>
    icon.source && icon.source.toLowerCase() === source.toLowerCase(),
  );
}

/**
 * Filter icons by tag
 * @param {string} tag - Tag name
 * @returns {Array} Filtered icons
 */
function filterByTag(tag) {
  const icons = loader.loadAll();
  const needle = tag.toLowerCase();
  return icons.filter(icon =>
    Array.isArray(icon.tags) && icon.tags.some(t => t.toLowerCase() === needle),
  );
}

/**
 * Get statistics about the icon database
 * @returns {Object} Statistics object
 */
function getStats() {
  const icons = loader.loadAll();
  return stats.calculate(icons);
}

/**
 * Get random icons from the database
 * @param {number} [count=1] - Number of random icons to return (must be >= 1)
 * @returns {Array} Random icons
 */
function getRandom(count = 1) {
  validateCount('count', count, 1);
  const icons = loader.loadAll();
  return shuffle([...icons]).slice(0, count);
}

/**
 * Get icons by pack name
 * @param {string} pack - Pack name
 * @returns {Array} Icons from specified pack
 */
function getByPack(pack) {
  const icons = loader.loadAll();
  return icons.filter(icon =>
    icon.pack && icon.pack.toLowerCase() === pack.toLowerCase(),
  );
}

/**
 * Get local SVG file path for an icon.
 *
 * Uses the record's normalized relative `local_path` (icons/<path>) so the
 * returned path actually points at a bundled file. Returns null when the
 * icon is not found or has no local file (remote-only PNG entries).
 *
 * @param {string} name - Icon name
 * @returns {string|null} Path to icon file or null if not found
 */
function getSvgPath(name) {
  const icons = loader.loadAll();
  const icon = icons.find(i =>
    i.name && i.name.toLowerCase() === name.toLowerCase(),
  );

  if (!icon) return null;
  if (!icon.local_path) return null;

  return path.join(loader.getIconsDir(), icon.local_path);
}

/**
 * List all unique categories
 * @returns {Array} Sorted array of category names
 */
function listCategories() {
  const icons = loader.loadAll();
  const categories = new Set();
  icons.forEach(icon => {
    if (icon.category) categories.add(icon.category);
  });
  return Array.from(categories).sort();
}

/**
 * List all unique styles
 * @returns {Array} Sorted array of style names
 */
function listStyles() {
  const icons = loader.loadAll();
  const styles = new Set();
  icons.forEach(icon => {
    if (icon.style) styles.add(icon.style);
  });
  return Array.from(styles).sort();
}

/**
 * List all unique sources
 * @returns {Array} Sorted array of source names
 */
function listSources() {
  const icons = loader.loadAll();
  const sources = new Set();
  icons.forEach(icon => {
    if (icon.source) sources.add(icon.source);
  });
  return Array.from(sources).sort();
}

/**
 * List all unique packs/sources (legacy alias kept for backward compatibility)
 * @returns {Array} Sorted array of source names
 */
function listPacks() {
  return listSources();
}

// Export public API
module.exports = {
  search,
  filterByCategory,
  filterByStyle,
  filterBySource,
  filterByTag,
  getAll,
  getStats,
  getRandom,
  getByPack,
  getSvgPath,
  listCategories,
  listStyles,
  listSources,
  listPacks,
};
