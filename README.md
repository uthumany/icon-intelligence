# Icon Intelligence

AI-powered icon discovery, search, and management for frontend developers.

## Installation

```bash
npm install @uthuman/@uthuman/icon-intelligence
```

## CLI Usage

```bash
# Search icons
@uthuman/icon-intelligence search arrow
@uthuman/icon-intelligence search home --category navigation --limit 10

# List available options
@uthuman/icon-intelligence list categories
@uthuman/icon-intelligence list styles
@uthuman/icon-intelligence list packs

# View statistics
@uthuman/icon-intelligence stats

# Get random icons
@uthuman/icon-intelligence random 5

# Get icon details
@uthuman/icon-intelligence get arrow-left

# Export icons
@uthuman/icon-intelligence export json
@uthuman/icon-intelligence export csv --output icons.csv
@uthuman/icon-intelligence export markdown
```

## Programmatic API

```javascript
const iconIntel = require('@uthuman/@uthuman/icon-intelligence');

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
- `style` - Filter by style (outline, solid, filled)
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

### getSvgPath(name)
Get local SVG file path.

### listCategories()
List all categories.

### listStyles()
List all styles.

### listPacks()
List all icon packs.

## Supported Icon Packs

- Heroicons
- Lucide
- Material Design
- Feather Icons
- Bootstrap Icons
- Font Awesome

## License

MIT © uthuman
