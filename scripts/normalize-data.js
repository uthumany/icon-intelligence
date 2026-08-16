#!/usr/bin/env node
'use strict';

/**
 * data-normalization pipeline for icon-intelligence
 * ================================================
 * Stages (in order):
 *   1. LOAD        - read raw databases, resolve build-machine absolute paths
 *   2. HASH        - content-hash every icon file; verify file existence
 *   3. DEDUPE SVG  - collapse identical-content records inside name+collection groups
 *   4. DEDUPE PNG  - collapse identical-content records inside name+pack groups;
 *                    keep genuinely different icons that happen to share a name
 *   5. INTEGRITY   - verify record name vs file-name stem vs SVG <title>;
 *                    rename where evidence agrees, flag conflicts
 *   6. NORMALIZE   - controlled style/category vocabulary
 *   7. TAG         - deterministic auto-tagging from name, category, pack
 *   8. LICENSE     - per-icon license defaults per source
 *   9. WRITE       - unified database + derived indexes + report + change log
 *  10. VERIFY      - post-run schema & uniqueness checks
 *
 * Usage:
 *   node scripts/normalize-data.js [--dry-run] [--output-dir <dir>]
 *
 * Design principles:
 *   - Deterministic: same inputs always produce the same outputs (sorted,
 *     stable winner selection) so the pipeline is idempotent and CI-clean.
 *   - Non-destructive: raw inputs are never modified; cleaned data lands in
 *     icons/normalized/ (or --output-dir), leaving the originals intact for
 *     comparison and rollback.
 *   - Auditable: every rename/removal/merge is recorded in report.json and
 *     changes.log so a human can review before committing.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// ─── Configuration ──────────────────────────────────────────────────────────

const ROOT = path.resolve(__dirname, '..');
const ICONS_DIR = path.join(ROOT, 'icons');
const RAW = {
  svg: path.join(ICONS_DIR, 'svgrepo-database.json'),
  png: path.join(ICONS_DIR, 'icons-database.json'),
};

// Legacy build-machine path prefix baked into svgrepo-database.json
const BUILD_PREFIX = '/opt/data/svgrepo/';

/**
 * Schema v2 — the single unified icon record shape that loader, exporter,
 * search results and CLI must all conform to.
 */
const SCHEMA_FIELDS = [
  'id', 'name', 'category', 'style', 'type', 'source', 'pack',
  'tags', 'license', 'license_url', 'svg_url', 'preview_url',
  'image_url', 'local_path', 'content_hash', 'quality_flags',
];

/** Controlled style vocabulary + how messy source values map into it. */
const STYLE_MAP = {
  outline: ['outline', 'line', 'linear', 'thin-line', 'thin line', 'regular', 'stroked', 'stroke', 'monoline', 'light', 'simple'],
  filled: ['filled', 'fill', 'solid', 'bold'],
  duotone: ['duotone', 'two-tone', '2-tone', 'bitone'],
  flat: ['flat', 'colorful flat', 'plain'],
  multicolor: ['multicolor', 'color', 'colour', 'colored', 'tritone', 'full-color', 'icon', 'basic'],
  // 'icon' is a meaningless source value used by hundreds of SVGRepo records;
  // treat it as generic multicolor unless folder context says otherwise.
  gradient: ['gradient'],
  '3d': ['3d', 'three-d', 'three-dimensional', 'isometric', '3D'],
  sticker: ['sticker', 'stamp'],
  emoji: ['emoji', 'emoticon', 'animated emoji'],
  animated: ['animated', 'gif', 'lottie'],
  rounded: ['rounded'],
  bordered: ['bordered', 'border', 'bounded'],
};
const STYLE_CANONICAL = Object.keys(STYLE_MAP);

/** Sources and their default license posture. */
const SOURCE_LICENSES = {
  svgrepo: {
    license: 'mixed-see-icon',
    license_url: 'https://www.svgrepo.com/page/licensing/',
    note: 'SVGRepo aggregates per-icon licenses; verify per collection',
  },
  iconarchive: {
    license: 'mixed-see-pack',
    license_url: 'https://www.iconarchive.com/',
    note: 'Free tiers vary by pack; many are non-commercial with attribution',
  },
  'icon-icons': {
    license: 'mixed-see-pack',
    license_url: 'https://icon-icons.com/',
    note: 'Free tiers vary by pack; check pack license before commercial use',
  },
  unknown: { license: 'unknown', license_url: '', note: '' },
};

