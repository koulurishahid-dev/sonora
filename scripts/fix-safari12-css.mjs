import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(path.resolve('package.json'));
const postcss = require('postcss');

const chunksDir = path.resolve('.next/static/chunks');

function hexToRgb(hex) {
  let clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    clean = clean.split('').map(c => c + c).join('');
  }
  if (clean.length !== 6) return null;
  const num = parseInt(clean, 16);
  if (Number.isNaN(num)) return null;
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function colorMixFallback(value) {
  if (!value || !value.includes('color-mix(')) return null;
  const replaced = value.replace(
    /color-mix\(in\s+oklab,\s*([^,\s)]+)\s+([\d.]+)%,\s*transparent\)/gi,
    (full, colorToken, pctStr) => {
      const alpha = Math.max(0, Math.min(1, parseFloat(pctStr) / 100));
      let rgb = null;
      const tok = colorToken.trim();
      if (tok === 'white' || tok === 'var(--color-white)' || tok === '#fff' || tok === '#ffffff') {
        rgb = [255, 255, 255];
      } else if (tok === 'black' || tok === 'var(--color-black)' || tok === '#000' || tok === '#000000') {
        rgb = [0, 0, 0];
      } else if (tok.startsWith('#')) {
        rgb = hexToRgb(tok);
      }
      if (!rgb) return full;
      return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${Number(alpha.toFixed(3))})`;
    }
  );
  return replaced !== value && !replaced.includes('color-mix(') ? replaced : null;
}

function unwrapWhere(selector) {
  let result = selector;
  while (result.includes(':where(')) {
    const start = result.indexOf(':where(');
    let depth = 0;
    let end = -1;
    for (let i = start + 7; i < result.length; i++) {
      if (result[i] === '(') depth++;
      else if (result[i] === ')') {
        if (depth === 0) {
          end = i;
          break;
        }
        depth--;
      }
    }
    if (end === -1) break;
    const inner = result.slice(start + 7, end);
    result = result.slice(0, start) + inner + result.slice(end + 1);
  }
  return result;
}

function transformCss(cssText) {
  const root = postcss.parse(cssText);

  // 1. Unwrap @layer rules in-place (preserving exact cascade order)
  root.walkAtRules('layer', atRule => {
    if (atRule.nodes && atRule.nodes.length > 0) {
      atRule.replaceWith(atRule.nodes);
    } else {
      atRule.remove();
    }
  });

  // 2. Fix selectors that break Safari 12 (::backdrop in selector lists, :where())
  root.walkRules(rule => {
    if (rule.selector.includes('::backdrop')) {
      const parts = rule.selector
        .split(',')
        .map(p => p.trim())
        .filter(p => p && !p.includes('::backdrop'));
      if (parts.length > 0) {
        rule.selector = parts.join(', ');
      }
    }
    if (rule.selector.includes(':where(')) {
      rule.selector = unwrapWhere(rule.selector);
    }
  });

  // 3. Add fallbacks for inset, color-mix, and -webkit-backdrop-filter
  root.walkDecls(decl => {
    if (decl.prop === 'inset') {
      const parts = decl.value.trim().split(/\s+/);
      let t = parts[0], r = parts[0], b = parts[0], l = parts[0];
      if (parts.length === 2) {
        t = b = parts[0];
        r = l = parts[1];
      } else if (parts.length === 3) {
        t = parts[0];
        r = l = parts[1];
        b = parts[2];
      } else if (parts.length === 4) {
        [t, r, b, l] = parts;
      }
      const parent = decl.parent;
      if (parent) {
        const hasTop = parent.nodes.some(n => n.type === 'decl' && n.prop === 'top');
        if (!hasTop) {
          decl.cloneBefore({ prop: 'top', value: t });
          decl.cloneBefore({ prop: 'right', value: r });
          decl.cloneBefore({ prop: 'bottom', value: b });
          decl.cloneBefore({ prop: 'left', value: l });
        }
      }
    }

    if (decl.value.includes('color-mix(')) {
      const fallback = colorMixFallback(decl.value);
      if (fallback) {
        decl.cloneBefore({ prop: decl.prop, value: fallback });
      }
    }

    if (decl.prop === 'backdrop-filter' && decl.parent) {
      const hasWebkit = decl.parent.nodes.some(
        n => n.type === 'decl' && n.prop === '-webkit-backdrop-filter'
      );
      if (!hasWebkit) {
        decl.cloneBefore({ prop: '-webkit-backdrop-filter', value: decl.value });
      }
    }
  });

  return root.toString();
}

if (fs.existsSync(chunksDir)) {
  const cssFiles = fs.readdirSync(chunksDir).filter(f => f.endsWith('.css'));
  for (const file of cssFiles) {
    const fullPath = path.join(chunksDir, file);
    const original = fs.readFileSync(fullPath, 'utf8');
    const transformed = transformCss(original);
    fs.writeFileSync(fullPath, transformed, 'utf8');
    console.log(`[safari12-css] Transformed ${file} (${(original.length / 1024).toFixed(1)}KB -> ${(transformed.length / 1024).toFixed(1)}KB)`);
  }
}
