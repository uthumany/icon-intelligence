# 🤝 Contributing to Icon Intelligence

Thank you for your interest in contributing to **Icon Intelligence**! Every contribution helps make this icon library better for developers, designers, and AI agents worldwide.

This guide covers everything you need to know to contribute effectively — from reporting bugs to adding new icons.

---

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [How to Report Bugs](#how-to-report-bugs)
- [How to Suggest Features](#how-to-suggest-features)
- [How to Submit PRs](#how-to-submit-prs)
- [Code Style Guidelines](#code-style-guidelines)
- [Commit Message Conventions](#commit-message-conventions)
- [Testing Requirements](#testing-requirements)
- [Icon Contribution Guidelines](#icon-contribution-guidelines)
- [Development Setup](#development-setup)

---

## Code of Conduct

Please read and follow our [Code of Conduct](CODE_OF_CONDUCT.md). We are committed to providing a welcoming and inclusive experience for everyone.

---

## Getting Started

1. **Fork** the repository on GitHub
2. **Clone** your fork locally:
   ```bash
   git clone https://github.com/YOUR_USERNAME/icon-intelligence.git
   cd icon-intelligence
   ```
3. **Install** dependencies:
   ```bash
   npm install
   ```
4. **Create a branch** for your changes:
   ```bash
   git checkout -b feature/your-feature-name
   ```
5. **Make your changes** and test them
6. **Push** and open a Pull Request

---

## How to Report Bugs

### Before Reporting

- Search [existing issues](https://github.com/uthumany/icon-intelligence/issues) to avoid duplicates
- Test with the latest version of Icon Intelligence
- Reproduce the bug in a minimal environment

### Bug Report Template

Use the [Bug Report Template](https://github.com/uthumany/icon-intelligence/issues/new?template=bug_report.md) when filing a bug. Include:

1. **Description** — Clear description of the bug
2. **Steps to Reproduce** — Numbered steps to reproduce the behavior
3. **Expected Behavior** — What you expected to happen
4. **Actual Behavior** — What actually happened
5. **Environment** — OS, Node.js version, package version, framework
6. **Code Sample** — Minimal code that reproduces the issue
7. **Screenshots** — If applicable, add screenshots or error logs
8. **Additional Context** — Any other relevant information

### Example Bug Report

```markdown
**Description:** `searchIcons()` returns empty array for Chinese characters

**Steps to Reproduce:**
1. Import `searchIcons` from `icon-intelligence`
2. Call `searchIcons("搜索")`
3. Observe empty result array

**Expected:** Should return matching icons with Chinese tags
**Actual:** Returns empty array `[]`

**Environment:** Node.js 20.11.0, icon-intelligence@1.0.0, macOS 14.3
```

---

## How to Suggest Features

### Feature Request Template

Use the [Feature Request Template](https://github.com/uthumany/icon-intelligence/issues/new?template=feature_request.md). Include:

1. **Problem Statement** — What problem does this feature solve?
2. **Proposed Solution** — How should the feature work?
3. **Alternatives Considered** — What other approaches did you consider?
4. **Use Cases** — Who would benefit from this feature?
5. **Additional Context** — Mockups, examples, or references

### Feature Categories

- **New Icons** — Request new icon additions (use [Icon Request Template](https://github.com/uthumany/icon-intelligence/issues/new?template=icon_request.md))
- **New Styles** — Request new style variants (e.g., animated, 3D)
- **Framework Support** — Request integration with new frameworks
- **AI Agent Support** — Request integration with new AI agents
- **CLI Features** — Request new CLI commands or options
- **Performance** — Suggest performance improvements
- **Documentation** — Suggest documentation improvements

---

## How to Submit PRs

### Pull Request Process

1. **Ensure your PR addresses an open issue** — Create an issue first if one doesn't exist
2. **Follow the branch naming convention:**
   - `feature/description` — New features
   - `fix/description` — Bug fixes
   - `docs/description` — Documentation changes
   - `icons/description` — New icon additions
   - `refactor/description` — Code refactoring
3. **Write clear PR description** using the [PR Template](https://github.com/uthumany/icon-intelligence/blob/main/.github/PULL_REQUEST_TEMPLATE.md)
4. **Include tests** for new functionality
5. **Update documentation** if your change affects the public API
6. **Ensure CI passes** — All checks must be green
7. **Request review** from maintainers

### PR Checklist

- [ ] Branch is up to date with `main`
- [ ] Code follows the project's style guidelines
- [ ] Self-review of code completed
- [ ] Tests added/updated and passing
- [ ] Documentation updated (if applicable)
- [ ] No breaking changes (or clearly documented)
- [ ] Commit messages follow conventions
- [ ] PR description is complete and clear

### Review Process

- PRs require **1 approval** from a maintainer
- Maintainers may request changes — please respond promptly
- Once approved, a maintainer will merge your PR
- Your contribution will be included in the next release

---

## Code Style Guidelines

### TypeScript

- **Strict TypeScript** — All code must compile with `strict: true`
- **Explicit types** — Prefer explicit types over `any`
- **Interfaces over types** — Use `interface` for object shapes, `type` for unions/intersections
- **Readonly** — Use `readonly` for immutable properties
- **Naming conventions:**
  - Variables/functions: `camelCase`
  - Types/interfaces: `PascalCase`
  - Constants: `UPPER_SNAKE_CASE`
  - Files: `kebab-case.ts`

### Code Formatting

We use **Prettier** and **ESLint** for consistent code formatting:

```bash
# Format code
npm run format

# Lint code
npm run lint

# Fix lint issues
npm run lint:fix
```

### Configuration

```json
// .prettierrc
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "es5",
  "printWidth": 100
}
```

### Best Practices

- **Small functions** — Keep functions focused and under 30 lines
- **Descriptive names** — Use clear, descriptive variable and function names
- **Comments** — Explain *why*, not *what*. Code should be self-documenting
- **Error handling** — Always handle errors gracefully
- **No side effects** — Pure functions where possible
- **Tree-shakeable** — Use named exports, avoid default exports for utilities

---

## Commit Message Conventions

We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification.

### Format

```
<type>(<scope>): <description>

[optional body]

[optional footer(s)]
```

### Types

| Type | Description | Example |
|------|-------------|---------|
| `feat` | New feature | `feat(search): add fuzzy matching for Chinese characters` |
| `fix` | Bug fix | `fix(export): resolve PNG transparency issue` |
| `docs` | Documentation | `docs(readme): update installation instructions` |
| `style` | Code style (no logic change) | `style(icons): format SVG files with prettier` |
| `refactor` | Code refactoring | `refactor(search): optimize fuzzy match algorithm` |
| `perf` | Performance improvement | `perf(icons): reduce SVG file sizes by 30%` |
| `test` | Adding/updating tests | `test(search): add edge case tests for special characters` |
| `chore` | Maintenance tasks | `chore(deps): update TypeScript to 5.3` |
| `ci` | CI/CD changes | `ci(github): add Node.js 22 to test matrix` |
| `icons` | New icon additions | `icons(social): add Threads and Mastodon icons` |

### Examples

```bash
# Feature
git commit -m "feat(search): add semantic search with synonym support"

# Bug fix
git commit -m "fix(react): resolve SSR hydration mismatch for animated icons"

# Icons
git commit -m "icons(e-commerce): add 24 new shopping and payment icons"

# Breaking change
git commit -m "feat(api)!: rename getIconSvg to getIcon

BREAKING CHANGE: getIconSvg has been renamed to getIcon for consistency"
```

---

## Testing Requirements

### Running Tests

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch

# Run specific test file
npm test -- search.test.ts
```

### Test Requirements

- **All new code must have tests** — Minimum 90% coverage for new code
- **Unit tests** — Test individual functions in isolation
- **Integration tests** — Test interactions between modules
- **Snapshot tests** — For component rendering (React/Vue)
- **Edge cases** — Test empty inputs, special characters, large datasets

### Test Structure

```typescript
import { searchIcons } from '../src/search';

describe('searchIcons', () => {
  it('should return matching icons for exact name', () => {
    const results = searchIcons('heart');
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].name).toBe('heart');
  });

  it('should return empty array for no matches', () => {
    const results = searchIcons('xyznonexistent');
    expect(results).toEqual([]);
  });

  it('should support fuzzy matching', () => {
    const results = searchIcons('hert', { fuzzy: true });
    expect(results.length).toBeGreaterThan(0);
  });
});
```

---

## Icon Contribution Guidelines

### Icon Design Principles

1. **Consistent grid** — Use a 24×24 pixel grid (viewBox="0 0 24 24")
2. **Consistent stroke** — Default stroke width of 1.5px for outline style
3. **Centered design** — Icons should be centered within the viewBox
4. **Minimal detail** — Keep icons simple and recognizable at small sizes
5. **Optical balance** — Adjust sizes for visual consistency (not mathematical)

### SVG Requirements

- **ViewBox:** `0 0 24 24` (required)
- **Stroke:** `currentColor` for outline icons
- **Fill:** `none` for outline, `currentColor` for filled
- **Stroke width:** `1.5` (default), `2` for bold variants
- **Stroke linecap:** `round`
- **Stroke linejoin:** `round`
- **No embedded fonts** — Convert text to paths
- **No external references** — All resources must be inline
- **Optimized** — Run through SVGO before submitting

### Example Icon SVG

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
</svg>
```

### Adding New Icons

1. **Create the SVG file** following the requirements above
2. **Name the file** using kebab-case: `arrow-right.svg`, `shopping-cart.svg`
3. **Place in category folder:** `src/icons/<category>/<icon-name>.svg`
4. **Add metadata** to `src/icons/registry.json`:

```json
{
  "arrow-right": {
    "name": "Arrow Right",
    "category": "navigation",
    "tags": ["arrow", "right", "direction", "forward", "next"],
    "keywords": ["arrow", "right", "direction", "forward", "navigate"],
    "styles": ["outline", "filled", "duotone"],
    "author": "your-github-username",
    "license": "MIT"
  }
}
```

5. **Optimize the SVG:**
   ```bash
   npm run optimize:icons
   ```
6. **Generate variants** (filled, duotone):
   ```bash
   npm run generate:variants -- arrow-right
   ```
7. **Run tests:**
   ```bash
   npm test
   ```
8. **Submit your PR** with screenshots of the icon in all styles

### Icon Naming Convention

- Use **lowercase kebab-case**: `arrow-right`, `shopping-cart`
- Be **descriptive**: `chevron-down` not `down`
- Be **specific**: `user-circle` not `user-alt`
- Use **common terms**: `search` not `magnifying-glass`
- Avoid **abbreviations**: `document` not `doc`

### Accepted Icon Sources

- **Original designs** — Created by you (preferred)
- **Public domain** — Clearly licensed for commercial use
- **CC0 licensed** — Creative Commons Zero
- **MIT licensed** — Compatible with our license
- **Apache 2.0 licensed** — Compatible with our license

**Not accepted:**
- Copyrighted material without permission
- Trademarked logos without authorization
- Icons from incompatible licenses (GPL, CC-NC)

---

## Development Setup

### Prerequisites

- Node.js >= 16.0.0
- npm >= 8.0.0
- Git

### Setup

```bash
# Clone the repo
git clone https://github.com/uthumany/icon-intelligence.git
cd icon-intelligence

# Install dependencies
npm install

# Build the project
npm run build

# Run tests
npm test

# Start development mode
npm run dev
```

### Available Scripts

| Script | Description |
|--------|-------------|
| `npm run build` | Build the project |
| `npm test` | Run tests |
| `npm run test:coverage` | Run tests with coverage |
| `npm run test:watch` | Run tests in watch mode |
| `npm run lint` | Lint code |
| `npm run lint:fix` | Fix lint issues |
| `npm run format` | Format code with Prettier |
| `npm run optimize:icons` | Optimize SVG files with SVGO |
| `npm run generate:variants` | Generate icon style variants |
| `npm run dev` | Start development mode |
| `npm run docs` | Generate documentation |
| `npm run clean` | Clean build artifacts |

---

## Questions?

- 💬 [GitHub Discussions](https://github.com/uthumany/icon-intelligence/discussions) — Ask questions and share ideas
- 🐛 [Issues](https://github.com/uthumany/icon-intelligence/issues) — Report bugs and request features
- 📧 Email: [uthuman@github.com](mailto:uthumany@github.com)

---

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](LICENSE).

---

Thank you for contributing to Icon Intelligence! 🎨
