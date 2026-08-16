# Icon Intelligence

AI-powered icon discovery, search, and management for frontend developers.

## Installation

```bash
npm install icon-intelligence
```

## CLI Usage

```bash
# Search icons
icon-intelligence search arrow
icon-intelligence search home --category navigation --limit 10

# List available options
icon-intelligence list categories
icon-intelligence list styles
icon-intelligence list packs

# View statistics
icon-intelligence stats

# Get random icons
icon-intelligence random 5

# Get icon details
icon-intelligence get arrow-left

# Export icons
icon-intelligence export json
icon-intelligence export csv --output icons.csv
icon-intelligence export markdown
```

## Programmatic API

All icon records follow a unified **schema v2** produced by the bundled
data-normalization pipeline (`npm run normalize`): every record carries
`id`, `name`, `category`, `style` (canonical vocabulary), `type`,
`source`, `pack`, `tags[]`, `license`, `license_url`, `local_path`,
`content_hash`, and `quality_flags`.

```javascript
const iconIntel = require('icon-intelligence');

// Search icons
const results = iconIntel.search('arrow', { limit: 10 });

// Filter by category
const navIcons = iconIntel.filterByCategory('navigation');

// Filter by style
const outlineIcons = iconIntel.filterByStyle('outline');

// Get all icons
const allIcons = iconIntel.getAll();

// Get statistics
const stats = iconIntel.getStats();

// Get random icons
const randomIcons = iconIntel.getRandom(5);

// List available options
const categories = iconIntel.listCategories();
const styles = iconIntel.listStyles();
const packs = iconIntel.listPacks();
```

## API Reference

### search(query, options)
Search icons with fuzzy matching.

**Options:**
- `category` - Filter by category
- `style` - Filter by style (outline, filled, duotone, flat, multicolor, ...)
- `tag` - Filter by tag
- `type` - Filter by type (`svg` or `png`)
- `source` - Filter by source pack
- `limit` - Max results (default: 20)
- `offset` - Pagination offset

### filterByCategory(category)
Filter icons by category name.

### filterByStyle(style)
Filter icons by style.

### filterBySource(source)
Filter icons by source/pack.

### getAll()
Get all icons from database.

### getStats()
Get database statistics.

### getRandom(count)
Get random icons.

### getByPack(pack)
Get icons by pack name.

### listCategories()
List all categories.

### listStyles()
List all styles.

### listPacks()
List all icon packs (alias of `listSources()`).

### filterByTag(tag)
Filter icons by tag.

### getSvgPath(name)
Returns the absolute path to the bundled local file for a named icon, or
`null` when the icon has no local copy. Uses the verified icon-to-file
mapping produced by the normalization pipeline.

## Supported Sources

Icons are bundled from three open directories:

- **SVGRepo** (`svgrepo`) — ~4,360 SVG icons across ~1,000 collections
- **IconArchive** (`iconarchive`) — ~2,000 PNG icons
- **Icon-Icons** (`icon-icons`) — ~3,460 PNG icons

Use `icon-intelligence list packs` to see every bundled collection. Note
that per-icon licenses vary by source (see the bundled icon metadata);
this package itself is MIT.

## License

MIT © uthumany
