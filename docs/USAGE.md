# 📖 Usage Guide

This comprehensive guide covers how to use **Icon Intelligence** in every environment — Node.js, React, Vue, Next.js, CLI, and AI agents.

---

## 📋 Table of Contents

- [Node.js Usage](#nodejs-usage)
- [React Component Example](#react-component-example)
- [Vue Component Example](#vue-component-example)
- [Next.js Usage](#nextjs-usage)
- [CLI Usage](#cli-usage)
- [AI Agent Integration](#ai-agent-integration)
- [Programmatic API](#programmatic-api)
- [Advanced Examples](#advanced-examples)

---

## Node.js Usage

### Basic Import

```typescript
import { getIcon, searchIcons, getIconsByCategory } from "icon-intelligence";
```

### CommonJS Import

```javascript
const { getIcon, searchIcons } = require("icon-intelligence");
```

### Get a Single Icon

```typescript
import { getIcon } from "icon-intelligence";

// Get icon as SVG string
const heartIcon = getIcon("heart");
console.log(heartIcon.svg); // <svg>...</svg>
console.log(heartIcon.viewBox); // "0 0 24 24"
console.log(heartIcon.category); // "ui-interface"
console.log(heartIcon.tags); // ["heart", "love", "favorite"]

// Get icon as data URI
const dataUri = getIcon("heart", { format: "data-uri" });
// "data:image/svg+xml;base64,..."

// Get icon as PNG buffer
const pngBuffer = await getIcon("heart", {
  format: "png",
  size: 64,
});

// Customize icon appearance
const customIcon = getIcon("heart", {
  color: "#e74c3c",
  strokeWidth: 2,
  variant: "filled",
});
```

### Search Icons

```typescript
import { searchIcons } from "icon-intelligence";

// Basic search
const results = searchIcons("arrow");
console.log(results.length); // 47 matching icons

// Fuzzy search (tolerates typos)
const fuzzyResults = searchIcons("hert", { fuzzy: true });
console.log(fuzzyResults[0].name); // "heart"

// Search with filters
const filtered = searchIcons("settings", {
  category: "ui-interface",
  style: "outline",
  limit: 10,
});

// Search with minimum score
const precise = searchIcons("search", { minScore: 0.8 });
```

### Get Icons by Category

```typescript
import { getIconsByCategory, getCategories } from "icon-intelligence";

// List all categories
const categories = getCategories();
console.log(categories);
// ["ui-interface", "navigation", "data-charts", "media-playback", ...]

// Get icons in a category
const socialIcons = getIconsByCategory("social-media");
console.log(socialIcons.length); // 534

// Iterate and use
socialIcons.forEach((icon) => {
  console.log(`${icon.name}: ${icon.tags.join(", ")}`);
});
```

### Get Icons by Tag

```typescript
import { getIconsByTag } from "icon-intelligence";

const arrowIcons = getIconsByTag("arrow");
console.log(arrowIcons.length); // 89

const navigationIcons = getIconsByTag("navigation");
console.log(navigationIcons.length); // 156
```

### Get All Icons

```typescript
import { getAllIcons, getIconCount } from "icon-intelligence";

// Get total count
const total = getIconCount();
console.log(total); // 10826

// Get all icons with pagination
const page1 = getAllIcons({ offset: 0, limit: 100 });
const page2 = getAllIcons({ offset: 100, limit: 100 });
```

### Export Icons

```typescript
import { exportIcon, generateSprite, generateDataUri } from "icon-intelligence";
import * as fs from "fs";

// Export single icon to file
const svgString = exportIcon("heart", { format: "svg" });
fs.writeFileSync("heart.svg", svgString);

// Export as PNG with specific size
const pngBuffer = await exportIcon("heart", {
  format: "png",
  size: 128,
});
fs.writeFileSync("heart.png", pngBuffer);

// Generate sprite sheet
const sprite = generateSprite(["heart", "star", "search"], {
  symbolSize: 24,
  className: "icon",
});
fs.writeFileSync("sprites.svg", sprite);

// Generate data URI for inline usage
const dataUri = generateDataUri("heart", {
  color: "#e74c3c",
  size: 24,
});
```

---

## React Component Example

### Installation

```bash
npm install icon-intelligence
```

### Basic Usage

```tsx
import { Icon } from "icon-intelligence/react";

function App() {
  return (
    <div>
      {/* Basic icon */}
      <Icon name="heart" />

      {/* With size and color */}
      <Icon name="star" size={32} color="#f1c40f" />

      {/* With custom class */}
      <Icon name="search" className="search-icon" />
    </div>
  );
}
```

### Icon Variants

```tsx
import { Icon } from "icon-intelligence/react";

function IconVariants() {
  return (
    <div>
      {/* Outline (default) */}
      <Icon name="user" variant="outline" />

      {/* Filled */}
      <Icon name="user" variant="filled" color="#3498db" />

      {/* Duotone */}
      <Icon
        name="user"
        variant="duotone"
        primaryColor="#3498db"
        secondaryColor="#85c1e9"
      />

      {/* Multicolor */}
      <Icon name="user" variant="multicolor" />
    </div>
  );
}
```

### Interactive Icons

```tsx
import { Icon } from "icon-intelligence/react";
import { useState } from "react";

function LikeButton() {
  const [liked, setLiked] = useState(false);

  return (
    <button onClick={() => setLiked(!liked)}>
      <Icon
        name="heart"
        variant={liked ? "filled" : "outline"}
        color={liked ? "#e74c3c" : "#95a5a6"}
        size={24}
      />
      <span>{liked ? "Liked!" : "Like"}</span>
    </button>
  );
}
```

### Icon with Accessibility

```tsx
import { Icon } from "icon-intelligence/react";

function AccessibleIcon() {
  return (
    <div>
      {/* With ARIA label */}
      <Icon name="search" aria-label="Search" />

      {/* Decorative icon (hidden from screen readers) */}
      <Icon name="arrow-right" aria-hidden="true" />

      {/* With title for tooltip */}
      <Icon name="settings" title="Settings" />
    </div>
  );
}
```

### Dynamic Icon Loading

```tsx
import { Icon } from "icon-intelligence/react";
import { useState } from "react";

function DynamicIcons() {
  const [iconName, setIconName] = useState("heart");

  return (
    <div>
      <input
        type="text"
        value={iconName}
        onChange={(e) => setIconName(e.target.value)}
        placeholder="Enter icon name"
      />
      <Icon name={iconName} size={48} />
    </div>
  );
}
```

### Icon Gallery

```tsx
import { searchIcons } from "icon-intelligence";
import { Icon } from "icon-intelligence/react";
import { useState } from "react";

function IconGallery() {
  const [query, setQuery] = useState("");
  const results = query ? searchIcons(query) : [];

  return (
    <div>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search icons..."
      />
      <div className="grid">
        {results.map((icon) => (
          <div key={icon.name} className="icon-card">
            <Icon name={icon.name} size={32} />
            <span>{icon.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
```

---

## Vue Component Example

### Installation

```bash
npm install icon-intelligence
```

### Basic Usage

```vue
<template>
  <div>
    <!-- Basic icon -->
    <IconIntelligence name="heart" />

    <!-- With size and color -->
    <IconIntelligence name="star" :size="32" color="#f1c40f" />

    <!-- With custom class -->
    <IconIntelligence name="search" class="search-icon" />
  </div>
</template>

<script setup>
import { IconIntelligence } from "icon-intelligence/vue";
</script>
```

### Icon Variants

```vue
<template>
  <div>
    <!-- Outline (default) -->
    <IconIntelligence name="user" variant="outline" />

    <!-- Filled -->
    <IconIntelligence name="user" variant="filled" color="#3498db" />

    <!-- Duotone -->
    <IconIntelligence
      name="user"
      variant="duotone"
      :primary-color="'#3498db'"
      :secondary-color="'#85c1e9'"
    />
  </div>
</template>

<script setup>
import { IconIntelligence } from "icon-intelligence/vue";
</script>
```

### Interactive Icons

```vue
<template>
  <button @click="liked = !liked">
    <IconIntelligence
      name="heart"
      :variant="liked ? 'filled' : 'outline'"
      :color="liked ? '#e74c3c' : '#95a5a6'"
      :size="24"
    />
    <span>{{ liked ? 'Liked!' : 'Like' }}</span>
  </button>
</template>

<script setup>
import { ref } from 'vue';
import { IconIntelligence } from "icon-intelligence/vue";

const liked = ref(false);
</script>
```

### Dynamic Icon Search

```vue
<template>
  <div>
    <input
      v-model="query"
      type="search"
      placeholder="Search icons..."
    />
    <div class="grid">
      <div
        v-for="icon in results"
        :key="icon.name"
        class="icon-card"
      >
        <IconIntelligence :name="icon.name" :size="32" />
        <span>{{ icon.name }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { searchIcons } from "icon-intelligence";
import { IconIntelligence } from "icon-intelligence/vue";

const query = ref('');

const results = computed(() => {
  return query.value ? searchIcons(query.value) : [];
});
</script>
```

### Using with Nuxt 3

```vue
<template>
  <div>
    <IconIntelligence name="logo" :size="48" />
    <NuxtPage />
  </div>
</template>

<script setup>
import { IconIntelligence } from "icon-intelligence/vue";
</script>
```

---

## Next.js Usage

### App Router (Server Components)

```tsx
// app/page.tsx
import { getIcon, searchIcons } from "icon-intelligence";
import { Icon } from "icon-intelligence/react";

export default async function HomePage() {
  // Icons can be fetched server-side
  const heroIcon = getIcon("rocket");
  const featureIcons = searchIcons("feature", { limit: 6 });

  return (
    <main>
      {/* Render SVG directly (server component) */}
      <section
        dangerouslySetInnerHTML={{ __html: heroIcon.svg }}
        className="hero"
      />

      {/* Use React component */}
      <section className="features">
        {featureIcons.map((icon) => (
          <div key={icon.name}>
            <Icon name={icon.name} size={32} />
            <p>{icon.name}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
```

### App Router (Client Components)

```tsx
// components/IconPicker.tsx
"use client";

import { searchIcons } from "icon-intelligence";
import { Icon } from "icon-intelligence/react";
import { useState } from "react";

export function IconPicker({ onSelect }: { onSelect: (name: string) => void }) {
  const [query, setQuery] = useState("");
  const results = query ? searchIcons(query, { limit: 20 }) : [];

  return (
    <div>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search icons..."
      />
      <div className="icon-grid">
        {results.map((icon) => (
          <button key={icon.name} onClick={() => onSelect(icon.name)}>
            <Icon name={icon.name} size={24} />
          </button>
        ))}
      </div>
    </div>
  );
}
```

### Pages Router

```tsx
// pages/index.tsx
import { getIcon } from "icon-intelligence";
import { GetStaticProps } from "next";

interface Props {
  heroSvg: string;
}

export default function Home({ heroSvg }: Props) {
  return (
    <main>
      <div dangerouslySetInnerHTML={{ __html: heroSvg }} />
    </main>
  );
}

export const getStaticProps: GetStaticProps<Props> = async () => {
  const heroIcon = getIcon("rocket");
  return {
    props: {
      heroSvg: heroIcon.svg,
    },
  };
};
```

### API Routes

```tsx
// pages/api/icons/search.ts
import { searchIcons } from "icon-intelligence";
import type { NextApiRequest, NextApiResponse } from "next";

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const { q, limit = 10 } = req.query;

  if (!q || typeof q !== "string") {
    return res.status(400).json({ error: "Query parameter 'q' is required" });
  }

  const results = searchIcons(q, { limit: Number(limit) });
  res.status(200).json({ icons: results });
}
```

---

## CLI Usage

### Installation

```bash
# Install globally
npm install --global icon-intelligence

# Or use with npx
npx icon-intelligence <command>
```

### Commands

#### Search Icons

```bash
# Basic search
icon-intelligence search "arrow"

# Search with limit
icon-intelligence search "settings" --limit 5

# Search in specific category
icon-intelligence search "user" --category social-media

# Fuzzy search
icon-intelligence search "hert" --fuzzy
```

#### Browse by Category

```bash
# List all categories
icon-intelligence categories

# Get icons in a category
icon-intelligence category navigation

# With limit
icon-intelligence category ui-interface --limit 20
```

#### Export Icons

```bash
# Export as SVG
icon-intelligence export heart --format svg --output ./heart.svg

# Export as PNG
icon-intelligence export star --format png --size 128 --output ./star.png

# Export as data URI
icon-intelligence export search --format data-uri

# Export with custom color
icon-intelligence export heart --color "#e74c3c" --output ./heart.svg
```

#### Generate Sprite Sheets

```bash
# Generate sprite from specific icons
icon-intelligence sprite --icons heart,star,search --output ./sprites.svg

# Generate sprite from category
icon-intelligence sprite --category arrows --output ./arrows-sprite.svg

# With options
icon-intelligence sprite --category ui --size 24 --prefix icon- --output ./ui-sprite.svg
```

#### Generate Icon Fonts

```bash
# Generate WOFF2 font
icon-intelligence font --category ui --output ./icons.woff2

# Generate TTF font
icon-intelligence font --category ui --format ttf --output ./icons.ttf

# Generate with CSS
icon-intelligence font --category ui --css --output ./icons.css
```

#### Get Icon Info

```bash
# Show icon details
icon-intelligence info heart

# Show as JSON
icon-intelligence info heart --json

# Show available variants
icon-intelligence info heart --variants
```

### CLI Options

| Option | Description | Default |
|--------|-------------|---------|
| `--format` | Output format (svg, png, data-uri, base64) | svg |
| `--size` | PNG size in pixels (16-512) | 24 |
| `--color` | Override icon color | currentColor |
| `--output` | Output file path | stdout |
| `--limit` | Max results to return | 10 |
| `--json` | Output as JSON | false |
| `--fuzzy` | Enable fuzzy search | false |
| `--category` | Filter by category | all |
| `--style` | Filter by style (outline, filled, duotone) | all |
| `--prefix` | Sprite symbol prefix | icon- |
| `--css` | Generate CSS file with font | false |
| `--verbose` | Verbose output | false |

---

## AI Agent Integration

Icon Intelligence is designed to work seamlessly with AI coding agents. Here's how to integrate with popular agents.

### Generic Integration

```typescript
// For any AI agent
import { searchIcons, getIcon, getIconMetadata } from "icon-intelligence";

// Search semantically
const icons = searchIcons("navigation menu hamburger", { limit: 5 });

// Get complete metadata for agent context
const metadata = getIconMetadata("menu");
// Returns: { name, category, tags, styles, keywords, viewBox, license }

// Export for agent-generated code
const svg = getIcon("menu", { format: "string", prettify: true });
```

### Hermes Agent

```typescript
// In Hermes Agent skill or tool
import { searchIcons, getIcon } from "icon-intelligence";

// Use in tool response
const icons = searchIcons(query, { limit: 5 });
return icons.map(icon => ({
  name: icon.name,
  svg: icon.svg,
  category: icon.category,
}));
```

### Claude Code

```typescript
// Claude Code can import and use directly
import { getIcon } from "icon-intelligence";

// Generate icon code
const heartSvg = getIcon("heart").svg;
console.log(heartSvg);
```

### OpenAI Codex

```typescript
// Codex can use the CLI
// npx icon-intelligence search "arrow"
```

### Cursor Agent

```typescript
// Cursor can use IntelliSense with full types
import { searchIcons } from "icon-intelligence";

// Autocomplete works for all function names and parameters
const results = searchIcons("arrow", { limit: 5 });
```

### GitHub Copilot

```typescript
// Copilot can suggest icon names and usage patterns
import { getIcon } from "icon-intelligence";

// Copilot will suggest icon names based on context
const icon = getIcon(/* Copilot suggests: "heart", "star", etc. */);
```

---

## Programmatic API

### Full API Reference

```typescript
import {
  // Core functions
  getIcon,
  searchIcons,
  getIconsByCategory,
  getIconsByTag,
  getAllIcons,
  getCategories,
  getTags,
  getIconMetadata,
  getIconVariants,
  getIconCount,

  // Export functions
  generateSprite,
  generateDataUri,
  exportIcon,

  // Utility functions
  getVersion,
} from "icon-intelligence";
```

### Function Signatures

```typescript
function getIcon(name: string, options?: IconOptions): IconObject;
function searchIcons(query: string, options?: SearchOptions): IconObject[];
function getIconsByCategory(category: string): IconObject[];
function getIconsByTag(tag: string): IconObject[];
function getAllIcons(options?: PaginationOptions): IconObject[];
function getCategories(): string[];
function getTags(): string[];
function getIconMetadata(name: string): IconMetadata;
function getIconVariants(name: string): IconVariant[];
function getIconCount(): number;
function generateSprite(icons: string[], options?: SpriteOptions): string;
function generateDataUri(name: string, options?: DataUriOptions): string;
function exportIcon(name: string, options: ExportOptions): Buffer | string;
function getVersion(): string;
```

### Type Definitions

```typescript
interface IconOptions {
  format?: "svg" | "png" | "data-uri" | "base64";
  size?: number;          // PNG size: 16-512
  color?: string;         // Override icon color
  strokeWidth?: number;   // Override stroke width
  variant?: "outline" | "filled" | "duotone" | "multicolor";
  prettify?: boolean;     // Prettify SVG output
}

interface IconObject {
  name: string;
  svg: string;
  viewBox: string;
  category: string;
  tags: string[];
  styles: string[];
  keywords: string[];
  license: string;
  version: string;
}

interface SearchOptions {
  limit?: number;
  offset?: number;
  category?: string;
  style?: string;
  fuzzy?: boolean;
  minScore?: number;
}

interface PaginationOptions {
  offset?: number;
  limit?: number;
}

interface SpriteOptions {
  symbolSize?: number;
  className?: string;
  prefix?: string;
}

interface DataUriOptions {
  color?: string;
  size?: number;
}

interface ExportOptions {
  format: "svg" | "png" | "data-uri" | "base64";
  size?: number;
  color?: string;
  strokeWidth?: number;
  variant?: string;
}

interface IconMetadata extends IconObject {
  author: string;
  createdAt: string;
  updatedAt: string;
  downloads: number;
  relatedIcons: string[];
}

interface IconVariant {
  name: string;
  style: "outline" | "filled" | "duotone" | "multicolor" | "animated";
  svg: string;
}
```

---

## Advanced Examples

### Build a Icon Picker Component (React)

```tsx
import { searchIcons, getCategories, getIconsByCategory } from "icon-intelligence";
import { Icon } from "icon-intelligence/react";
import { useState, useMemo } from "react";

export function IconPicker({ onSelect }: { onSelect: (name: string) => void }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const categories = getCategories();

  const icons = useMemo(() => {
    if (query) {
      return searchIcons(query, { limit: 50 });
    }
    if (category !== "all") {
      return getIconsByCategory(category);
    }
    return [];
  }, [query, category]);

  return (
    <div className="icon-picker">
      <div className="controls">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search icons..."
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="all">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat.replace("-", " ")}
            </option>
          ))}
        </select>
      </div>
      <div className="grid">
        {icons.map((icon) => (
          <button
            key={icon.name}
            className="icon-item"
            onClick={() => onSelect(icon.name)}
            title={icon.name}
          >
            <Icon name={icon.name} size={24} />
          </button>
        ))}
      </div>
    </div>
  );
}
```

### Generate Icon Font

```typescript
import { getIconsByCategory } from "icon-intelligence";
import * as fs from "fs";

async function generateIconFont(category: string) {
  const icons = getIconsByCategory(category);

  // Generate font using external tool
  const svgFiles = icons.map((icon) => ({
    name: icon.name,
    svg: icon.svg,
  }));

  // Save SVGs temporarily
  svgFiles.forEach(({ name, svg }) => {
    fs.writeFileSync(`/tmp/icons/${name}.svg`, svg);
  });

  // Use svgtofont or similar to generate font
  // await svgtofont({ src: '/tmp/icons', dist: '/output' });
}
```

### Express API Server

```typescript
import express from "express";
import { searchIcons, getIcon, getCategories } from "icon-intelligence";

const app = express();

app.get("/api/icons/search", (req, res) => {
  const { q, limit = 10, category } = req.query;
  const results = searchIcons(q as string, {
    limit: Number(limit),
    category: category as string,
  });
  res.json({ icons: results });
});

app.get("/api/icons/:name", (req, res) => {
  const icon = getIcon(req.params.name);
  if (!icon) {
    return res.status(404).json({ error: "Icon not found" });
  }
  res.json({ icon });
});

app.get("/api/categories", (req, res) => {
  res.json({ categories: getCategories() });
});

app.listen(3000, () => {
  console.log("Icon API running on port 3000");
});
```

---

## Next Steps

- 📖 [API Reference](../README.md#api-reference) — Complete API documentation
- 🤝 [Contributing](../CONTRIBUTING.md) — Help improve Icon Intelligence
- 🐛 [Report Issues](https://github.com/uthumany/icon-intelligence/issues) — Found a bug?
- 💬 [Discussions](https://github.com/uthumany/icon-intelligence/discussions) — Ask questions
