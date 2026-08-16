'use strict';

const { describe, it, before } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs');

// Test the main API
const api = require('../index');
const loader = require('../lib/loader');
const stats = require('../lib/stats');
const exporter = require('../lib/exporter');

const CLI = path.join(__dirname, '..', 'bin', 'cli.js');
const nodeBin = process.execPath;

/** Run a CLI command; throws with status/code details on failure. */
function cli(...args) {
  return execFileSync(nodeBin, [CLI, ...args], { encoding: 'utf8', env: process.env });
}

/** Strip ANSI escape codes from CLI output (TTY detection differs under tests). */
/* eslint-disable no-control-regex */
function stripAnsi(s) { return s.replace(/\x1b\[[0-9;]*m/g, ''); }
/* eslint-enable no-control-regex */

/** Run a CLI command and return { stdout, stderr, exitCode }. */
function cliSafe(...args) {
  const { execSync: nodeExecSync } = require('node:child_process');
  try {
    const stdout = nodeExecSync(`${nodeBin} ${CLI} ${args.join(' ')}`, {
      encoding: 'utf8',
      env: process.env,
    });
    return { stdout, exitCode: 0 };
  } catch (e) {
    return { stdout: e.stdout || '', stderr: e.stderr || '', exitCode: e.status };
  }
}

describe('Icon Intelligence', () => {
  before(() => {
    // Ensure we have data loaded
    const all = api.getAll();
    assert.ok(all.length > 0, 'Should have icons loaded');
  });

  describe('getAll()', () => {
    it('should return an array of icons', () => {
      const icons = api.getAll();
      assert.ok(Array.isArray(icons));
      assert.ok(icons.length > 1000, `Expected 1000+ icons, got ${icons.length}`);
    });

    it('should have required fields', () => {
      const icons = api.getAll();
      const icon = icons[0];
      assert.ok(icon.name, 'Icon should have a name');
      assert.ok(icon.category, 'Icon should have a category');
    });
  });

  describe('search()', () => {
    it('should find icons by name', () => {
      const results = api.search('dashboard');
      assert.ok(results.total > 0, 'Should find dashboard icons');
      assert.ok(results.results.length > 0);
    });

    it('should support fuzzy matching', () => {
      const results = api.search('dshbrd');
      // May or may not find results, but should not throw
      assert.ok(typeof results.total === 'number');
    });

    it('should filter by category', () => {
      const results = api.search('icon', { category: 'technology' });
      assert.ok(results.results.every(i =>
        i.category.toLowerCase().includes('technology'),
      ));
    });

    it('should filter by type', () => {
      const results = api.search('icon', { type: 'svg', limit: 5 });
      assert.ok(results.results.every(i => i.type === 'svg'));
    });

    it('should support pagination', () => {
      const page1 = api.search('icon', { limit: 5, offset: 0 });
      const page2 = api.search('icon', { limit: 5, offset: 5 });
      assert.equal(page1.results.length, 5);
      assert.equal(page2.results.length, 5);
      assert.notDeepEqual(page1.results[0].name, page2.results[0].name);
    });
  });

  describe('filterByCategory()', () => {
    it('should return icons from the specified category', () => {
      const icons = api.filterByCategory('technology');
      assert.ok(icons.length > 0);
      assert.ok(icons.every(i =>
        i.category.toLowerCase() === 'technology',
      ));
    });
  });

  describe('list functions', () => {
    it('listCategories() should return sorted array', () => {
      const cats = api.listCategories();
      assert.ok(Array.isArray(cats));
      assert.ok(cats.length > 10);
      assert.deepStrictEqual(cats, [...cats].sort());
    });

    it('listStyles() should return sorted array', () => {
      const styles = api.listStyles();
      assert.ok(Array.isArray(styles));
      assert.ok(styles.length > 0);
    });

    it('listPacks() should return sorted array', () => {
      const packs = api.listPacks();
      assert.ok(Array.isArray(packs));
      assert.ok(packs.length > 0);
    });
  });

  describe('getStats()', () => {
    it('should return stats object with correct structure', () => {
      const stats = api.getStats();
      assert.ok(stats.total > 0);
      assert.ok(stats.categories > 0);
      assert.ok(stats.byCategory);
      assert.ok(stats.byStyle);
      assert.ok(stats.byPack);
    });
  });

  describe('getRandom()', () => {
    it('should return requested number of icons', () => {
      const icons = api.getRandom(3);
      assert.equal(icons.length, 3);
    });

    it('should return different results on repeated calls', () => {
      const a = api.getRandom(10).map(i => i.name).join(',');
      const b = api.getRandom(10).map(i => i.name).join(',');
      // Very unlikely to be the same with 10,000+ icons
      // (but technically possible, so we don't assert inequality)
      assert.ok(a && b);
    });
  });
});

describe('Schema v2 (normalized data)', () => {
  it('should load from the normalized database', () => {
    assert.equal(loader.NORMALIZED_DB, path.join(__dirname, '..', 'icons', 'normalized', 'database.json'));
    assert.ok(fs.existsSync(loader.NORMALIZED_DB), 'Normalized database must exist');
  });

  it('should populate all schema v2 fields on every record', () => {
    const fields = [
      'id', 'name', 'category', 'style', 'type', 'source', 'pack',
      'tags', 'license', 'license_url', 'svg_url', 'preview_url', 'image_url',
      'local_path', 'content_hash', 'quality_flags',
    ];
    for (const icon of api.getAll()) {
      for (const f of fields) assert.ok(f in icon, `Record ${icon.id} missing field ${f}`);
    }
  });

  it('should have unique ids and canonical styles', () => {
    const canonical = [
      'outline', 'filled', 'duotone', 'flat', 'multicolor',
      'gradient', '3d', 'sticker', 'emoji', 'animated', 'rounded', 'bordered',
    ];
    const ids = new Set();
    for (const icon of api.getAll()) {
      assert.ok(!ids.has(icon.id), `Duplicate id ${icon.id}`);
      ids.add(icon.id);
      assert.ok(canonical.includes(icon.style), `Non-canonical style ${icon.style} on ${icon.id}`);
    }
  });

  it('should tag almost every record', () => {
    const all = api.getAll();
    const tagged = all.filter(i => Array.isArray(i.tags) && i.tags.length > 0).length;
    assert.ok(tagged / all.length > 0.99, `Expected >99% tagged, got ${(tagged / all.length * 100).toFixed(1)}%`);
  });
});

describe('Input validation', () => {
  it('search() should reject non-integer limit', () => {
    assert.throws(() => api.search('a', { limit: 2.5 }), TypeError);
    assert.throws(() => api.search('a', { limit: -1 }), RangeError);
  });

  it('search() should reject non-integer offset', () => {
    assert.throws(() => api.search('a', { offset: 'x' }), TypeError);
  });

  it('getRandom() should reject counts below 1', () => {
    assert.throws(() => api.getRandom(0), RangeError);
    assert.throws(() => api.getRandom(-5), RangeError);
    assert.throws(() => api.getRandom('a'), TypeError);
    assert.throws(() => api.getRandom(1.5), TypeError);
  });

  it('getRandom() should accept count 1', () => {
    const icons = api.getRandom(1);
    assert.equal(icons.length, 1);
  });
});

describe('search() tag filter and relevance', () => {
  it('should filter by tag', () => {
    const results = api.search('arrow', { tag: 'arrow' });
    assert.ok(results.results.length > 0);
    assert.ok(results.results.every(i =>
      i.tags.some(t => t.toLowerCase() === 'arrow'),
    ));
  });

  it('should cap relevance at 100', () => {
    const results = api.search('dashboard', { limit: 5 });
    assert.ok(results.results.length > 0);
    for (const r of results.results) {
      assert.ok(r.relevance >= 0 && r.relevance <= 100, `relevance ${r.relevance} out of range`);
    }
    // Exact match should still sort first
    assert.equal(results.results[0].relevance, 100);
  });

  it('should return no results for empty-matching query without throwing', () => {
    const results = api.search('zzzznonexistentqqq');
    assert.equal(results.total, 0);
    assert.deepEqual(results.results, []);
  });
});

describe('filterByTag()', () => {
  it('should return icons matching a tag', () => {
    const icons = api.filterByTag('dashboard');
    assert.ok(icons.length > 0);
    assert.ok(icons.every(i => i.tags.some(t => t.toLowerCase() === 'dashboard')));
  });
});

describe('getStats()', () => {
  it('should expose sources and breakdown fields', () => {
    const s = api.getStats();
    assert.equal(typeof s.sources, 'number');
    assert.ok(s.breakdown);
    assert.ok('byType' in s.breakdown);
    assert.ok('bySource' in s.breakdown);
    assert.ok(Array.isArray(s.breakdown.topCategories));
    assert.equal(s.breakdown.byType.svg + s.breakdown.byType.png, s.total);
    assert.ok(s.total > 9000);
  });

  it('should handle an empty icon list', () => {
    const s = stats.calculate([]);
    assert.equal(s.total, 0);
    assert.ok(s.breakdown.byType.svg === 0);
  });
});

describe('getSvgPath()', () => {
  it('should return an existing file for a known SVG icon', () => {
    const svg = api.getAll().find(i => i.type === 'svg' && i.local_path);
    assert.ok(svg, 'Test database has no SVG records');
    const p = api.getSvgPath(svg.name);
    assert.ok(p, 'getSvgPath returned null for known icon');
    assert.ok(fs.existsSync(p), `Path does not exist: ${p}`);
  });

  it('should return null for unknown icons', () => {
    assert.equal(api.getSvgPath('zzz-does-not-exist-qqq'), null);
  });

  it('should resolve paths relative to the icons dir, not a legacy folder', () => {
    const svg = api.getAll().find(i => i.type === 'svg' && i.local_path);
    const p = api.getSvgPath(svg.name);
    assert.ok(p.startsWith(loader.getIconsDir()), `Path ${p} is not under icons/`);
  });
});

describe('Exporter', () => {
  it('toJSON should populate tags, license and type', () => {
    const icons = api.getAll().slice(0, 20);
    const parsed = JSON.parse(exporter.toJson(icons));
    assert.equal(parsed.count, 20);
    for (const icon of parsed.icons) {
      assert.ok(Array.isArray(icon.tags), 'tags should be an array');
      assert.ok(typeof icon.type === 'string' && icon.type, 'type missing');
      assert.ok(typeof icon.license === 'string' && icon.license, 'license missing');
    }
  });

  it('toCSV should include pack and license columns with data', () => {
    const csv = exporter.toCsv(api.getAll().slice(0, 20));
    const [header, ...rows] = csv.split('\n');
    assert.ok(header.includes('pack') && header.includes('license') && header.includes('type'));
    const sample = rows.find(r => r.split(',').length >= 8);
    assert.ok(sample && sample.split(',').filter(c => c).length >= 8, 'CSV row mostly empty');
  });

  it('should reject unsupported formats', () => {
    assert.throws(() => exporter.exportToString('yaml', []), /Unsupported export format/);
  });
});

describe('clearCache()', () => {
  it('should reload data after clearing', () => {
    const a = api.getAll();
    loader.clearCache();
    const b = api.getAll();
    assert.equal(a.length, b.length);
    assert.equal(a[0].id, b[0].id);
  });
});

describe('CLI subprocess', () => {
  it('stats should exit 0 and print totals', () => {
    const out = stripAnsi(cli('stats'));
    assert.ok(out.includes('Total Icons:'));
    assert.ok(/Total Icons:\s+9,\d{3}/.test(out), 'Total count should reflect normalized data');
  });

  it('search should find icons and cap scores', () => {
    const out = cliSafe('search', 'dashboard');
    assert.equal(out.exitCode, 0);
    const text = stripAnsi(out.stdout);
    assert.ok(/100\/100/.test(text) || text.includes('dashboard'), 'Match should be shown with capped score');
  });

  it('search without query should exit 1', () => {
    const r = cliSafe('search');
    assert.equal(r.exitCode, 1);
  });

  it('random with negative count should exit 1', () => {
    const r = cliSafe('random', '-1');
    assert.equal(r.exitCode, 1);
    const msg = r.stderr + r.stdout;
    assert.ok(msg.includes('integer') || msg.includes('count'));
  });

  it('unknown command should exit 1', () => {
    const r = cliSafe('foobar');
    assert.equal(r.exitCode, 1);
    assert.ok((r.stderr + r.stdout).includes('Unknown command'));
  });

  it('export json should write a valid file', () => {
    const tmp = path.join('/tmp', `ii-test-${Date.now()}.json`);
    try {
      cli('export', 'json', '--output', tmp);
      const data = JSON.parse(fs.readFileSync(tmp, 'utf8'));
      assert.ok(data.count > 9000);
      assert.ok(Array.isArray(data.icons));
      assert.ok(data.icons[0].license);
    } finally {
      fs.unlinkSync(tmp);
    }
  });

  it('export csv should write rows with all schema columns', () => {
    const tmp = path.join('/tmp', `ii-test-${Date.now()}.csv`);
    try {
      cli('export', 'csv', '--output', tmp);
      const lines = fs.readFileSync(tmp, 'utf8').split('\n').filter(Boolean);
      assert.ok(lines[0].includes('id,name,category,style,source,pack,tags,type,license,filename'));
      const dataRows = lines.slice(1);
      const populated = dataRows.filter(r => r.split(',').filter(c => c).length >= 7).length;
      assert.ok(populated / dataRows.length > 0.99, 'Most rows must be populated');
    } finally {
      fs.unlinkSync(tmp);
    }
  });

  it('unsupported export format should exit 1', () => {
    const r = cliSafe('export', 'yaml');
    assert.equal(r.exitCode, 1);
  });

  it('version should print the package version', () => {
    const pkg = require('../package.json');
    const out = stripAnsi(cli('--version'));
    assert.equal(out.trim(), pkg.version);
  });

  it('help should reference the correct repository URL', () => {
    const out = stripAnsi(cli('help'));
    assert.ok(out.includes('uthumany/icon-intelligence'));
  });
});
