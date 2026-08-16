'use strict';

const fs = require('fs');
const path = require('path');

let _cache = null;

/**
 * Location of the canonical normalized icon database.
 *
 * The normalization pipeline (scripts/normalize-data.js) produces a single
 * unified index at icons/normalized/database.json. All library consumers
 * (search, stats, exporter, CLI) read from that index so they all see the
 * same schema v2 fields: id, name, category, style, type, source, pack,
 * tags, license, license_url, svg_url, preview_url, image_url, local_path,
 * content_hash, quality_flags.
 *
 * If the normalized index is missing (e.g. raw repo checkout before the
 * build step), the loader falls back to the legacy raw databases and maps
 * their fields as closely as possible to the v2 shape.
 */
const NORMALIZED_DB = path.join(__dirname, '..', 'icons', 'normalized', 'database.json');

/**
 * Load all icon databases (PNG + SVG) with caching.
 * @returns {Array} Unified icon array (schema v2)
 */
function loadAll() {
  if (_cache) return _cache;

  if (fs.existsSync(NORMALIZED_DB)) {
    _cache = JSON.parse(fs.readFileSync(NORMALIZED_DB, 'utf8'));
    return _cache;
  }
  return (_cache = loadLegacy());
}

/**
 * Fallback loader for the pre-normalization raw databases.
 * Maps legacy fields to the schema v2 shape so consumers keep working.
 */
function loadLegacy() {
  const iconsDir = path.join(__dirname, '..', 'icons');
  const allIcons = [];
  let seq = 0;
  const uid = (prefix) => `${prefix}-${String(++seq).padStart(6, '0')}`;

  try {
    const pngDb = JSON.parse(fs.readFileSync(path.join(iconsDir, 'icons-database.json'), 'utf8'));
    for (const icon of pngDb) {
      allIcons.push({
        id: uid('png'),
        name: icon.name || '',
        category: icon.category || 'uncategorized',
        style: 'multicolor',
        type: 'png',
        source: icon.source || 'unknown',
        pack: icon.pack || '',
        tags: [],
        license: icon.source === 'iconarchive' ? 'mixed-see-pack' : 'mixed-see-pack',
        license_url: icon.source === 'iconarchive' ? 'https://www.iconarchive.com/' : 'https://icon-icons.com/',
        svg_url: '',
        preview_url: icon.preview_url || '',
        image_url: icon.image_url || icon.preview_url || '',
        local_path: '',
        content_hash: null,
        quality_flags: [],
      });
    }
  } catch (e) {
    // PNG database not found — skip
  }

  try {
    const svgDb = JSON.parse(fs.readFileSync(path.join(iconsDir, 'svgrepo-database.json'), 'utf8'));
    for (const icon of svgDb) {
      const localPath = (icon.local_path || '')
        .replace(/^\/opt\/data\/svgrepo\//, '')
        .replace(/^svg_files\//, '');
      allIcons.push({
        id: uid('svg'),
        name: icon.name || '',
        category: icon.category || 'uncategorized',
        style: icon.style || 'multicolor',
        type: 'svg',
        source: 'svgrepo',
        pack: icon.collection || '',
        tags: [],
        license: 'mixed-see-icon',
        license_url: 'https://www.svgrepo.com/page/licensing/',
        svg_url: icon.svg_url || '',
        preview_url: '',
        image_url: icon.svg_url || '',
        local_path: localPath,
        content_hash: null,
        quality_flags: [],
      });
    }
  } catch (e) {
    // SVG database not found — skip
  }

  return allIcons;
}

/**
 * Clear the in-memory cache (useful for testing)
 */
function clearCache() {
  _cache = null;
}

/**
 * Get the path to the icons directory root
 * @returns {string} Absolute path to icons/
 */
function getIconsDir() {
  return path.join(__dirname, '..', 'icons');
}

/**
 * Get the path to SVG files directory
 * @returns {string} Absolute path to svg_files/
 */
function getSvgDir() {
  return path.join(__dirname, '..', 'icons', 'svg_files');
}

module.exports = { loadAll, clearCache, getSvgDir, getIconsDir, NORMALIZED_DB };
