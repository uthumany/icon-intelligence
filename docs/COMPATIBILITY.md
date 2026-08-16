# 🤖 AI Agent Compatibility Matrix

**Icon Intelligence** is designed to work seamlessly with **60+ AI coding agents and tools**. This guide provides detailed integration instructions for each supported agent.

---

## 📋 Table of Contents

- [Autonomous AI Agents (15)](#autonomous-ai-agents)
- [CLI Agents (15)](#cli-agents)
- [IDE Extensions (15)](#ide-extensions)
- [Web-Based Agents (15)](#web-based-agents)
- [Integration Patterns](#integration-patterns)
- [Troubleshooting](#troubleshooting)

---

## Autonomous AI Agents

These agents can autonomously write, edit, and run code. Icon Intelligence provides programmatic APIs that agents can use directly.

| # | Agent | Integration | Install Command | Notes |
|---|-------|-------------|-----------------|-------|
| 1 | **Hermes Agent** | API + CLI | `npm install icon-intelligence` | Full support with IntelliSense |
| 2 | **Claude Code (Anthropic)** | API | `npm install icon-intelligence` | TypeScript support, autocomplete |
| 3 | **OpenAI Codex** | API + CLI | `npm install icon-intelligence` | Works with both API and CLI |
| 4 | **Cursor Agent** | API | `npm install icon-intelligence` | Full IntelliSense integration |
| 5 | **Windsurf Agent** | API | `npm install icon-intelligence` | Code completion support |
| 6 | **Devin (Cognition)** | API + CLI | `npm install icon-intelligence` | Full programmatic access |
| 7 | **SWE-Agent** | API | `pip install icon-intelligence` or `npm install icon-intelligence` | Multi-language support |
| 8 | **OpenHands** | API + CLI | `npm install icon-intelligence` | Docker-compatible |
| 9 | **Aider** | API | `npm install icon-intelligence` | Git-aware integration |
| 10 | **Continue** | API | `npm install icon-intelligence` | VS Code integration |
| 11 | **Amazon Q Developer** | API + CLI | `npm install icon-intelligence` | AWS-compatible |
| 12 | **GitHub Copilot Workspace** | API | `npm install icon-intelligence` | Native GitHub integration |
| 13 | **Replit Agent** | API | `npm install icon-intelligence` | Works in Replit environment |
| 14 | **Bolt.new** | API | `npm install icon-intelligence` | Browser-based, instant setup |
| 15 | **Lovable** | API | `npm install icon-intelligence` | Full-stack app generation |

### Hermes Agent Integration

```typescript
// In a Hermes skill or tool
import { searchIcons, getIcon } from "icon-intelligence";

// Use in tool response
const icons = searchIcons(query, { limit: 5 });
return icons.map(icon => ({
  name: icon.name,
  svg: icon.svg,
  category: icon.category,
}));
```

### Claude Code Integration

```typescript
// Claude Code can import and use directly
import { getIcon } from "icon-intelligence";

// Generate icon code
const heartSvg = getIcon("heart").svg;
console.log(heartSvg);
```

### OpenAI Codex Integration

```typescript
// Codex can use the CLI
// npx icon-intelligence search "arrow"

// Or use the API
import { searchIcons } from "icon-intelligence";
const results = searchIcons("arrow", { limit: 5 });
```

---

## CLI Agents

These agents operate primarily through the command line. Icon Intelligence provides a full CLI tool for terminal-based access.

| # | Agent | Integration | Install Command | Notes |
|---|-------|-------------|-----------------|-------|
| 1 | **Claude Code CLI** | CLI + API | `npm install -g icon-intelligence` | Full CLI support |
| 2 | **OpenAI Codex CLI** | CLI | `npm install -g icon-intelligence` | Command-line access |
| 3 | **Aider CLI** | CLI | `npm install -g icon-intelligence` | Git-integrated |
| 4 | **OpenCode CLI** | CLI + API | `npm install -g icon-intelligence` | Multi-file editing |
| 5 | **Goose CLI** | CLI | `npm install -g icon-intelligence` | Rust-based agent |
| 6 | **Sweep CLI** | CLI | `npm install -g icon-intelligence` | Issue-to-PR automation |
| 7 | **Factory CLI** | CLI | `npm install -g icon-intelligence` | Code generation |
| 8 | **Pythagora CLI** | CLI | `npm install -g icon-intelligence` | Test generation |
| 9 | **Mentat CLI** | CLI | `pip install icon-intelligence` or `npm install -g icon-intelligence` | Python-based |
| 10 | **GPT Engineer CLI** | CLI | `pip install icon-intelligence` or `npm install -g icon-intelligence` | Full-stack generation |
| 11 | **Smol Developer** | CLI | `npm install -g icon-intelligence` | Lightweight agent |
| 12 | **AutoDev CLI** | CLI | `npm install -g icon-intelligence` | Automated development |
| 13 | **Blackbox CLI** | CLI | `npm install -g icon-intelligence` | Code generation |
| 14 | **Tabnine CLI** | CLI | `npm install -g icon-intelligence` | AI code completion |
| 15 | **Cody CLI** | CLI | `npm install -g icon-intelligence` | Sourcegraph integration |

### CLI Agent Usage

```bash
# Search for icons
icon-intelligence search "settings"

# Browse by category
icon-intelligence category social-media

# Export icon to file
icon-intelligence export heart --format svg --output ./heart.svg

# Generate sprite sheet
icon-intelligence sprite --category arrows --output ./sprites.svg

# Get icon info as JSON (for piping to other tools)
icon-intelligence info heart --json

# Generate icon font
icon-intelligence font --category ui --output ./icons.woff2
```

### Pipe Output to Other Tools

```bash
# Search and copy to clipboard (macOS)
icon-intelligence search "heart" --limit 1 --json | pbcopy

# Search and format with jq
icon-intelligence search "arrow" --limit 5 --json | jq '.[0].name'

# Generate and open in browser
icon-intelligence export star --format svg --output /tmp/star.svg && open /tmp/star.svg
```

---

## IDE Extensions

These agents integrate directly into your code editor. Icon Intelligence works through import statements, IntelliSense, and CLI tools.

| # | IDE/Extension | Integration | Install Command | Notes |
|---|---------------|-------------|-----------------|-------|
| 1 | **VS Code (GitHub Copilot)** | API + IntelliSense | `npm install icon-intelligence` | Full TypeScript support |
| 2 | **JetBrains AI** | API | `npm install icon-intelligence` | IntelliJ, WebStorm, PyCharm |
| 3 | **Neovim + Copilot** | API | `npm install icon-intelligence` | Lua/TypeScript support |
| 4 | **Zed AI** | API | `npm install icon-intelligence` | Rust-based editor |
| 5 | **Sublime Text AI** | API | `npm install icon-intelligence` | Package Control integration |
| 6 | **Atom AI** | API | `npm install icon-intelligence` | Community packages |
| 7 | **Vim + Codeium** | API | `npm install icon-intelligence` | Vim plugin support |
| 8 | **Emacs + Copilot** | API | `npm install icon-intelligence` | Emacs Lisp integration |
| 9 | **Eclipse AI** | API | `npm install icon-intelligence` | Java/TypeScript support |
| 10 | **Xcode AI** | API | `npm install icon-intelligence` | Swift integration |
| 11 | **Android Studio AI** | API | `npm install icon-intelligence` | Kotlin/Java support |
| 12 | **Visual Studio IntelliCode** | API | `npm install icon-intelligence` | .NET integration |
| 13 | **WebStorm AI** | API | `npm install icon-intelligence` | Full TypeScript IntelliSense |
| 14 | **IntelliJ AI** | API | `npm install icon-intelligence` | JetBrains ecosystem |
| 15 | **PyCharm AI** | API | `npm install icon-intelligence` | Python + TypeScript |

### VS Code Integration

```json
// .vscode/settings.json
{
  "typescript.preferences.importModuleSpecifier": "non-relative",
  "typescript.suggest.autoImports": true
}
```

### TypeScript Configuration

```json
// tsconfig.json
{
  "compilerOptions": {
    "moduleResolution": "node",
    "esModuleInterop": true,
    "strict": true,
    "types": ["node"]
  }
}
```

### IntelliSense Support

Icon Intelligence provides full TypeScript definitions for:
- Function signatures with JSDoc comments
- Type definitions for all interfaces
- Autocomplete for icon names
- Parameter suggestions for options

---

## Web-Based Agents

These agents run in the browser and can use Icon Intelligence through CDN imports, npm packages, or API calls.

| # | Agent | Integration | Install Command | Notes |
|---|-------|-------------|-----------------|-------|
| 1 | **StackBlitz** | API + CDN | Auto-detected from package.json | Instant setup |
| 2 | **CodeSandbox** | API + CDN | Auto-detected from package.json | Live collaboration |
| 3 | **Replit** | API | `npm install icon-intelligence` | Full Node.js support |
| 4 | **Bolt.new** | API | Auto-detected | Instant full-stack apps |
| 5 | **Lovable** | API | Auto-detected | Visual app builder |
| 6 | **v0 (Vercel)** | API + CDN | `npm install icon-intelligence` | Component generation |
| 7 | **tldraw** | API | `npm install icon-intelligence` | Canvas-based apps |
| 8 | **Claude Artifacts** | CDN | Import from CDN | Inline code execution |
| 9 | **ChatGPT Code Interpreter** | CDN | Import from CDN | Python/JS support |
| 10 | **Google IDX** | API | `npm install icon-intelligence` | Cloud-based IDE |
| 11 | **Gitpod** | API + CLI | `npm install icon-intelligence` | Full dev environment |
| 12 | **GitHub Codespaces** | API + CLI | `npm install icon-intelligence` | GitHub integration |
| 13 | **GitLab Web IDE** | API | `npm install icon-intelligence` | GitLab integration |
| 14 | **CodePen** | CDN | Import from CDN | Frontend prototyping |
| 15 | **JSFiddle** | CDN | Import from CDN | Quick experiments |

### CDN Import

```html
<!-- Using jsDelivr -->
<script type="module">
  import { getIcon, searchIcons } from "https://cdn.jsdelivr.net/npm/icon-intelligence@1.0.0/+esm";

  const heart = getIcon("heart");
  document.getElementById("icon").innerHTML = heart.svg;
</script>
```

```html
<!-- Using unpkg -->
<script type="module">
  import { getIcon } from "https://unpkg.com/icon-intelligence@1.0.0/dist/index.mjs";

  const star = getIcon("star");
  document.getElementById("icon").innerHTML = star.svg;
</script>
```

### esm.sh Import

```typescript
// Using esm.sh (works in Deno and browsers)
import { getIcon } from "https://esm.sh/icon-intelligence@1.0.0";

const icon = getIcon("heart");
```

### StackBlitz / CodeSandbox

```json
// package.json (auto-detected)
{
  "dependencies": {
    "icon-intelligence": "^1.0.0"
  }
}
```

### v0 (Vercel)

```tsx
// v0 can generate components with icons
import { Icon } from "icon-intelligence/react";

export function HeroSection() {
  return (
    <section>
      <Icon name="rocket" size={48} />
      <h1>Welcome</h1>
    </section>
  );
}
```

---

## Integration Patterns

### Pattern 1: Direct API Import

The most common pattern — import and use directly in code:

```typescript
import { getIcon, searchIcons } from "icon-intelligence";

const icon = getIcon("heart");
const results = searchIcons("arrow");
```

**Best for:** Node.js, React, Vue, Next.js, Svelte, Angular

### Pattern 2: CLI Tool

Use the command-line interface for scripts and automation:

```bash
npx icon-intelligence search "heart" --json
icon-intelligence export star --format svg --output ./star.svg
```

**Best for:** Shell scripts, CI/CD, CLI agents, automation

### Pattern 3: CDN Import

Import directly from CDN without installing:

```html
<script type="module">
  import { getIcon } from "https://cdn.jsdelivr.net/npm/icon-intelligence@1.0.0/+esm";
</script>
```

**Best for:** CodePen, JSFiddle, prototyping, web-based agents

### Pattern 4: REST API

Create a local API server for icon access:

```typescript
import express from "express";
import { searchIcons, getIcon } from "icon-intelligence";

const app = express();

app.get("/icons/search", (req, res) => {
  const results = searchIcons(req.query.q);
  res.json(results);
});

app.get("/icons/:name", (req, res) => {
  const icon = getIcon(req.params.name);
  res.json(icon);
});

app.listen(3000);
```

**Best for:** Microservices, multi-language projects, web agents

### Pattern 5: Pre-generated Assets

Generate icon files at build time:

```typescript
import { exportIcon, getIconsByCategory } from "icon-intelligence";
import * as fs from "fs";

const icons = getIconsByCategory("ui-interface");
icons.forEach(icon => {
  fs.writeFileSync(`./public/icons/${icon.name}.svg`, icon.svg);
});
```

**Best for:** Static sites, SSR, performance-critical apps

---

## Troubleshooting

### Common Issues

#### Agent can't find icons

```bash
# Ensure package is installed
npm list icon-intelligence

# Check version
npm list icon-intelligence --depth=0

# Reinstall
npm install icon-intelligence@latest
```

#### TypeScript errors

```json
// Ensure tsconfig.json has correct settings
{
  "compilerOptions": {
    "moduleResolution": "node",
    "esModuleInterop": true
  }
}
```

#### CDN import fails

```html
<!-- Try different CDN -->
<script type="module">
  // Use jsDelivr
  import { getIcon } from "https://cdn.jsdelivr.net/npm/icon-intelligence@1.0.0/+esm";

  // Or unpkg
  import { getIcon } from "https://unpkg.com/icon-intelligence@1.0.0/dist/index.mjs";
</script>
```

#### CLI not found

```bash
# Install globally
npm install -g icon-intelligence

# Or use npx
npx icon-intelligence search "heart"
```

### Getting Help

- 📖 [Documentation](https://github.com/uthumany/icon-intelligence#readme)
- 🐛 [Report Issues](https://github.com/uthumany/icon-intelligence/issues)
- 💬 [Discussions](https://github.com/uthumany/icon-intelligence/discussions)
- 📧 [Email Support](mailto:uthumany@github.com)

---

## Next Steps

- 📦 [Installation Guide](INSTALLATION.md) — Install Icon Intelligence
- 📖 [Usage Guide](USAGE.md) — Detailed usage examples
- 📖 [API Reference](../README.md#api-reference) — Complete API documentation
- 🤝 [Contributing](../CONTRIBUTING.md) — Help improve Icon Intelligence
