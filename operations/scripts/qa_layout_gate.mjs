#!/usr/bin/env node
/**
 * qa_layout_gate.mjs
 * Deterministic pre-publish layout QA gate (zero LLM usage).
 *
 * Renders every route at 1440x900 (desktop) and 390x844 (mobile), saves full-page
 * and above-the-fold PNGs, and runs 9 mechanical DOM/CSS checks.
 *
 * Exit codes: 0 = PASS, 1 = FAIL (one or more violations), 2 = CLI or runtime error.
 */

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const VIEWPORTS = [
  { name: '1440', width: 1440, height: 900, label: 'desktop' },
  { name: '390', width: 390, height: 844, label: 'mobile' },
];

const CHECKS = {
  1: 'horizontal-overflow',
  2: 'wrapped-control',
  3: 'mobile-touch-target',
  4: 'dead-card-void',
  5: 'orphan-grid-or-mobile-kpi-stack',
  6: 'redundant-heading',
  7: 'broken-image-or-runtime-error',
  8: 'sticky-header-bleed-through',
  9: 'header-pill-truncation',
};

const HELP = `qa_layout_gate.mjs: deterministic pre-publish layout QA gate (zero LLM usage)

Usage:
  node /workspace/operations/scripts/qa_layout_gate.mjs --url <base_url> [options]

Required:
  --url <base_url>        Base URL, e.g. http://localhost:3000 or https://example.com

Options:
  --routes <list>         Comma-separated routes (default: /)
  --out <dir>             Output dir for PNGs + qa_layout_gate_report.json
                          (default: /workspace/operations/qa-screenshots/layout-gate)
  --cookie <name=value>   Cookie for authenticated previews (repeatable)
  --header <Key:Value>    Extra HTTP header (repeatable)
  --wait-ms <ms>          Settle delay after networkidle (default: 500)
  --json                  Print the full JSON report to stdout
  --help                  Show this help

Viewports: 1440x900 and 390x844 for every route.
Screenshots per route: <slug>-1440.png, <slug>-1440-fold.png, <slug>-390.png, <slug>-390-fold.png

Checks:
  1 horizontal overflow            6 redundant headings in the same section/card
  2 wrapped buttons/tabs/pills     7 broken images / uncaught page errors
  3 mobile touch targets < 44px    8 sticky/fixed header bleed-through (390, scroll 300px)
  4 dead card voids > 64px/30%     9 truncated header status pills
  5 orphan grid cells / mobile KPI stacks

Exit codes: 0 PASS, 1 FAIL, 2 CLI/runtime error
`;

class CliError extends Error {}

function parseArgs(argv) {
  const opts = {
    url: null,
    routes: ['/'],
    out: '/workspace/operations/qa-screenshots/layout-gate',
    cookies: [],
    headers: {},
    waitMs: 500,
    json: false,
    help: false,
  };
  const need = (i, flag) => {
    if (i + 1 >= argv.length) throw new CliError(`Missing value for ${flag}`);
    return argv[i + 1];
  };
  for (let i = 0; i < argv.length; i++) {
    let a = argv[i];
    let inline = null;
    const eq = a.indexOf('=');
    if (a.startsWith('--') && eq > 2) {
      inline = a.slice(eq + 1);
      a = a.slice(0, eq);
    }
    const val = () => (inline !== null ? inline : need(i, a));
    const bump = () => { if (inline === null) i++; };
    switch (a) {
      case '--help':
      case '-h':
        opts.help = true;
        break;
      case '--url':
        opts.url = val(); bump();
        break;
      case '--routes':
        opts.routes = val().split(',').map((s) => s.trim()).filter(Boolean); bump();
        if (!opts.routes.length) opts.routes = ['/'];
        break;
      case '--out':
        opts.out = val(); bump();
        break;
      case '--cookie': {
        const c = val(); bump();
        const k = c.indexOf('=');
        if (k <= 0) throw new CliError(`--cookie must be name=value, got "${c}"`);
        opts.cookies.push({ name: c.slice(0, k).trim(), value: c.slice(k + 1) });
        break;
      }
      case '--header': {
        const h = val(); bump();
        const k = h.indexOf(':');
        if (k <= 0) throw new CliError(`--header must be Key:Value, got "${h}"`);
        opts.headers[h.slice(0, k).trim()] = h.slice(k + 1).trim();
        break;
      }
      case '--wait-ms': {
        const n = Number(val()); bump();
        if (!Number.isFinite(n) || n < 0) throw new CliError('--wait-ms must be a non-negative number');
        opts.waitMs = n;
        break;
      }
      case '--json':
        opts.json = true;
        break;
      default:
        throw new CliError(`Unknown argument: ${a}`);
    }
  }
  if (!opts.help) {
    if (!opts.url) throw new CliError('--url is required');
    try { new URL(opts.url); } catch { throw new CliError(`Invalid --url: ${opts.url}`); }
  }
  return opts;
}