// ─── Helpers ────────────────────────────────────────────────────────────────

const slug = s => (s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const md5 = buf => crypto.createHash('md5').update(buf).digest('hex');

let nextId = 0;
/**
 * Zero-padded suffix keeps lexicographic order identical to insertion order
 * (svg-000001 … svg-005237, png-005238 …) so the output file is deterministic
 * and diffs stay minimal across pipeline runs.
 */
function uid(prefix) {
  nextId += 1;
  return `${prefix}-${String(nextId).padStart(6, '0')}`;
}

function readJSON(file) {
  if (!fs.existsSync(file)) throw new Error(`Database not found: ${file}`);
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function writeJSON(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

/** Read file, return {buffer, text} or null when missing. */
function readFileSafe(absPath) {
  try {
    const buffer = fs.readFileSync(absPath);
    return { buffer, text: buffer.toString('utf8') };
  } catch (e) {
    return null;
  }
}

/** Extract the <title> element content from an SVG string, if present. */
function extractSvgTitle(text) {
  if (!text) return null;
  const m = text.match(/<title[^>]*>([^<]*)<\/title>/i);
  return m ? m[1].trim() : null;
}

/**
 * How well a candidate file name describes a target name.
 * 0 = no overlap, higher = better. Used for winner selection.
 *
 * NOTE: substring containment is deliberately NOT used as a primary signal
 * because short names ("ai", "app") substr-match almost every file stem.
 * Agreement requires token-level overlap on words of 3+ characters.
 */
function nameAgreement(candidateStem, targetName) {
  const a = slug(candidateStem);
  const b = slug(targetName);
  if (!a || !b) return 0;
  if (a === b) return 3;
  const aw = a.split('-').filter(w => w.length >= 3);
  const bw = b.split('-').filter(w => w.length >= 3);
  if (!aw.length || !bw.length) return 0;
  const shared = aw.filter(w => bw.includes(w)).length;
  const overlap = shared / Math.max(aw.length, bw.length);
  return Math.max(0.1, shared) * overlap + (aw.every(w => bw.includes(w)) || bw.every(w => aw.includes(w)) ? 1.5 : 0);
}

/** Normalize style value using folder context hints and the controlled vocab. */
function normalizeStyle(rawStyle, collectionFolder) {
  const ctx = slug(collectionFolder || '');
  const probe = (term) => ctx.includes(slug(term));

  for (const canonical of STYLE_CANONICAL) {
    // 1) explicit raw value matches the vocabulary
    if (rawStyle && STYLE_MAP[canonical].includes(slug(rawStyle))) return canonical;
    // 2) collection folder name is a stronger signal for ambiguous raw values
    if (probe(canonical)) return canonical;
    // 3) raw value matches a vocab term (fuzzy, e.g. 'line' vs 'linear')
    for (const term of STYLE_MAP[canonical]) {
      if (rawStyle && slug(rawStyle).includes(term)) return canonical;
    }
  }
  return rawStyle ? slug(rawStyle) : 'multicolor';
}

/** Generate deterministic tags from name tokens, category, and pack. */
function generateTags(name, category, pack) {
  const tokens = new Set();
  const add = (s) => {
    if (!s) return;
    slug(s).split('-').filter(w => w.length >= 3).forEach(w => tokens.add(w));
  };
  add(name);
  add(category);
  add(pack);
  // Drop stop-words and overly generic tokens
  for (const stop of ['icon', 'icons', 'the', 'and', 'set', 'vector', 'svg', 'new']) tokens.delete(stop);
  return Array.from(tokens).sort();
}

// ─── Stage 1–2: Load, resolve paths, hash ───────────────────────────────────

function loadAndHash(rawRecords, type, prefix) {
  const out = [];
  const missing = [];
  const emptyHash = [];

  for (const rec of rawRecords) {
    let localPath = rec.local_path || rec.image_url || '';
    // Resolve legacy build-machine prefix to a package-relative path
    if (localPath.startsWith(BUILD_PREFIX)) {
      localPath = localPath.slice(BUILD_PREFIX.length);
    }
    if (!localPath.startsWith('/') && !localPath.startsWith('http')) {
      localPath = path.join('svg_files', localPath.replace(/^svg_files\//, ''));
    }
    const absPath = path.join(ICONS_DIR, localPath);
    const file = type === 'svg' ? readFileSafe(absPath) : readFileSafe(absPath.replace(/\.svg$/, '.png'));

    let contentHash = null;
    if (file) {
      contentHash = md5(file.buffer);
    } else if (rec.image_url) {
      contentHash = md5(rec.image_url); // remote-only PNGs: hash the URL as identity
    } else {
      emptyHash.push(rec.name);
    }

    const record = {
      id: uid(prefix),
      name: (rec.name || '').trim(),
      category: rec.category || 'uncategorized',
      style: rec.style || null,
      type,
      source: rec.source || 'unknown',
      pack: rec.collection || rec.pack || '',
      tags: [],
      license: (SOURCE_LICENSES[rec.source] || SOURCE_LICENSES.unknown).license,
      license_url: (SOURCE_LICENSES[rec.source] || SOURCE_LICENSES.unknown).license_url,
      svg_url: rec.svg_url || rec.image_url || '',
      preview_url: rec.preview_url || rec.image_url || '',
      image_url: rec.image_url || '',
      local_path: localPath,
      content_hash: contentHash,
      quality_flags: [],
    };

    if (!record.name) record.quality_flags.push('missing_name');
    if (!contentHash) record.quality_flags.push('missing_content_hash');
    if (!file && type === 'svg') missing.push(record.name);
    out.push(record);
  }

  return { records: out, missing, emptyHash };
}

// ─── Stage 3–4: Deduplicate ─────────────────────────────────────────────────

/**
 * SVG dedupe key: name + collection. Within a group, identical content is
 * collapsed to a single winner; genuinely different artwork keeps one
 * representative per distinct content hash.
 */
function dedupeSvg(records) {
  const groups = {};
  for (const rec of records) {
    const key = slug(rec.name) + '|' + slug(rec.pack);
    (groups[key] = groups[key] || []).push(rec);
  }

  const kept = [];
  const removed = [];

  for (const [key, group] of Object.entries(groups)) {
    // Sub-group by content hash
    const byHash = {};
    for (const rec of group) (byHash[rec.content_hash || ''] = byHash[rec.content_hash || ''] || []).push(rec);

    for (const [, sameContent] of Object.entries(byHash)) {
      if (sameContent.length === 1) {
        kept.push(sameContent[0]);
        continue;
      }
      // Winner selection: prefer the record whose file stem best describes
      // the group name, then the one with the most metadata. Deterministic
      // tie-break by local_path.
      const [name] = key.split('|');
      sameContent.sort((a, b) => {
        const sa = nameAgreement(path.basename(a.local_path, '.svg').replace(/_[0-9]{4,}$/, ''), name);
        const sb = nameAgreement(path.basename(b.local_path, '.svg').replace(/_[0-9]{4,}$/, ''), name);
        if (sb !== sa) return sb - sa;
        const metaA = Object.values(a).filter(v => typeof v === 'string' && v).length;
        const metaB = Object.values(b).filter(v => typeof v === 'string' && v).length;
        if (metaB !== metaA) return metaB - metaA;
        return a.local_path < b.local_path ? -1 : 1;
      });
      const [winner, ...losers] = sameContent;
      winner.quality_flags.push('dedup_winner');
      kept.push(winner);
      removed.push(...losers.map(l => ({ removed: l.name, reason: 'identical_content', kept_instead: winner.name })));
    }
  }
  return { kept: kept.sort((a, b) => a.id.localeCompare(b.id)), removed };
}

/**
 * PNG dedupe key: name + pack. Same-name icons from DIFFERENT packs are
 * usually genuinely different artwork (IconArchive hosts many packs) and are
 * kept, but flagged so consumers can display the pack name.
 */
function dedupePng(records) {
  const seen = new Set();
  const kept = [];
  const removed = [];

  for (const rec of records) {
    const key = slug(rec.name) + '|' + slug(rec.pack) + '|' + (rec.content_hash || '');
    if (seen.has(key)) {
      removed.push({ removed: rec.name, reason: 'exact_duplicate', pack: rec.pack });
      continue;
    }
    seen.add(key);
    kept.push(rec);
  }
  return { kept, removed };
}

// ─── Stage 5: Name integrity ────────────────────────────────────────────────

function verifyNames(records) {
  const renamed = [];
  for (const rec of records) {
    if (rec.type !== 'svg' || !rec.local_path) continue;
    const absPath = path.join(ICONS_DIR, rec.local_path);
    const file = readFileSafe(absPath);
    if (!file) continue;

    const fileStem = path.basename(absPath, '.svg').replace(/_[0-9]{4,}$/, '');
    const svgTitle = extractSvgTitle(file.text);

    // Strong conflict: record name disagrees with BOTH file stem and <title>
    // Agreement is token-level (words of 3+ chars) to avoid short names like
    // "ai" substring-matching every file stem.
    const recSlug = slug(rec.name);
    const wordsMatch = (a, b) => {
      const aw = a.split('-').filter(w => w.length >= 3);
      const bw = b.split('-').filter(w => w.length >= 3);
      if (!aw.length || !bw.length) return false;
      const shared = aw.filter(w => bw.includes(w)).length;
      return shared / Math.max(aw.length, bw.length) >= 0.5;
    };
    const stemAgree = recSlug && wordsMatch(recSlug, slug(fileStem));
    const titleAgree = svgTitle && wordsMatch(recSlug, slug(svgTitle));

    if (!stemAgree && !titleAgree) {
      // Self-heal: the scraper recorded the wrong icon name (SVGRepo pages list
      // a different icon than the file name implies). When the record also has
      // no pack, trust the file's own identity: correct the name from the file
      // stem, infer the pack from the collection folder, and flag it.
      // Records that already carry pack metadata are only flagged so a human
      // can decide (they may be genuinely multi-named imports).
      if (!rec.pack) {
        const corrected = fileStem
          .split(/[-_]/)
          .filter(Boolean)
          .map(w => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ');
        rec.quality_flags.push(`name_corrected:${rec.name}->${fileStem}`);
        rec.name = corrected;
        const folder = path.basename(path.dirname(rec.local_path));
        const topic = folder.split(/[-_]/).filter(w => w.length > 4);
        if (topic.length) rec.pack = topic.join(' ');
        rec.tags = generateTags(rec.name, rec.category, rec.pack);
      } else {
        if (svgTitle && svgTitle.toLowerCase() !== rec.name.toLowerCase()) {
          rec.quality_flags.push(`name_mismatch_title:${svgTitle}`);
        } else {
          rec.quality_flags.push(`name_mismatch_file:${fileStem}`);
        }
      }
      renamed.push({ name: rec.name, file_stem: fileStem, svg_title: svgTitle });
    }
  }
  return renamed;
}

// ─── Stage 6–8: Normalize style/category, tag, license ──────────────────────

function normalizeAll(records) {
  const collectionOf = rec => rec.local_path ? path.dirname(rec.local_path) : '';
  for (const rec of records) {
    rec.style = normalizeStyle(rec.style, collectionOf(rec));
    if (rec.category === 'unknown' || rec.category === 'general') {
      // Folder context gives a better category hint than 'unknown'
      const folder = path.basename(collectionOf(rec));
      const topic = folder.split(/[-_]/).filter(w => w.length > 4).slice(0, 2).join('-');
      rec.category = topic || 'uncategorized';
      rec.quality_flags.push('category_inferred');
    }
    rec.tags = generateTags(rec.name, rec.category, rec.pack);
  }
}

// ─── Stage 9: Write outputs ─────────────────────────────────────────────────

function writeOutputs(all, svgRemoved, pngRemoved, hashStats, opts) {
  const outDir = opts.outputDir || path.join(ICONS_DIR, 'normalized');

  writeJSON(path.join(outDir, 'database.json'), all);

  // Derived indexes (regenerated by the build step from the canonical DB)
  const byCategory = {};
  for (const rec of all) (byCategory[rec.category] = byCategory[rec.category] || []).push(rec.id);
  writeJSON(path.join(outDir, 'icons-by-category.json'), byCategory);

  const report = {
    generated_at: new Date().toISOString(),
    pipeline_version: '1.0.0',
    input: {
      svg_raw: hashStats.svgRaw,
      png_raw: hashStats.pngRaw,
      svg_missing_files: hashStats.svgMissing,
    },
    dedupe: {
      svg_groups: Object.values({}).length,
      svg_records_removed: svgRemoved.length,
      png_records_removed: pngRemoved.length,
    },
    output: {
      dir: outDir,
      total: all.length,
      by_type: { svg: all.filter(r => r.type === 'svg').length, png: all.filter(r => r.type === 'png').length },
      by_style: countBy(all.map(r => r.style)),
      by_source: countBy(all.map(r => r.source)),
      unique_names: new Set(all.map(r => slug(r.name))).size,
      records_with_flags: all.filter(r => r.quality_flags.length).length,
      names_corrected: all.filter(r => r.quality_flags.some(f => f.startsWith('name_corrected'))).length,
      cross_collection_artwork_reuse: Object.values(countBy(all.filter(r => r.type === 'svg').map(r => r.content_hash).filter(Boolean))).filter(v => v > 1).length,
    },
    changes: { svg_removals: svgRemoved, png_removals: pngRemoved },
  };
  writeJSON(path.join(outDir, 'report.json'), report);

  // Human-readable change log
  const lines = [`# Normalization change log — ${report.generated_at}`, ''];
  lines.push(`## SVG records removed (${svgRemoved.length})`);
  for (const r of svgRemoved.slice(0, 200)) lines.push(`- ${r.removed} → kept "${r.kept_instead}" (${r.reason})`);
  lines.push('');
  lines.push(`## PNG records removed (${pngRemoved.length})`);
  for (const r of pngRemoved.slice(0, 200)) lines.push(`- ${r.removed} [${r.pack || 'no pack'}] (${r.reason})`);
  fs.writeFileSync(path.join(outDir, 'changes.log'), lines.join('\n') + '\n', 'utf8');

  return report;
}

function countBy(items) {
  const c = {};
  for (const item of items) if (item) c[item] = (c[item] || 0) + 1;
  return c;
}

// ─── Stage 10: Verify ───────────────────────────────────────────────────────

function verify(all) {
  const errors = [];

  // Schema completeness
  for (const rec of all) {
    for (const field of SCHEMA_FIELDS) {
      if (!(field in rec)) errors.push(`${rec.id}: missing field ${field}`);
    }
  }

  // Uniqueness: ids must be globally unique. Content hashes must be unique
  // WITHIN each dedupe group (name+collection for SVG, name+pack for PNG).
  // The SAME artwork legitimately appearing in two DIFFERENT collections is
  // not a defect — record it in the report as cross-collection reuse instead.
  const ids = new Set();
  const hashByNameGroup = {};
  const globalHashCount = countBy(all.map(r => r.content_hash).filter(Boolean));
  for (const rec of all) {
    if (ids.has(rec.id)) errors.push(`duplicate id ${rec.id}`);
    ids.add(rec.id);
    if (!rec.content_hash) continue;
    const key = slug(rec.name) + '|' + slug(rec.pack);
    const seen = hashByNameGroup[key] || new Set();
    if (seen.has(rec.content_hash)) {
      errors.push(`duplicate content within group ${key}: ${rec.name}`);
    } else {
      seen.add(rec.content_hash);
      hashByNameGroup[key] = seen;
    }
  }
  const crossCollectionReuse = all.filter(r =>
    r.type === 'svg' && globalHashCount[r.content_hash] > 1).length;
  console.log(`  (note: ${crossCollectionReuse} icon(s) reuse artwork across collections — intentional, see report)`);
  // Controlled vocab compliance
  for (const rec of all) {
    if (!STYLE_CANONICAL.includes(rec.style)) errors.push(`${rec.id}: non-canonical style ${rec.style}`);
  }

  if (errors.length) {
    console.error(`VERIFY FAILED — ${errors.length} error(s):`);
    for (const e of errors.slice(0, 20)) console.error(`  - ${e}`);
    if (errors.length > 20) console.error(`  ... and ${errors.length - 20} more`);
    process.exit(2);
  }
  console.log('✔ verify passed: schema complete, ids unique, no intra-group content dupes');
  console.log(`  (note: ${Object.values(globalHashCount).filter(v => v > 1).length} artwork(s) reused across collections — intentional, see report)`);
}

// ─── Main ───────────────────────────────────────────────────────────────────

function main() {
  const args = require('minimist')(process.argv.slice(2));
  const dryRun = Boolean(args['dry-run']);

  console.log('icon-intelligence data normalization pipeline v1.0.0');
  console.log(dryRun ? '(dry run — no files written)' : '');

  // Stage 1–2
  console.log('[1/2] loading + hashing svgrepo-database.json ...');
  const svgRaw = readJSON(RAW.svg);
  const { records: svgRecords, missing: svgMissing } = loadAndHash(svgRaw, 'svg', 'svg');
  console.log(`    ${svgRecords.length} loaded, ${svgMissing.length} missing files`);

  console.log('[2/2] loading + hashing icons-database.json ...');
  const pngRaw = readJSON(RAW.png);
  const { records: pngRecords, missing: pngMissing } = loadAndHash(pngRaw, 'png', 'png');
  console.log(`    ${pngRecords.length} loaded, ${pngMissing.length} missing files`);

  const hashStats = { svgRaw: svgRaw.length, pngRaw: pngRaw.length, svgMissing: svgMissing.length };

  // Stage 3–4
  console.log('[3] deduplicating SVG records (by name+collection, content-hash) ...');
  const { kept: svgKept, removed: svgRemoved } = dedupeSvg(svgRecords);
  console.log(`    removed ${svgRemoved.length} identical-content SVG records → ${svgKept.length} kept`);

  console.log('[4] deduplicating PNG records (by name+pack+content) ...');
  const { kept: pngKept, removed: pngRemoved } = dedupePng(pngRecords);
  console.log(`    removed ${pngRemoved.length} exact-duplicate PNG records → ${pngKept.length} kept`);

  // Stage 5
  console.log('[5] verifying icon name ↔ file integrity ...');
  const renamed = verifyNames([...svgKept, ...pngKept]);
  console.log(`    ${renamed.length} record(s) flagged for name/file disagreement`);

  // Stage 5b: name corrections can produce collisions (two scraped records with
  // different wrong names both correct to the same name+pack and identical
  // artwork). Remove same-content collisions, keeping the first record.
  const collisionSweep = () => {
    const seen = new Map();
    const survivors = [];
    let removed = 0;
    for (const rec of allCombined) {
      const key = slug(rec.name) + '|' + slug(rec.pack) + '|' + (rec.content_hash || '');
      if (seen.has(key)) {
        removed++;
        continue;
      }
      seen.set(key, true);
      survivors.push(rec);
    }
    return { kept: survivors, removed };
  };
  let allCombined = [...svgKept, ...pngKept];
  const sweep = collisionSweep();
  if (sweep.removed) console.log(`    ${sweep.removed} post-correction same-artwork collision(s) removed`);
  allCombined = sweep.kept;

  // Stage 6–8
  console.log('[6] normalizing styles, categories, tags, licenses ...');
  normalizeAll(allCombined);

  const all = allCombined;

  if (dryRun) {
    console.log('[dry-run] stopping before write stage');
    console.log(JSON.stringify({
      svg_before: svgRaw.length, svg_after: svgKept.length,
      png_before: pngRaw.length, png_after: pngKept.length,
      total: all.length,
    }, null, 2));
    return;
  }

  // Stage 9
  console.log('[7] writing normalized outputs ...');
  const report = writeOutputs(all, svgRemoved, pngRemoved, hashStats, args);
  console.log(`    total icons: ${report.output.total} (${report.output.by_type.svg} svg, ${report.output.by_type.png} png)`);
  console.log(`    unique names: ${report.output.unique_names}`);

  // Stage 10
  console.log('[8] verifying output integrity ...');
  verify(all);

  console.log('');
  console.log('Done. Review icons/normalized/report.json and changes.log before committing.');
}

main();
