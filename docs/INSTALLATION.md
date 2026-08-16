# Installation Guide

## Package Managers

### npm
```bash
npm install icon-intelligence
```

### yarn
```bash
yarn add icon-intelligence
```

### pnpm
```bash
pnpm add icon-intelligence
```

### bun
```bash
bun add icon-intelligence
```

### deno
```typescript
import { search, getAll } from "npm:icon-intelligence";
```

### cnpm
```bash
cnpm install icon-intelligence
```

### rush
```bash
rush add -p icon-intelligence
```

### lerna
```bash
lerna add icon-intelligence
```

### volta
```bash
volta install icon-intelligence
```

## Quick Usage (No Install)

### npx
```bash
npx icon-intelligence search dashboard
npx icon-intelligence stats
npx icon-intelligence random 10
```

## Global Install

```bash
npm install -g icon-intelligence
icon-intelligence search heart
icon-intelligence stats
```

## Docker

```dockerfile
FROM node:22-alpine
RUN npm install -g icon-intelligence
ENTRYPOINT ["icon-intelligence"]
```

## CI/CD Integration

### GitHub Actions
```yaml
- name: Install Icon Intelligence
  run: npm install icon-intelligence
```

### GitLab CI
```yaml
script:
  - npm install icon-intelligence
```