function routeSlug(route) {
  const clean = route.replace(/^\/+/, '').replace(/[?#].*$/, '');
  if (!clean) return 'home';
  return clean.replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '') || 'home';
}

function joinUrl(base, route) {
  if (/^https?:\/\//i.test(route)) return route;
  const b = base.endsWith('/') ? base : base + '/';
  return new URL(route.replace(/^\/+/, ''), b).href;
}

async function loadPlaywright() {
  const tried = [];
  const candidates = [];
  candidates.push({ label: 'playwright', load: () => import('playwright') });
  candidates.push({ label: 'playwright-core', load: () => import('playwright-core') });

  const dirs = [];
  const sandRoot = '/var/tmp/sand-playwright-runtime';
  try {
    for (const d of fs.readdirSync(sandRoot)) dirs.push(path.join(sandRoot, d, 'node_modules'));
  } catch {}
  dirs.push('/home/box/.local/lib/node_modules', '/usr/local/lib/node_modules', '/usr/lib/node_modules');
  try {
    const req = createRequire(import.meta.url);
    for (const p of req.resolve.paths('playwright-core') || []) dirs.push(p);
  } catch {}

  for (const dir of dirs) {
    for (const pkg of ['playwright', 'playwright-core']) {
      const entry = path.join(dir, pkg, 'index.mjs');
      const alt = path.join(dir, pkg, 'index.js');
      const file = fs.existsSync(entry) ? entry : fs.existsSync(alt) ? alt : null;
      if (file) candidates.push({ label: file, load: () => import(pathToFileURL(file).href) });
    }
  }

  for (const c of candidates) {
    try {
      const mod = await c.load();
      const pw = mod.chromium ? mod : mod.default;
      if (pw && pw.chromium) return { pw, source: c.label };
      tried.push(`${c.label}: loaded but no chromium export`);
    } catch (e) {
      tried.push(`${c.label}: ${String(e.message || e).split('\n')[0]}`);
    }
  }
  throw new Error('Could not resolve Playwright. Tried:\n  ' + tried.join('\n  '));
}

async function launchBrowser(chromium) {
  const attempts = [
    { headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] },
    { headless: true, channel: 'chrome', args: ['--no-sandbox', '--disable-dev-shm-usage'] },
    { headless: true, executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-dev-shm-usage'] },
    { headless: true, executablePath: '/usr/bin/google-chrome-stable', args: ['--no-sandbox', '--disable-dev-shm-usage'] },
    { headless: true, executablePath: '/usr/bin/chromium', args: ['--no-sandbox', '--disable-dev-shm-usage'] },
    { headless: true, executablePath: '/usr/bin/chromium-browser', args: ['--no-sandbox', '--disable-dev-shm-usage'] },
  ];
  const errors = [];
  for (const opts of attempts) {
    if (opts.executablePath && !fs.existsSync(opts.executablePath)) continue;
    try {
      const browser = await chromium.launch(opts);
      return { browser, launch: opts.channel || opts.executablePath || 'bundled' };
    } catch (e) {
      errors.push(String(e.message || e).split('\n')[0]);
    }
  }
  throw new Error('Could not launch Chromium/Chrome:\n  ' + errors.join('\n  '));
}

/**
 * Runs inside the page. Returns violations for checks 1-7 and 9.
 * Must be self-contained (serialized into the browser).
 */
function auditDom(vpName) {
  const out = [];
  const vw = window.innerWidth;
  const isMobile = vpName === '390';

  const round = (n) => Math.round(n * 10) / 10;

  function selectorOf(el) {
    if (!el || el.nodeType !== 1) return '';
    if (el.id) return `#${el.id}`;
    const parts = [];
    let cur = el;
    let depth = 0;
    while (cur && cur.nodeType === 1 && depth < 4) {
      let s = cur.tagName.toLowerCase();
      if (cur.id) { parts.unshift(`#${cur.id}`); break; }
      const cls = (typeof cur.className === 'string' ? cur.className : '').trim().split(/\s+/).filter(Boolean).slice(0, 2);
      if (cls.length) s += '.' + cls.join('.');
      const parent = cur.parentElement;
      if (parent) {
        const same = [...parent.children].filter((c) => c.tagName === cur.tagName);
        if (same.length > 1) s += `:nth-of-type(${same.indexOf(cur) + 1})`;
      }
      parts.unshift(s);
      cur = parent;
      depth++;
    }
    return parts.join(' > ');
  }

  function textOf(el, max = 60) {
    const t = (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
    return t.length > max ? t.slice(0, max - 3) + '...' : t;
  }

  function isVisible(el) {
    if (!el || el.nodeType !== 1) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    if (typeof el.checkVisibility === 'function') {
      if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return false;
    } else {
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) === 0) return false;
    }
    // clipped to nothing by an ancestor overflow
    let p = el.parentElement;
    while (p && p !== document.documentElement) {
      const pcs = getComputedStyle(p);
      if (/(hidden|clip|scroll|auto)/.test(pcs.overflowX + ' ' + pcs.overflowY)) {
        const pr = p.getBoundingClientRect();
        if (r.bottom <= pr.top + 0.5 || r.top >= pr.bottom - 0.5 || r.right <= pr.left + 0.5 || r.left >= pr.right - 0.5) return false;
      }
      p = p.parentElement;
    }
    return true;
  }

  function push(check, el, detail, extra = {}) {
    out.push({
      check,
      name: null,
      selector: el ? selectorOf(el) : '',
      text: el ? textOf(el) : '',
      detail,
      ...extra,
    });
  }

  // ---------- 1. Horizontal overflow ----------
  const docW = document.documentElement.scrollWidth;
  const bodyW = document.body ? document.body.scrollWidth : 0;
  if (docW > vw + 1 || bodyW > vw + 1) {
    const offenders = [];
    for (const el of document.body ? document.body.querySelectorAll('*') : []) {
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) continue;
      const cs = getComputedStyle(el);
      if (cs.position === 'fixed') continue;
      if (r.right + window.scrollX > vw + 1) {
        // skip if an ancestor clips it (does not expand page scroll in that case, but keep simple)
        offenders.push({ el, right: r.right + window.scrollX });
      }
    }
    offenders.sort((a, b) => b.right - a.right);
    const top = offenders.slice(0, 3);
    push(1, top[0] ? top[0].el : document.documentElement,
      `document scrollWidth ${Math.max(docW, bodyW)}px > viewport ${vw}px`,
      { offenders: top.map((o) => `${selectorOf(o.el)} (right ${round(o.right)}px)`) });
  }

  // ---------- 2. Wrapped buttons / tabs / pills ----------
  const controls = document.querySelectorAll('button, a[role="button"], .btn, [role="tab"], [role="button"]');
  for (const el of controls) {
    if (!isVisible(el)) continue;
    const label = (el.innerText || '').trim();
    if (!label) continue;
    const cs = getComputedStyle(el);
    if (cs.writingMode && cs.writingMode !== 'horizontal-tb') continue;
    const range = document.createRange();
    range.selectNodeContents(el);
    const rects = [...range.getClientRects()].filter((r) => r.width > 0.5 && r.height > 0.5);
    if (rects.length < 2) continue;
    // Cluster text fragments into lines by vertical overlap.
    const lines = [];
    for (const r of rects.sort((a, b) => a.top - b.top)) {
      const line = lines.find((l) => Math.min(l.bottom, r.bottom) - Math.max(l.top, r.top) > Math.min(l.bottom - l.top, r.height) * 0.5);
      if (line) {
        line.top = Math.min(line.top, r.top);
        line.bottom = Math.max(line.bottom, r.bottom);
      } else {
        lines.push({ top: r.top, bottom: r.bottom });
      }
    }
    if (lines.length >= 2) {
      let lh = parseFloat(cs.lineHeight);
      if (!Number.isFinite(lh)) lh = parseFloat(cs.fontSize) * 1.2;
      const rect = el.getBoundingClientRect();
      push(2, el, `text wraps onto ${lines.length} lines (height ${round(rect.height)}px, line-height ${round(lh)}px)`, { lines: lines.length });
    }
  }

  // ---------- 3. Mobile touch targets ----------
  if (isMobile) {
    const interactive = document.querySelectorAll('button, a[href], a[role="button"], input:not([type="hidden"]), select, textarea, [role="button"], [role="tab"], [role="link"], summary');
    for (const el of interactive) {
      if (!isVisible(el)) continue;
      if (el.disabled) continue;
      const tag = el.tagName.toLowerCase();
      const type = (el.getAttribute('type') || '').toLowerCase();
      if (tag === 'input' && (type === 'checkbox' || type === 'radio')) {
        // label wrapper may extend the hit area
        const lab = el.closest('label');
        if (lab) {
          const lr = lab.getBoundingClientRect();
          if (lr.height >= 44 || (lr.width >= 44 && lr.height >= 44)) continue;
        }
      }
      const isButtonLike = tag === 'button' || tag === 'input' || tag === 'select' || tag === 'textarea' || tag === 'summary'
        || el.matches('[role="button"], [role="tab"], .btn')
        || !!el.closest('nav, header, footer, [role="navigation"], [role="banner"], [role="tablist"], [role="toolbar"], [class*="nav"], [class*="menu"], [class*="tabs"], [class*="footer"]');
      if (!isButtonLike && tag === 'a') {
        const cs = getComputedStyle(el);
        const prose = el.closest('p, li, td, dd, blockquote, figcaption, small');
        if (prose && cs.display === 'inline') continue; // inline prose link
      }
      const r = el.getBoundingClientRect();
      // Effective target includes padding; height is the primary rule.
      if (r.height + 0.5 < 44) {
        push(3, el, `touch target ${round(r.width)}x${round(r.height)}px, height < 44px`, { width: round(r.width), height: round(r.height) });
      }
    }
  }

  // ---------- 4. Dead card voids ----------
  const cardSel = '.card, [data-card], article, section, [class*="card"]';
  const cards = [...document.querySelectorAll(cardSel)];
  for (const card of cards) {
    if (!isVisible(card)) continue;
    const cs = getComputedStyle(card);
    if (cs.display === 'contents' || cs.display === 'inline') continue;
    const rect = card.getBoundingClientRect();
    if (rect.height < 120) continue;
    const bg = cs.backgroundColor || '';
    const bgAlpha = (() => {
      if (!bg || bg === 'transparent') return 0;
      const m = bg.match(/rgba?\(([^)]+)\)/);
      if (m) {
        const parts = m[1].split(/[,\s/]+/).filter(Boolean);
        return parts.length >= 4 ? parseFloat(parts[3]) : 1;
      }
      const c = bg.match(/\/\s*([\d.]+%?)\s*\)/);
      if (c) return c[1].endsWith('%') ? parseFloat(c[1]) / 100 : parseFloat(c[1]);
      return 1;
    })();
    const hasBg = bgAlpha > 0.01 || (cs.backgroundImage && cs.backgroundImage !== 'none');
    const hasBorder = ['Top', 'Right', 'Bottom', 'Left'].some((s) => parseFloat(cs['border' + s + 'Width']) > 0 && cs['border' + s + 'Style'] !== 'none')
      || (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0)
      || (cs.boxShadow && cs.boxShadow !== 'none');
    if (!hasBg && !hasBorder) continue;
    // Chart containers are exempt.
    if (card.matches('[class*="chart"], [data-chart]') || card.querySelector(':scope > svg, :scope > canvas, :scope > [class*="chart"] > svg, :scope > [class*="chart"] > canvas')) continue;
    const chart = card.querySelector('svg, canvas');
    if (chart) {
      const cr = chart.getBoundingClientRect();
      if (cr.height >= rect.height * 0.4) continue;
    }
    // Skip layout wrappers that only contain other cards and no own content? Keep them: their children fill them.

    const padB = parseFloat(cs.paddingBottom) || 0;
    const borderB = parseFloat(cs.borderBottomWidth) || 0;
    const contentBottom = rect.bottom - borderB - padB;

    let maxBottom = -Infinity;
    const walker = document.createTreeWalker(card, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeType === 3) {
        if (!node.textContent.trim()) continue;
        const pe = node.parentElement;
        if (!pe || ['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE'].includes(pe.tagName)) continue;
        if (!isVisible(pe)) continue;
        const pcs = getComputedStyle(pe);
        if (pcs.position === 'fixed') continue;
        const range = document.createRange();
        range.selectNode(node);
        for (const r of range.getClientRects()) {
          if (r.width > 0.5 && r.height > 0.5) maxBottom = Math.max(maxBottom, r.bottom);
        }
        continue;
      }
      const el = node;
      const tag = el.tagName.toLowerCase();
      if (['script', 'style', 'noscript', 'template', 'link', 'meta'].includes(tag)) continue;
      if (!isVisible(el)) continue;
      const ecs = getComputedStyle(el);
      if (ecs.position === 'fixed') continue;
      // Only count replaced / visual elements or elements that paint something themselves.
      const r = el.getBoundingClientRect();
      const paints = ['img', 'svg', 'canvas', 'video', 'iframe', 'input', 'select', 'textarea', 'button', 'hr', 'picture'].includes(tag)
        || (ecs.backgroundColor && !/rgba\(0, 0, 0, 0\)|transparent/.test(ecs.backgroundColor))
        || (ecs.backgroundImage && ecs.backgroundImage !== 'none')
        || ['Top', 'Bottom', 'Left', 'Right'].some((s) => parseFloat(ecs['border' + s + 'Width']) > 0 && ecs['border' + s + 'Style'] !== 'none');
      if (!paints) continue;
      // Ignore decorative absolutely positioned layers that stretch to the card bottom (backgrounds).
      if ((ecs.position === 'absolute') && r.height >= rect.height * 0.9 && !(el.innerText || '').trim() && !['img', 'svg', 'canvas', 'video'].includes(tag)) continue;
      maxBottom = Math.max(maxBottom, r.bottom);
    }
    if (maxBottom === -Infinity) maxBottom = rect.top + (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.paddingTop) || 0);
    const voidPx = contentBottom - maxBottom;
    const limit = Math.min(64, rect.height * 0.3);
    if (voidPx > 64 || (voidPx > rect.height * 0.3 && voidPx > 24)) {
      push(4, card, `trailing dead void ${round(voidPx)}px inside ${round(rect.height)}px card (limit ${round(Math.max(limit, 24))}px to 64px)`, { voidPx: round(voidPx), cardHeight: round(rect.height) });
    }
  }

  // ---------- 5. Orphan grid cells & vertical mobile KPI stacks ----------
  function gridColumns(el) {
    const t = getComputedStyle(el).gridTemplateColumns;
    if (!t || t === 'none') return [];
    const cols = [];
    let depth = 0;
    let cur = '';
    for (const ch of t) {
      if (ch === '(') depth++;
      if (ch === ')') depth--;
      if (ch === ' ' && depth === 0) { if (cur) cols.push(cur); cur = ''; } else cur += ch;
    }
    if (cur) cols.push(cur);
    return cols.map((c) => parseFloat(c)).filter((n) => Number.isFinite(n));
  }
  function spanOf(child, cols) {
    const cs = getComputedStyle(child);
    const s = cs.gridColumnStart;
    const e = cs.gridColumnEnd;
    if (cs.gridColumn && /span/.test(cs.gridColumn) === false && s === 'auto' && e === 'auto') return 1;
    const sm = /span\s+(\d+)/.exec(s);
    const em = /span\s+(\d+)/.exec(e);
    if (sm) return Math.min(parseInt(sm[1], 10), cols);
    if (em) return Math.min(parseInt(em[1], 10), cols);
    const si = parseInt(s, 10);
    const ei = parseInt(e, 10);
    if (Number.isFinite(si) && Number.isFinite(ei)) {
      const a = si < 0 ? cols + 2 + si : si;
      const b = ei < 0 ? cols + 2 + ei : ei;
      return Math.max(1, Math.min(cols, b - a));
    }
    if (Number.isFinite(si) && e === 'auto') return 1;
    if (s === 'auto' && Number.isFinite(ei)) return 1;
    return 1;
  }

  const grids = [...document.querySelectorAll('body *')].filter((el) => {
    const d = getComputedStyle(el).display;
    return d === 'grid' || d === 'inline-grid';
  });
  for (const grid of grids) {
    if (!isVisible(grid)) continue;
    const kids = [...grid.children].filter((c) => isVisible(c) && getComputedStyle(c).position !== 'absolute' && getComputedStyle(c).position !== 'fixed');
    const cols = gridColumns(grid);
    const colCount = cols.length;

    if (colCount >= 2 && kids.length >= 2) {
      // Simulate auto-placement (row flow) using spans to find the last row occupancy.
      const flow = getComputedStyle(grid).gridAutoFlow || 'row';
      if (!/column/.test(flow)) {
        let col = 0;
        let row = 0;
        const placed = [];
        const dense = /dense/.test(flow);
        const occupied = new Set();
        for (const k of kids) {
          const span = spanOf(k, colCount);
          const cs = getComputedStyle(k);
          const explicitRow = /^\d+$/.test(cs.gridRowStart) ? parseInt(cs.gridRowStart, 10) - 1 : null;
          const explicitCol = /^\d+$/.test(cs.gridColumnStart) ? parseInt(cs.gridColumnStart, 10) - 1 : null;
          if (explicitRow !== null && explicitCol !== null) {
            placed.push({ row: explicitRow, col: explicitCol, span });
            for (let c = explicitCol; c < explicitCol + span; c++) occupied.add(`${explicitRow}:${c}`);
            continue;
          }
          if (dense) { row = 0; col = 0; }
          for (;;) {
            if (col + span > colCount) { row++; col = 0; continue; }
            let fits = true;
            for (let c = col; c < col + span; c++) if (occupied.has(`${row}:${c}`)) { fits = false; break; }
            if (fits) break;
            col++;
          }
          placed.push({ row, col, span, el: k });
          for (let c = col; c < col + span; c++) occupied.add(`${row}:${c}`);
          col += span;
        }
        const lastRow = Math.max(...placed.map((p) => p.row));
        const rowsUsed = new Set(placed.map((p) => p.row)).size;
        if (rowsUsed >= 2) {
          let filled = 0;
          for (let c = 0; c < colCount; c++) if (occupied.has(`${lastRow}:${c}`)) filled++;
          if (filled < colCount) {
            const lastKids = placed.filter((p) => p.row === lastRow);
            push(5, grid, `orphan grid row: last row fills ${filled} of ${colCount} columns (${kids.length} items)`, {
              columns: colCount,
              items: kids.length,
              lastRowItems: lastKids.length,
              kind: 'orphan-row',
            });
          }
        }
      }
    }

    if (isMobile && kids.length >= 4 && colCount === 1) {
      const cls = (typeof grid.className === 'string' ? grid.className : '') + ' ' + (grid.id || '');
      const labeled = grid.matches('[data-kpi-grid], .kpi-grid, .metrics-grid, [data-metrics-grid]') || /kpi|metric|stat/i.test(cls);
      const smallCards = kids.every((k) => {
        const r = k.getBoundingClientRect();
        return r.height <= 260 && (k.innerText || '').trim().length > 0 && (k.innerText || '').trim().length <= 80;
      });
      const looksMetric = labeled || (smallCards && kids.some((k) => /\d/.test(k.innerText || '')));
      if (looksMetric) {
        const top = Math.min(...kids.map((k) => k.getBoundingClientRect().top));
        const bottom = Math.max(...kids.map((k) => k.getBoundingClientRect().bottom));
        const total = bottom - top;
        if (total > 550) {
          push(5, grid, `mobile KPI stack: ${kids.length} metric cards in 1 column, ${round(total)}px tall (> 550px); use a 2-column grid`, {
            items: kids.length,
            stackHeight: round(total),
            kind: 'mobile-kpi-stack',
          });
        }
      }
    }
  }

  // ---------- 6. Redundant headings ----------
  const headings = [...document.querySelectorAll('h1, h2, h3, h4')].filter(isVisible);
  const norm = (el) => (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
  const groups = new Map();
  for (const h of headings) {
    const container = h.parentElement ? h.parentElement.closest('section, article, .card, [data-card], [class*="card"], main, aside, dialog, [role="dialog"]') : null;
    const key = container || document.body;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(h);
  }
  for (const [container, hs] of groups) {
    const seen = new Map();
    for (const h of hs) {
      const t = norm(h);
      if (!t) continue;
      if (seen.has(t)) {
        push(6, h, `duplicate heading "${t}" inside ${container === document.body ? 'body' : selectorOf(container)} (first: ${selectorOf(seen.get(t))})`, { heading: t });
      } else {
        seen.set(t, h);
      }
    }
  }
  // Also: consecutive visible headings that are adjacent siblings with identical text, even across containers.
  for (let i = 1; i < headings.length; i++) {
    const a = headings[i - 1];
    const b = headings[i];
    if (a.nextElementSibling === b && norm(a) && norm(a) === norm(b)) {
      const dup = out.some((v) => v.check === 6 && v.selector === selectorOf(b));
      if (!dup) push(6, b, `adjacent duplicate heading "${norm(b)}"`, { heading: norm(b) });
    }
  }

  // ---------- 7. Broken images ----------
  for (const img of document.images) {
    if (!img.complete) continue;
    if (img.naturalWidth !== 0) continue;
    if (!isVisible(img)) {
      // A broken image may collapse to 0 size; still report if it occupies layout or has alt text and is displayed.
      const cs = getComputedStyle(img);
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      const r = img.getBoundingClientRect();
      if (r.width < 1 && r.height < 1 && !img.getAttribute('width') && !img.getAttribute('height')) continue;
    }
    push(7, img, `broken image: ${(img.currentSrc || img.src || '').slice(0, 120)}`, { kind: 'broken-image' });
  }

  // ---------- 9. Header status pill truncation ----------
  const pillSel = '[class*="pill"], [class*="badge"], [class*="status"], [data-pill], [data-badge], [data-status]';
  const pillSet = new Set();
  for (const el of document.querySelectorAll(pillSel)) pillSet.add(el);
  for (const scope of document.querySelectorAll('header, nav, [role="banner"]')) {
    for (const el of scope.querySelectorAll(pillSel + ', [class*="chip"], [class*="tag"], [class*="sync"]')) pillSet.add(el);
  }
  for (const el of pillSet) {
    if (!isVisible(el)) continue;
    if (!(el.innerText || '').trim()) continue;
    const cs = getComputedStyle(el);
    const clips = /(hidden|clip|auto|scroll)/.test(cs.overflowX) || cs.textOverflow === 'ellipsis';
    if (el.scrollWidth > el.clientWidth + 1 && (clips || el.scrollWidth > el.clientWidth + 1)) {
      // Only flag when content is actually clipped or ellipsized, or visibly overflows a fixed box.
      const childOverflowVisible = cs.overflowX === 'visible';
      if (childOverflowVisible && cs.textOverflow !== 'ellipsis') {
        // text may paint outside without truncation; still a layout defect if nowrap and box is constrained
        if (cs.whiteSpace !== 'nowrap') continue;
      }
      push(9, el, `truncated: scrollWidth ${el.scrollWidth}px > clientWidth ${el.clientWidth}px`, { scrollWidth: el.scrollWidth, clientWidth: el.clientWidth });
    }
  }

  return out;
}

