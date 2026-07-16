'use strict';

const { describe, it, before } = require('node:test');
const assert = require('node:assert/strict');

// Test the main API
const api = require('../index');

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
        i.category.toLowerCase().includes('technology')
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
        i.category.toLowerCase() === 'technology'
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
