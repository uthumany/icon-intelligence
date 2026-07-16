# Usage Guide

## Node.js API

```javascript
const icons = require('@uthuman/icon-intelligence');

// Search icons
const results = icons.search('dashboard', {
  category: 'technology',
  style: 'multicolor',
  type: 'svg',
  limit: 10,
});

console.log(`Found ${results.total} icons:`);
results.results.forEach(icon => {
  console.log(`  ${icon.name} (${icon.category}) - ${icon.image_url}`);
});

// Get all icons
const all = icons.getAll();
console.log(`Total: ${all.length} icons`);

// Filter by category
const techIcons = icons.filterByCategory('technology');

// Filter by style
const multicolor = icons.filterByStyle('multicolor');

// Get random icons
const random5 = icons.getRandom(5);

// Get statistics
const stats = icons.getStats();
console.log(stats);

// List all categories
const categories = icons.listCategories();
console.log(categories);

// Export to CSV
const { toCSV } = require('@uthuman/icon-intelligence/lib/exporter');
const csv = toCSV(all);
require('fs').writeFileSync('icons.csv', csv);
```

## React Component

```jsx
import { search } from '@uthuman/icon-intelligence';

function IconGallery({ query }) {
  const results = search(query, { type: 'svg', limit: 20 });

  return (
    <div className="icon-grid">
      {results.results.map(icon => (
        <div key={icon.name} className="icon-card">
          <img src={icon.image_url} alt={icon.name} width={48} height={48} />
          <span>{icon.name}</span>
        </div>
      ))}
    </div>
  );
}
```

## Vue Component

```vue
<template>
  <div class="icon-grid">
    <div v-for="icon in icons" :key="icon.name" class="icon-card">
      <img :src="icon.image_url" :alt="icon.name" width="48" height="48" />
      <span>{{ icon.name }}</span>
    </div>
  </div>
</template>

<script setup>
import { search } from '@uthuman/icon-intelligence';
import { computed } from 'vue';

const props = defineProps({ query: String });
const icons = computed(() => search(props.query, { type: 'svg', limit: 20 }).results);
</script>
```

## Next.js Usage

```tsx
import { search, filterByCategory } from '@uthuman/icon-intelligence';

// Server Component (RSC)
export default async function IconsPage() {
  const icons = filterByCategory('dashboard');

  return (
    <div className="grid grid-cols-4 gap-4">
      {icons.map(icon => (
        <div key={icon.name} className="p-4 border rounded">
          <img src={icon.image_url} alt={icon.name} className="w-12 h-12" />
          <p className="text-sm mt-2">{icon.name}</p>
        </div>
      ))}
    </div>
  );
}
```

## CLI Usage

```bash
# Search
icon-intelligence search arrow
icon-intelligence search heart --type svg --limit 5

# List
icon-intelligence list categories
icon-intelligence list styles
icon-intelligence list packs

# Stats
icon-intelligence stats

# Random
icon-intelligence random 10

# Export
icon-intelligence export csv --output icons.csv
icon-intelligence export json --output icons.json
```

## AI Agent Integration

Icon Intelligence is compatible with 60+ AI agent tools. See [COMPATIBILITY.md](./COMPATIBILITY.md) for the full matrix.

```bash
# Works with npx from any agent
npx @uthuman/icon-intelligence search dashboard
```
