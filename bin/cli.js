#!/usr/bin/env node
'use strict';

const pkg = require('../package.json');
const api = require('../index');
const exporter = require('../lib/exporter');
const toJSON = exporter.toJson;
const toCSV = exporter.toCsv;
const toMarkdown = exporter.toMarkdown;

/**
 * @private Parse a numeric CLI option and validate it is a non-negative integer.
 */
function parseCount(name, value, fallback, min = 0) {
  if (value === undefined || value === null) return fallback;
  const n = Number(value);
  if (!Number.isFinite(n) || !Number.isInteger(n) || n < min) {
    error(`${name} must be an integer >= ${min}, got "${value}"`);
    process.exit(1);
  }
  return n;
}

// ANSI colors
const C = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
  bgBlue: '\x1b[44m',
};

// Only emit ANSI color codes when writing to an actual terminal;
// scripts and tests capture plain text.
const colorize = process.stdout.isTTY;
if (!colorize) {
  // Strip all ANSI codes for non-TTY output (pipes, CI logs, test captures).
  for (const key of Object.keys(C)) C[key] = '';
}
function print(text) { process.stdout.write(text + '\n'); }
function header(text) { print(`${C.bold}${C.cyan}${text}${C.reset}`); }
function info(text) { print(`${C.dim}${text}${C.reset}`); }
function success(text) { print(`${C.green}✓ ${text}${C.reset}`); }
function error(text) { print(`${C.red}✗ ${text}${C.reset}`); }
function warn(text) { print(`${C.yellow}⚠ ${text}${C.reset}`); }

function showHelp() {
  print(`
${C.bold}${C.cyan}🎨 Icon Intelligence${C.reset} ${C.dim}v${pkg.version}${C.reset} — ${C.white}~9,800 Free SVG & PNG Icons${C.reset}

${C.bold}USAGE:${C.reset}
  ${C.green}icon-intelligence${C.reset} <command> [options]

${C.bold}COMMANDS:${C.reset}
  ${C.yellow}search${C.reset} <query>              Search icons by name, category, or keyword
    ${C.dim}    --category <cat>           Filter by category

    --style <style>            Filter by style (outline, filled, duotone, flat, multicolor, etc.)
    --source <source>          Filter by source (svgrepo, iconarchive, icon-icons)
    --tag <tag>                Filter by tag
    --type <type>              Filter by type (svg, png)
    --limit <n>                Max results (default: 20)
    --offset <n>               Pagination offset (default: 0)
    --json                     Output as JSON${C.reset}

  ${C.yellow}get${C.reset} <name>                 Get detailed info about a specific icon

  ${C.yellow}list${C.reset} <what>                List available values
    ${C.dim}categories                 All icon categories
    styles                     All icon styles
    packs                      All icon packs/sources${C.reset}

  ${C.yellow}stats${C.reset}                      Show database statistics

  ${C.yellow}random${C.reset} [count]              Get random icons (default: 5)

  ${C.yellow}export${C.reset} <format>              Export icon data
    ${C.dim}--format json|csv|md       Export format (default: json)
    --output <file>            Output file (default: stdout)
    --category <cat>           Filter before export${C.reset}

  ${C.yellow}help${C.reset}                        Show this help message
  ${C.yellow}version${C.reset}                     Show version

${C.bold}EXAMPLES:${C.reset}
  ${C.dim}$ ${C.green}icon-intelligence search dashboard${C.reset}
  ${C.dim}$ ${C.green}icon-intelligence search arrow --type svg --limit 10${C.reset}
  ${C.dim}$ ${C.green}icon-intelligence list categories${C.reset}
  ${C.dim}$ ${C.green}icon-intelligence random 10${C.reset}
  ${C.dim}$ ${C.green}icon-intelligence export csv --output icons.csv${C.reset}
  ${C.dim}$ ${C.green}icon-intelligence stats${C.reset}

${C.bold}NPM:${C.reset}
  ${C.dim}$ npx icon-intelligence search heart${C.reset}
  ${C.dim}$ npx icon-intelligence stats${C.reset}

${C.bold}MORE:${C.reset}
  ${C.dim}https://github.com/uthumany/icon-intelligence${C.reset}
`);
}

