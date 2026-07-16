# Installation Guide

## Package Managers

### npm
```bash
npm install @uthuman/icon-intelligence
```

### yarn
```bash
yarn add @uthuman/icon-intelligence
```

### pnpm
```bash
pnpm add @uthuman/icon-intelligence
```

### bun
```bash
bun add @uthuman/icon-intelligence
```

### deno
```typescript
import { search, getAll } from "npm:@uthuman/icon-intelligence";
```

### cnpm
```bash
cnpm install @uthuman/icon-intelligence
```

### rush
```bash
rush add -p @uthuman/icon-intelligence
```

### lerna
```bash
lerna add @uthuman/icon-intelligence
```

### volta
```bash
volta install @uthuman/icon-intelligence
```

## Quick Usage (No Install)

### npx
```bash
npx @uthuman/icon-intelligence search dashboard
npx @uthuman/icon-intelligence stats
npx @uthuman/icon-intelligence random 10
```

## Global Install

```bash
npm install -g @uthuman/icon-intelligence
icon-intelligence search heart
icon-intelligence stats
```

## Docker

```dockerfile
FROM node:22-alpine
RUN npm install -g @uthuman/icon-intelligence
ENTRYPOINT ["icon-intelligence"]
```

## CI/CD Integration

### GitHub Actions
```yaml
- name: Install Icon Intelligence
  run: npm install @uthuman/icon-intelligence
```

### GitLab CI
```yaml
script:
  - npm install @uthuman/icon-intelligence
```
