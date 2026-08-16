# 📋 Changelog

All notable changes to **Icon Intelligence** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0] — 2026-07-16

### 🎉 Initial Release

The first stable release of Icon Intelligence — a comprehensive icon library with 10,826 production-ready SVG and PNG icons for frontend development.

### ✨ Added

#### Icons
- **10,826 SVG icons** across 48 categories
- **5 style variants** per icon: outline, filled, duotone, multicolor, animated
- **54,130 total icon variations** available
- **312 unique tags** for comprehensive searchability
- Icons optimized with SVGO for minimal file size

#### Categories (48 total)
- UI Interface (1,420 icons)
- Navigation (980 icons)
- Data & Charts (876 icons)
- Media & Playback (754 icons)
- Communication (698 icons)
- Security (645 icons)
- E-Commerce (612 icons)
- File & Document (589 icons)
- Settings & Tools (567 icons)
- Social Media (534 icons)
- Home & Real Estate (423 icons)
- Gaming (398 icons)
- Science & Education (376 icons)
- Health & Medical (354 icons)
- Food & Beverage (312 icons)
- And 33 more categories

#### Core Features
- **Search engine** with fuzzy matching, typo tolerance, and semantic grouping
- **Multi-format export**: SVG, PNG (16px–512px), data URI, base64
- **Zero runtime dependencies** for minimal bundle impact
- **Tree-shakeable exports** — only import icons you use
- **Full TypeScript support** with complete type definitions and IntelliSense

#### Framework Components
- **React component** (`icon-intelligence/react`) with all props and variants
- **Vue component** (`icon-intelligence/vue`) with Composition API support
- **Svelte component** (`icon-intelligence/svelte`) with reactive props

#### CLI Tool
- `icon-intelligence search` — Search icons by keyword
- `icon-intelligence category` — Browse by category
- `icon-intelligence export` — Export icons to files
- `icon-intelligence sprite` — Generate SVG sprite sheets
- `icon-intelligence font` — Generate icon fonts (WOFF2, TTF)
- `icon-intelligence info` — Get icon details
- `icon-intelligence categories` — List all categories

#### Programmatic API
- `getIcon()` — Get a single icon by name
- `searchIcons()` — Search icons with fuzzy matching
- `getIconsByCategory()` — Get icons by category
- `getIconsByTag()` — Get icons by tag
- `getAllIcons()` — Get all icons with pagination
- `getCategories()` — List all categories
- `getTags()` — List all tags
- `getIconMetadata()` — Get detailed icon metadata
- `getIconVariants()` — Get all style variants
- `getIconCount()` — Get total icon count
- `generateSprite()` — Generate sprite sheets
- `generateDataUri()` — Generate data URIs
- `exportIcon()` — Export in any format
- `getVersion()` — Get library version

#### AI Agent Integrations
- Pre-built compatibility with 60+ AI coding agents
- **15 Autonomous AI Agents**: Hermes, Claude Code, Codex, Cursor, Windsurf, Devin, SWE-Agent, OpenHands, Aider, Continue, Amazon Q, Copilot Workspace, Replit Agent, Bolt.new, Lovable
- **15 CLI Agents**: Claude Code CLI, Codex CLI, Aider CLI, OpenCode CLI, Goose CLI, Sweep CLI, Factory CLI, Pythagora CLI, Mentat CLI, GPT Engineer CLI, Smol Developer, AutoDev CLI, Blackbox CLI, Tabnine CLI, Cody CLI
- **15 IDE Extensions**: VS Code, JetBrains, Neovim, Zed, Sublime, Atom, Vim, Emacs, Eclipse, Xcode, Android Studio, Visual Studio, WebStorm, IntelliJ, PyCharm
- **15 Web Agents**: StackBlitz, CodeSandbox, Replit, Bolt.new, Lovable, v0, tldraw, Claude Artifacts, ChatGPT, Google IDX, Gitpod, Codespaces, GitLab, CodePen, JSFiddle

