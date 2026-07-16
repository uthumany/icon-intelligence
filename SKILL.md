# Icon Intelligence Skill

AI-powered icon discovery and management for frontend developers.

## Overview

This skill provides comprehensive icon search, filtering, and management capabilities for frontend development projects.

## Features

- **Fuzzy Search**: Find icons by name, tags, or description
- **Category Filtering**: Filter by navigation, interface, communication, etc.
- **Style Filtering**: Filter by outline, solid, filled styles
- **Source Filtering**: Filter by icon pack (Heroicons, Lucide, etc.)
- **Bulk Export**: Export to JSON, CSV, or Markdown formats
- **CLI Tool**: Full-featured command-line interface

## Usage

### CLI Commands

```bash
# Search icons
icon-intelligence search arrow
icon-intelligence search home --category navigation

# List options
icon-intelligence list categories
icon-intelligence list styles
icon-intelligence list packs

# Statistics
icon-intelligence stats

# Random icons
icon-intelligence random 5

# Get icon details
icon-intelligence get arrow-left

# Export
icon-intelligence export json
icon-intelligence export csv --output icons.csv
```

### Programmatic API

```javascript
const iconIntel = require('@uthuman/icon-intelligence');

// Search
const results = iconIntel.search('arrow', { limit: 10 });

// Filter
const navIcons = iconIntel.filterByCategory('navigation');
const outlineIcons = iconIntel.filterByStyle('outline');

// Stats
const stats = iconIntel.getStats();

// Random
const random = iconIntel.getRandom(5);
```

## Integration

### React Components

```jsx
import { search } from '@uthuman/icon-intelligence';

function IconSearch({ query }) {
  const results = search(query, { limit: 20 });

  return (
    <div>
      {results.results.map(icon => (
        <img key={icon.id} src={icon.path} alt={icon.name} />
      ))}
    </div>
  );
}
```

### Vue Components

```vue
<template>
  <div>
    <input v-model="query" @input="searchIcons" />
    <div v-for="icon in results" :key="icon.id">
      <img :src="icon.path" :alt="icon.name" />
    </div>
  </div>
</template>

<script>
import { search } from '@uthuman/icon-intelligence';

export default {
  data() {
    return { query: '', results: [] };
  },
  methods: {
    searchIcons() {
      const result = search(this.query, { limit: 20 });
      this.results = result.results;
    }
  }
};
</script>
```

## Best Practices

1. Use specific search terms for better results
2. Filter by category to narrow down options
3. Use pagination for large result sets
4. Cache results for better performance
5. Use SVG format for best quality

## Troubleshooting

### No results found
- Try broader search terms
- Check available categories with `list categories`
- Verify icon packs with `list packs`

### Export fails
- Ensure write permissions
- Check file path exists
- Verify format is supported (json, csv, markdown)
