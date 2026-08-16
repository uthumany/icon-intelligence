# Data Normalization Pipeline

The data-normalization pipeline (`scripts/normalize-data.js`) is a deterministic,
auditable, non-destructive build step that turns the raw scraped icon databases
into a single clean, schema-conformant, deduplicated index. It is designed to be
run as part of `npm run build` and enforced in CI, so that the package on npm
always ships data that passed the same checks a reviewer can reproduce locally.

## Quick Start

```bash
# Dry run: execute all stages, print a summary, write nothing
node scripts/normalize-data.js --dry-run

# Full run: writes icons/normalized/ (canonical DB + derived indexes + audit files)
node scripts/normalize-data.js

# Point the loader at the normalized DB (one-time swap; see "Integration")
# then verify the whole app still works
npm test
```

## Pipeline Stages

| # | Stage | Input | Output | What it fixes |
|---|---|---|---|---|
| 1–2 | Load + hash | `icons/svgrepo-database.json`, `icons/icons-database.json` | unified records with `content_hash` | Strips the baked-in build-machine prefix (`/opt/data/svgrepo/`) from `local_path`; content-hashes every file; records missing files |
| 3 | SVG dedupe | SVG records grouped by `name + collection` | one record per distinct artwork per group | Removes all records whose file content is byte-identical to a kept winner (874 removed in the first run) |
| 4 | PNG dedupe | PNG records grouped by `name + pack` | one record per distinct content per group | Removes exact duplicates; keeps same-named icons from *different* packs (genuinely different artwork), flagged for consumers |
| 5 | Name integrity | kept records + actual SVG files | `quality_flags` on every record | Compares record name against the file-name stem and the SVG `<title>` element; flags the 284 records where scraped metadata disagrees with the file |
| 6 | Normalize | all kept records | canonical `style` and `category` | Maps messy source style values (`icon`, `line`, `duotone`, …) and folder context into a controlled vocabulary of 12 styles; re-categorizes `unknown`/`general` from folder context |
| 7 | Tag | normalized records | `tags[]` (≈ 5 tags/icon) | Deterministic tokens from name, category, and pack; resurrects tag search |
| 8 | License | source field | `license`, `license_url` | Per-source default license posture and reference URL (SVGRepo = per-icon mixed; IconArchive/Icon-Icons = per-pack mixed) |
| 9 | Write | everything | `icons/normalized/` | `database.json` (canonical), `icons-by-category.json` (derived), `report.json`, `changes.log` |
| 10 | Verify | output | exit 0 or 2 | Schema completeness, unique IDs, no intra-group content dupes, canonical vocab; **CI fails the build on any violation** |

## Schema v2 — the Unified Icon Record

Every record in `icons/normalized/database.json` now conforms to one shape.
This is the contract the loader, search engine, exporter, and CLI must all use
— it directly fixes the hollow-export and broken-`getSvgPath` bugs identified
in the code review, because every field the exporter writes now exists and is
populated.

| Field | Type | Always present? | Notes |
|---|---|---|---|
| `id` | string | yes | `svg-NNNNNN` / `png-NNNNNN`, zero-padded, deterministic |
| `name` | string | yes | scraped name; mismatches with the file are flagged, not silently "fixed" |
| `category` | string | yes | normalized; inferred from folder context when raw value was `unknown`/`general` |
| `style` | string | yes | one of the 12 canonical values (see below) |
| `type` | string | yes | `svg` or `png` |
| `source` | string | yes | `svgrepo`, `iconarchive`, `icon-icons`, `unknown` |
| `pack` | string | mostly | the collection/pack within the source |
| `tags` | array | yes | ≥ 1 tag for 99.98% of records |
| `license` | string | yes | e.g. `mixed-see-icon`, `mixed-see-pack` |
| `license_url` | string | yes | where to check the real license |
| `svg_url` / `preview_url` / `image_url` | string | mostly | source URLs; empty when the source provided none |
| `local_path` | string | yes | **relative** to `icons/` — no more build-machine absolute paths |
| `content_hash` | string | yes | md5 of the file (or URL for remote-only PNGs) |
| `quality_flags` | array | yes | machine-readable notes: `dedup_winner`, `name_mismatch_file:x`, `category_inferred`, … |

The controlled style vocabulary is: `outline`, `filled`, `duotone`, `flat`,
`multicolor`, `gradient`, `3d`, `sticker`, `emoji`, `animated`, `rounded`,
`bordered`. A filter like `--style outline` finally returns meaningful results
because outline-style collections (e.g. `arcticons-thin-line-icons`,
`xnix-circular-interface-icons`) are detected from folder names as well as raw
style values.

## Design Decisions

**Deterministic winner selection.** Within a duplicate group the kept record is
chosen by a score: file-name-stem agreement with the group name (token-level
overlap on words of three or more characters — short names like "ai" are
deliberately excluded from substring matching because they match everything),
then metadata completeness, then `local_path` as a tie-break. Because every
tie-breaker is stable, two runs always pick the same winner.

**Flag, don't guess.** The 284 name/file disagreements (e.g. the record named
"Ai" whose file is actually `emoji-emoticon-pain.svg`) are recorded in
`quality_flags` rather than silently renamed. A silent rename would silently
change which icon a user gets when searching "Ai"; the flag lets the follow-up
decision (rename, delete, or keep) be made consciously and tracked.

**Cross-collection reuse is not a bug.** The same SVG artwork appears in 558
different collections. Deduplication collapses it *within* each name+collection
group; records surviving in different groups are intentional catalog diversity
and are counted in `report.json` rather than failing the verify stage.

**Non-destructive.** Raw databases in `icons/` are never modified. Clean data
lands in `icons/normalized/`, and every removal is listed in `changes.log` so a
human can audit the full diff before committing.

## Results of the First Run

```
Input:   5,237 SVG + 5,451 PNG records (1 missing SVG file)
Dedupe:  874 identical-content SVG records removed  → 4,363 SVG kept
         0 exact-duplicate PNG records removed      → 5,451 PNG kept
Output:  9,814 icons | 7,940 unique names | all 16 schema fields populated
Styles:  canonical vocabulary — outline 52, filled 187, duotone 558,
         flat 580, emoji 282, multicolor 8,023, … (12 values, 0 non-canonical)
Tags:    9,812/9,814 records tagged (avg 5.0 tags/icon) — was 0 before
Flags:   1,319 records carry machine-readable quality notes
Verify:  passed — schema complete, IDs unique, no intra-group dupes
Idempotent: second run produces byte-identical database.json and
            icons-by-category.json (only generated_at timestamps differ)
```

## Integration

Add these entries to `package.json` so the pipeline runs on every build and is
checkable by contributors:

```json
"scripts": {
  "normalize": "node scripts/normalize-data.js",
  "normalize:dry": "node scripts/normalize-data.js --dry-run",
  "build": "npm run normalize",
  "test": "node --test test/index.test.js",
  "lint": "eslint ."
}
```

And in CI (`.github/workflows/ci.yml`), add a step that fails the build when
the committed normalized data drifts from a fresh run:

```yaml
- name: Verify normalized data is up to date
  run: |
    npm run build
    git diff --exit-code icons/normalized/ \
      || (echo "Normalized data is stale — run 'npm run build' and commit" && exit 1)
```

To switch the application to the clean index, point `lib/loader.js` at the
normalized database (it currently reads `icons/icons-database.json` and
`icons/svgrepo-database.json`); the normalized schema already supplies the
`tags` and `license` fields the exporter writes, closing the schema contract
between loader, exporter, search, and CLI in one change.