function renderTable(items, columns) {
  const widths = {};
  for (const col of columns) {
    widths[col.key] = Math.max(
      col.label.length,
      ...items.map(i => String(i[col.key] || '').substring(0, col.max || 40).length),
    );
  }
  // Header
  const headerLine = columns.map(col =>
    col.label.padEnd(widths[col.key]),
  ).join('  ');
  print(`${C.bold}${headerLine}${C.reset}`);
  print(columns.map(col => '─'.repeat(widths[col.key])).join('──'));

  // Rows
  for (const item of items) {
    const line = columns.map(col => {
      const val = String(item[col.key] || '-').substring(0, col.max || 40);
      return val.padEnd(widths[col.key]);
    }).join('  ');
    print(line);
  }
}

// ─── Commands ───

function cmdSearch(args) {
  const query = args._[0];
  if (!query) {
    error('Usage: icon-intelligence search <query>');
    process.exit(1);
  }

  const results = api.search(query, {
    category: args.category,
    style: args.style,
    source: args.source,
    tag: args.tag,
    type: args.type,
    limit: parseCount('limit', args.limit ? parseInt(args.limit) : undefined, 20, 0),
    offset: parseCount('offset', args.offset ? parseInt(args.offset) : undefined, 0, 0),
  });

  if (args.json) {
    print(JSON.stringify(results, null, 2));
    return;
  }

  header(`🔍 Search: "${query}" — ${results.total} results`);
  if (results.total > results.results.length) {
    info(`Showing ${results.results.length} of ${results.total}. Use --limit to see more.`);
  }
  print('');

  if (!results.results.length) {
    warn('No icons found. Try a different search term.');
    return;
  }

  renderTable(results.results, [
    { key: 'name', label: 'Name', max: 30 },
    { key: 'category', label: 'Category', max: 20 },
    { key: 'style', label: 'Style', max: 12 },
    { key: 'type', label: 'Type', max: 4 },
    { key: 'pack', label: 'Pack', max: 25 },
    { key: 'relevance', label: 'Score', max: 5 },
  ]);
}

function cmdGet(args) {
  const name = args._[0];
  if (!name) {
    error('Usage: icon-intelligence get <name>');
    process.exit(1);
  }

  const results = api.search(name, { limit: 5 });
  if (!results.results.length) {
    error(`Icon "${name}" not found.`);
    process.exit(1);
  }

  const icon = results.results[0];
  header(`📦 ${icon.name}`);
  print('');
  print(`  Category:  ${icon.category}`);
  print(`  Pack:      ${icon.pack}`);
  print(`  Style:     ${icon.style}`);
  print(`  Type:      ${icon.type}`);
  print(`  Source:    ${icon.source}`);
  print(`  Image URL: ${icon.image_url}`);
  if (icon.preview_url) print(`  Preview:   ${icon.preview_url}`);
  if (icon.local_path) print(`  Local:     ${icon.local_path}`);
  print(`  Score:     ${icon.relevance}/100`);
}

function cmdList(args) {
  const what = args._[0];
  if (!what) {
    error('Usage: icon-intelligence list <categories|styles|packs>');
    process.exit(1);
  }

  let items;
  switch (what) {
    case 'categories':
      items = api.listCategories();
      header(`📂 Categories (${items.length})`);
      break;
    case 'styles':
      items = api.listStyles();
      header(`🎨 Styles (${items.length})`);
      break;
    case 'packs':
      items = api.listPacks();
      header(`📦 Packs (${items.length})`);
      break;
    default:
      error(`Unknown list type: ${what}. Use: categories, styles, packs`);
      process.exit(1);
  }
  print('');
  items.forEach(item => print(`  • ${item}`));
}