/** Runs inside the page after scrolling. Check 8. */
function auditStickyHeader(layoutWidth) {
  const out = [];
  const vw = layoutWidth || window.innerWidth;
  const round = (n) => Math.round(n * 1000) / 1000;

  function alphaOf(color) {
    if (!color || color === 'transparent') return 0;
    let m = color.match(/^rgba?\(([^)]+)\)$/);
    if (m) {
      const parts = m[1].split(/[,\s/]+/).filter(Boolean);
      if (parts.length < 4) return 1;
      const a = parts[3];
      return a.endsWith('%') ? parseFloat(a) / 100 : parseFloat(a);
    }
    m = color.match(/\/\s*([\d.]+%?)\s*\)$/);
    if (m) return m[1].endsWith('%') ? parseFloat(m[1]) / 100 : parseFloat(m[1]);
    return 1;
  }

  function selectorOf(el) {
    if (el.id) return `#${el.id}`;
    const cls = (typeof el.className === 'string' ? el.className : '').trim().split(/\s+/).filter(Boolean).slice(0, 2);
    return el.tagName.toLowerCase() + (cls.length ? '.' + cls.join('.') : '');
  }

  for (const el of document.body.querySelectorAll('*')) {
    const cs = getComputedStyle(el);
    if (cs.position !== 'sticky' && cs.position !== 'fixed') continue;
    if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    const r = el.getBoundingClientRect();
    if (r.width < vw * 0.5 || r.height < 8) continue;
    if (r.top > 20 || r.bottom <= 0) continue;
    // Must be a top header: near the top and not a bottom bar or side rail.
    if (r.height > window.innerHeight * 0.5) continue;
    const opacity = (() => {
      let o = 1;
      let p = el;
      while (p && p.nodeType === 1) { o *= Number(getComputedStyle(p).opacity); p = p.parentElement; }
      return o;
    })();
    let alpha = alphaOf(cs.backgroundColor) * opacity;
    // A fully opaque background image or gradient also blocks bleed-through; only credit it if it has no transparent stops.
    const bgImg = cs.backgroundImage || 'none';
    if (alpha < 0.92 && bgImg !== 'none' && !/rgba\([^)]*,\s*0?\.\d+\s*\)|\/\s*0?\.\d+\s*\)|transparent/.test(bgImg) && /gradient|url/.test(bgImg)) {
      alpha = 1 * opacity;
    }
    // backdrop-filter blur still lets shapes bleed as smears; the rule is about background alpha, so do not credit it.
    if (alpha < 0.92) {
      out.push({
        check: 8,
        selector: selectorOf(el),
        text: (el.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 60),
        detail: `${cs.position} top header background alpha ${round(alpha)} < 0.92 (background-color ${cs.backgroundColor}) at scrollY ${Math.round(window.scrollY)}`,
        alpha: round(alpha),
      });
    }
  }
  return out;
}