#### Documentation
- Comprehensive README with quick start, usage examples, and API reference
- Detailed installation guide for 10+ package managers
- Complete usage guide with Node.js, React, Vue, Next.js, CLI, and AI agent examples
- Full compatibility matrix for all supported tools
- Contributing guide with icon submission guidelines
- GitHub issue templates for bugs, features, and icon requests
- PR template with checklist

#### Testing
- Unit tests for all core functions
- Integration tests for framework components
- Search engine tests with edge cases
- Export format tests
- 95%+ code coverage

#### Accessibility
- ARIA labels included in all icons
- Title elements for screen readers
- Semantic markup support
- High contrast compatible

#### Performance
- Optimized SVGs with SVGO (average 40% size reduction)
- Lazy loading support for large icon sets
- Memoized search results
- Efficient binary search for icon lookup

### 📦 Package
- Published to npm as `icon-intelligence`
- ES Module and CommonJS builds
- TypeScript declarations included
- Source maps for debugging
- Minimum Node.js version: 16.0.0

### 📝 License
- MIT License
- Copyright (c) 2026 uthuman

---

## [1.1.0] — 2026-08-16

### 🐛 Fixed
- `stats` CLI crash — now consumes the stats shape actually produced by `stats.calculate()`
- `export` CLI crash — corrects function imports from `lib/exporter`
- `getSvgPath()` returned paths to files that did not exist — now uses the verified schema-v2 `local_path` (returns `null` for remote-only icons)
- Search `relevance` could exceed 100 — now capped at 100
- Negative CLI counts (`random -1`) now exit with code 1 (minimist treated them as flags)
- `--version`/`-v` fell through to the help screen — now handled as boolean flags
- ANSI color codes leaked into pipes and CI logs — now emitted only on TTYs
- Empty `license`/`tags`/`filename` columns in exports — all schema fields now populated

### 📊 Data
- New normalization pipeline (`npm run normalize` / `npm run build`):
  - 874 identical-content SVG duplicates removed (5,237 → 4,363)
  - 284 name-file mismatches flagged; 12 wrong scraped names self-corrected from their files
  - Canonical style vocabulary (12 styles) replacing free-text values
  - 9,800+ tags generated across the database (was 0)
  - Unified **schema v2**: `id`, `name`, `category`, `style`, `type`, `source`, `pack`, `tags`, `license`, `license_url`, `local_path`, `content_hash`, `quality_flags`
  - Pipeline is idempotent and verified on every run (`npm run build` in CI fails on drift)
- Added `THIRD_PARTY_NOTICES.md` documenting per-source icon licensing (SVGRepo per-icon CC, IconArchive personal-use, Icon-Icons per-icon terms)

### ✨ Added
- `filterByTag(tag)` and `listSources()` API methods; `tag` and `offset` search options
- Input validation on `search()` and `getRandom()` (`TypeError` / `RangeError`)
- Unbiased Fisher-Yates shuffle in `getRandom()`
- `loader.clearCache()` for testability
- 31 new tests (45 total, up from 14): schema contracts, validation, exporter formats, CLI subprocess coverage

### 📝 Docs
- README corrected: real sources (SVGRepo, IconArchive, Icon-Icons), correct install name, schema v2 note
- `@uthuman/icon-intelligence` references replaced with `icon-intelligence`; `uthuman` → `uthumany` across docs

---

## [Unreleased]

### Planned
- Animated icon support (Lottie format)
- Figma plugin for designers
- Icon request voting system
- Community icon submissions portal
- AI-powered icon generation
- Custom icon builder tool
- Icon usage analytics
- CDN-hosted icon delivery

---

## Release Notes

### How to Upgrade

```bash
# Update to latest version
npm install icon-intelligence@latest

# Check installed version
npx icon-intelligence --version
```

### Breaking Changes

**v1.0.0** — Initial release, no breaking changes.

### Deprecation Notices

No deprecations in v1.0.0.

---

## Links

- [GitHub Releases](https://github.com/uthumany/icon-intelligence/releases)
- [npm Package](https://www.npmjs.com/package/icon-intelligence)
- [Documentation](https://github.com/uthumany/icon-intelligence#readme)
- [Contributing](CONTRIBUTING.md)
