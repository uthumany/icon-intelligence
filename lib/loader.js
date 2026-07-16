'use strict';

const fs = require('fs');
const path = require('path');

let _cache = null;

/**
 * Load all icon databases (PNG + SVG) with caching
 * @returns {Array} Unified icon array
 */
function loadAll() {
  if (_cache) return _cache;

  const iconsDir = path.join(__dirname, '..', 'icons');
  const allIcons = [];

  // Load PNG icons database
  try {
    const pngDb = JSON.parse(fs.readFileSync(path.join(iconsDir, 'icons-database.json'), 'utf8'));
    for (const icon of pngDb) {
      allIcons.push({
        name: icon.name || '',
        category: icon.category || 'uncategorized',
        pack: icon.pack || '',
        preview_url: icon.preview_url || '',
        image_url: icon.image_url || icon.preview_url || '',
        source: icon.source || 'unknown',
        type: 'png',
        style: 'png',
      });
    }
  } catch (e) {
    // PNG database not found — skip
  }

  // Load SVG icons database
  try {
    const svgDb = JSON.parse(fs.readFileSync(path.join(iconsDir, 'svgrepo-database.json'), 'utf8'));
    for (const icon of svgDb) {
      allIcons.push({
        name: icon.name || '',
        category: icon.category || 'uncategorized',
        pack: icon.collection || '',
        preview_url: icon.svg_url || '',
        image_url: icon.svg_url || '',
        local_path: icon.local_path || '',
        source: 'svgrepo',
        type: 'svg',
        style: icon.style || 'multicolor',
      });
    }
  } catch (e) {
    // SVG database not found — skip
  }

  _cache = allIcons;
  return _cache;
}

/**
 * Clear the in-memory cache (useful for testing)
 */
function clearCache() {
  _cache = null;
}

/**
 * Get the path to SVG files directory
 * @returns {string} Absolute path to svg_files/
 */
function getSvgDir() {
  return path.join(__dirname, '..', 'icons', 'svg_files');
}

module.exports = { loadAll, clearCache, getSvgDir };