async function settle(page, waitMs) {
  try { await page.waitForLoadState('networkidle', { timeout: 15000 }); } catch {}
  try {
    await page.evaluate(async () => {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      await Promise.all([...document.images].map((img) => img.complete ? null : new Promise((res) => {
        const done = () => res();
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', done, { once: true });
        setTimeout(done, 5000);
      })));
    });
  } catch {}
  if (waitMs > 0) await page.waitForTimeout(waitMs);
}

async function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (e) {
    console.error(`CLI error: ${e.message}\n`);
    console.error(HELP);
    process.exit(2);
  }
  if (opts.help) {
    console.log(HELP);
    process.exit(0);
  }

  const started = new Date();
  let browser;
  let pwSource = '';
  let launchInfo = '';
  try {
    const loaded = await loadPlaywright();
    pwSource = loaded.source;
    const launched = await launchBrowser(loaded.pw.chromium);
    browser = launched.browser;
    launchInfo = launched.launch;
  } catch (e) {
    console.error(`Runtime error: ${e.message}`);
    process.exit(2);
  }

  const outDir = path.resolve(opts.out);
  fs.mkdirSync(outDir, { recursive: true });

  const report = {
    tool: 'qa_layout_gate.mjs',
    startedAt: started.toISOString(),
    baseUrl: opts.url,
    routes: opts.routes,
    viewports: VIEWPORTS.map((v) => `${v.width}x${v.height}`),
    playwright: pwSource,
    browser: launchInfo,
    outDir,
    results: [],
    violations: [],
    runtimeErrors: [],
    summary: {},
  };

  const base = new URL(opts.url);

  for (const route of opts.routes) {
    const slug = routeSlug(route);
    const target = joinUrl(opts.url, route);
    for (const vp of VIEWPORTS) {
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        deviceScaleFactor: 1,
        // Do not set isMobile: mobile emulation expands the layout viewport to fit
        // overflowing content, which hides horizontal overflow and blocks scrolling.
        isMobile: false,
        hasTouch: vp.name === '390',
        extraHTTPHeaders: Object.keys(opts.headers).length ? opts.headers : undefined,
      });
      if (opts.cookies.length) {
        await context.addCookies(opts.cookies.map((c) => ({
          name: c.name,
          value: c.value,
          url: `${base.protocol}//${base.host}`,
        })));
      }
      const page = await context.newPage();
      const pageErrors = [];
      page.on('pageerror', (err) => pageErrors.push(String(err && err.message ? err.message : err).split('\n')[0]));

      const entry = { route, viewport: `${vp.width}x${vp.height}`, url: target, screenshots: {}, violations: [] };
      try {
        const resp = await page.goto(target, { waitUntil: 'load', timeout: 45000 });
        entry.status = resp ? resp.status() : null;
        if (resp && resp.status() >= 400) {
          report.runtimeErrors.push(`${route} @ ${vp.name}: HTTP ${resp.status()}`);
        }
        await settle(page, opts.waitMs);
        await page.evaluate(() => window.scrollTo(0, 0));

        const foldPath = path.join(outDir, `${slug}-${vp.name}-fold.png`);
        const fullPath = path.join(outDir, `${slug}-${vp.name}.png`);
        await page.screenshot({ path: foldPath, fullPage: false });
        await page.screenshot({ path: fullPath, fullPage: true });
        entry.screenshots.fold = foldPath;
        entry.screenshots.fullPage = fullPath;

        const found = await page.evaluate(auditDom, vp.name);
        for (const v of found) entry.violations.push(v);

        for (const msg of pageErrors) {
          entry.violations.push({ check: 7, selector: '', text: '', detail: `uncaught page error: ${msg}`, kind: 'pageerror' });
        }

        if (vp.name === '390') {
          await page.evaluate(() => window.scrollTo(0, 300));
          await page.waitForTimeout(150);
          const scrollY = await page.evaluate(() => window.scrollY);
          entry.scrollYForHeaderCheck = scrollY;
          const sticky = await page.evaluate(auditStickyHeader, vp.width);
          for (const v of sticky) entry.violations.push(v);
          const scrolledPath = path.join(outDir, `${slug}-390-scrolled.png`);
          await page.screenshot({ path: scrolledPath, fullPage: false });
          entry.screenshots.scrolled = scrolledPath;
          await page.evaluate(() => window.scrollTo(0, 0));
        }
      } catch (e) {
        entry.error = String(e && e.message ? e.message : e).split('\n')[0];
        report.runtimeErrors.push(`${route} @ ${vp.name}: ${entry.error}`);
      } finally {
        await context.close().catch(() => {});
      }

      for (const v of entry.violations) {
        v.name = CHECKS[v.check];
        v.route = route;
        v.viewport = entry.viewport;
        report.violations.push(v);
      }
      report.results.push(entry);
    }
  }

  await browser.close().catch(() => {});

  const byCheck = {};
  for (const k of Object.keys(CHECKS)) byCheck[CHECKS[k]] = 0;
  for (const v of report.violations) byCheck[v.name] = (byCheck[v.name] || 0) + 1;
  const checksFailed = Object.keys(CHECKS).map(Number).filter((k) => report.violations.some((v) => v.check === k));

  let exitCode = 0;
  if (report.runtimeErrors.length) exitCode = 2;
  else if (report.violations.length) exitCode = 1;

  report.finishedAt = new Date().toISOString();
  report.summary = {
    status: exitCode === 0 ? 'PASS' : exitCode === 1 ? 'FAIL' : 'ERROR',
    exitCode,
    violationCount: report.violations.length,
    checksFailed: checksFailed.map((k) => `${k} ${CHECKS[k]}`),
    byCheck,
    runtimeErrors: report.runtimeErrors,
  };

  const reportPath = path.join(outDir, 'qa_layout_gate_report.json');
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

  if (opts.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`qa_layout_gate: ${report.summary.status} (exit ${exitCode})`);
    console.log(`base: ${opts.url}  routes: ${opts.routes.join(', ')}  viewports: 1440x900, 390x844`);
    for (const v of report.violations) {
      console.log(`  [FAIL] check ${v.check} ${v.name} | ${v.route} @ ${v.viewport} | ${v.selector || '-'} | ${v.detail}${v.text ? ' | "' + v.text + '"' : ''}`);
    }
    for (const e of report.runtimeErrors) console.log(`  [ERROR] ${e}`);
    for (const r of report.results) {
      const shots = Object.values(r.screenshots).map((p) => path.basename(p)).join(', ');
      console.log(`  shots ${r.route} @ ${r.viewport}: ${shots || 'none'}`);
    }
    console.log(`report: ${reportPath}`);
  }
  process.exit(exitCode);
}

main().catch((e) => {
  console.error(`Runtime error: ${e && e.stack ? e.stack : e}`);
  process.exit(2);
});