function cmdStats() {
  const stats = api.getStats();
  header('📊 Icon Intelligence Database Statistics');
  print('');
  print(`  Total Icons:    ${C.bold}${stats.total.toLocaleString()}${C.reset}`);
  print(`  Categories:     ${stats.categories}`);
  print(`  Styles:         ${stats.styles}`);
  print(`  Sources:        ${stats.sources}`);
  print(`  Packs:          ${stats.packs}`);
  print('');
  header('  By Type:');
  for (const [type, count] of Object.entries(stats.breakdown.byType)) {
    print(`    ${type}: ${count.toLocaleString()}`);
  }
  print('');
  header('  By Source:');
  for (const [src, count] of Object.entries(stats.breakdown.bySource)) {
    print(`    ${src}: ${count.toLocaleString()}`);
  }
  print('');
  header('  Top 10 Categories:');
  const topCats = Array.isArray(stats.breakdown.topCategories) ? stats.breakdown.topCategories : Object.entries(stats.breakdown.topCategories).slice(0, 10);
  for (const { category: cat, count } of topCats) {
    const bar = '█'.repeat(Math.round(count / stats.total * 40));
    print(`    ${cat.padEnd(20)} ${String(count).padStart(5)} ${C.cyan}${bar}${C.reset}`);
  }
}

function cmdRandom(args, neg) {
  const count = parseCount('count', args._[0] ? parseInt(args._[0]) : (neg[0] === undefined ? undefined : neg[0]), 5, 1);
  const icons = api.getRandom(count);
  header(`🎲 Random Icons (${count})`);
  print('');
  renderTable(icons, [
    { key: 'name', label: 'Name', max: 30 },
    { key: 'category', label: 'Category', max: 20 },
    { key: 'style', label: 'Style', max: 12 },
    { key: 'type', label: 'Type', max: 4 },
  ]);
}

function cmdExport(args) {
  const format = args.format || args._[0] || 'json';
  const icons = args.category
    ? api.filterByCategory(args.category)
    : api.getAll();

  let output;
  switch (format) {
    case 'json': output = toJSON(icons); break;
    case 'csv': output = toCSV(icons); break;
    case 'md': case 'markdown': output = toMarkdown(icons); break;
    default:
      error(`Unknown format: ${format}. Use: json, csv, md`);
      process.exit(1);
  }

  if (args.output) {
    require('fs').writeFileSync(args.output, output);
    success(`Exported ${icons.length} icons to ${args.output}`);
  } else {
    print(output);
  }
}

// ─── Main ───

const args = require('minimist')(process.argv.slice(2));

// minimist treats negative numbers (e.g. `random -1`) as boolean flags, so
// re-scan the raw argv for negative integer positional arguments when the
// positional count is expected (random, list limits are not positional).
function collectNegativePositionals(rawArgs) {
  const found = [];
  for (let i = 0; i < rawArgs.length; i++) {
    const a = rawArgs[i];
    if (/^-(?!-)([0-9]+)$/.test(a)) found.push(parseInt(a, 10));
  }
  return found;
}
const negativePositionals = collectNegativePositionals(process.argv.slice(2));
const command =
  (args.version || args.v) ? 'version' :
  (args.help || args.h) ? 'help' :
  args._[0] || null;

// Remove command from positional args for sub-commands
args._ = args._.slice(1);

switch (command) {
  case 'search': case 's': case 'find': cmdSearch(args); break;
  case 'get': case 'g': case 'info': cmdGet(args); break;
  case 'list': case 'ls': cmdList(args); break;
  case 'stats': case 'stat': cmdStats(); break;
  case 'random': case 'rand': case 'r': cmdRandom(args, negativePositionals); break;
  case 'export': case 'exp': case 'e': cmdExport(args); break;
  case 'help': case '--help': case '-h': showHelp(); break;
  case 'version': case '--version': case '-v': print(pkg.version); break;
  default:
    if (command) {
      error(`Unknown command: ${command}`);
      print('');
    }
    showHelp();
    process.exit(command ? 1 : 0);
}
