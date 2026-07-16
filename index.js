#!/usr/bin/env node
/**
 * Icon Intelligence - AI-powered icon discovery and management
 *
 * Main entry point for the icon-intelligence package.
 * Provides a comprehensive API for searching, filtering, and exporting
 * icons from multiple sources and formats.
 *
 * @module icon-intelligence
 */

'use strict';

const loader = require('./lib/loader');
const searcher = require('./lib/search');
const stats = require('./lib/stats');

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
 * @param {string} [options.style] - Filter by style
 * @param {string} [options.source] - Filter by source/pack
 * @param {number} [options.limit=20] - Max results to return
 * @param {number} [options.offset=0] - Pagination offset
 * @returns {Object} Search results with metadata
 */
function search(query, options = {}) {
  const icons = loader.loadAll();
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
    icon.category && icon.category.toLowerCase() === category.toLowerCase()
  );
}

/**
 * Filter icons by style
 * @param {string} style - Style name (outline, solid, filled, etc.)
 * @returns {Array} Filtered icons
 */
function filterByStyle(style) {
  const icons = loader.loadAll();
  return icons.filter(icon =>
    icon.style && icon.style.toLowerCase() === style.toLowerCase()
  );
}

/**
 * Filter icons by source pack
 * @param {string} source - Source name (heroicons, lucide, etc.)
 * @returns {Array} Filtered icons
 */
function filterBySource(source) {
  const icons = loader.loadAll();
  return icons.filter(icon =>
    icon.source && icon.source.toLowerCase() === source.toLowerCase()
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
 * @param {number} [count=1] - Number of random icons to return
 * @returns {Array} Random icons
 */
function getRandom(count = 1) {
  const icons = loader.loadAll();
  const shuffled = [...icons].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

/**
 * Get icons by pack name
 * @param {string} pack - Pack name (heroicons, lucide, etc.)
 * @returns {Array} Icons from specified pack
 */
function getByPack(pack) {
  return filterBySource(pack);
}

/**
 * Get local SVG file path for an icon
 * @param {string} name - Icon name
 * @returns {string|null} Path to SVG file or null if not found
 */
function getSvgPath(name) {
  const icons = loader.loadAll();
  const icon = icons.find(i =>
    i.name && i.name.toLowerCase() === name.toLowerCase()
  );

  if (!icon) {
    return null;
  }

  const path = require('path');
  const iconDir = path.join(__dirname, 'icons', 'svg');

  if (icon.filename) {
    return path.join(iconDir, icon.filename);
  }

  return path.join(iconDir, `${name}.svg`);
}

/**
 * List all unique categories
 * @returns {Array} Sorted array of category names
 */
function listCategories() {
  const icons = loader.loadAll();
  const categories = new Set();
  icons.forEach(icon => {
    if (icon.category) {
      categories.add(icon.category);
    }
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
    if (icon.style) {
      styles.add(icon.style);
    }
  });
  return Array.from(styles).sort();
}

/**
 * List all unique packs/sources
 * @returns {Array} Sorted array of pack names
 */
function listPacks() {
  const icons = loader.loadAll();
  const packs = new Set();
  icons.forEach(icon => {
    if (icon.source) {
      packs.add(icon.source);
    }
  });
  return Array.from(packs).sort();
}

// Export public API
module.exports = {
  search,
  filterByCategory,
  filterByStyle,
  filterBySource,
  getAll,
  getStats,
  getRandom,
  getByPack,
  getSvgPath,
  listCategories,
  listStyles,
  listPacks
};
