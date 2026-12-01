#!/usr/bin/env node
// The graph of Dinis's CRM design and bug notes (org-task0030, cl-1.crm.ontologist, 1 Dec 2026). Read only; no dependencies.
//   node build.mjs --ledger <Site__Agent__Design site/designs/crm-tool/issues/issues.json>
//                  [--guide <Site__Agent__Librarian .../cl-1.crm.librarian/guide.json>] [--out graph.json]
// Nodes: issue, page, principle, article, fix, agent, guidance. Edges:
//   issue -on-> page, issue -shows-> principle, principle -written_up_in-> article, issue -fixed_by-> fix,
//   issue -sent_to-> agent, guidance -indexes-> issue, guidance -states-> principle.
// Joins use ids only: the ledger's id, pages, principle_id, article and fix paths; the guide's id, issues and principle_ids.
// Where a field is still free text (a page list, a principle sentence, a fix described in words) the build derives an id
// and says so in `derived`, so the fields to add are visible. Quotes are not copied: each issue node links to the ledger.
import { readFileSync, writeFileSync } from 'node:fs';

const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const ledger = JSON.parse(readFileSync(arg('--ledger'), 'utf8'));
const guide = arg('--guide') ? JSON.parse(readFileSync(arg('--guide'), 'utf8')) : null;
const LEDGER_URL = 'https://github.com/SovereignWebsite/Site__Agent__Design/blob/dev/site/designs/crm-tool/issues/issues.json';
const DESIGN_SITE = 'https://github.com/SovereignWebsite/Site__Agent__Design/blob/dev/site';

export const slug = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[^\x00-\x7f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
const nodes = new Map(), edges = [], derived = [];
const node = (id, type, label, extra = {}) => { if (!nodes.has(id)) nodes.set(id, { id, type, label, ...extra }); return id; };
const edge = (from, rel, to) => { if (!edges.some((e) => e.from === from && e.rel === rel && e.to === to)) edges.push({ from, rel, to }); };

// A page is a site path. "home, You, vault app" and "whole site" are names, not paths: split and kept as names, flagged.
const pagesOf = (i) => {
  if (Array.isArray(i.pages)) return i.pages;
  const p = String(i.page || '').trim();
  if (!p) return [];
  if (p.startsWith('/')) return [p];
  derived.push(`${i.id}: page "${p}" is not a path; add pages: [paths]`);
  return p.split(/\s*,\s*/).map((x) => (x === 'whole site' ? '*' : x));
};
const principleOf = (i) => {
  if (i.principle_id) return i.principle_id;
  if (!i.principle) return null;
  derived.push(`${i.id}: principle has no principle_id; derived p-${slug(i.principle).slice(0, 40)}`);
  return 'p-' + slug(i.principle).slice(0, 40);
};
const fixOf = (i) => {
  const f = String(i.fix || '').trim();
  if (!f) return null;
  if (f.startsWith('/')) return f;
  if (i.fix_kind === 'words' || i.fix_kind === 'spec') return null;
  derived.push(i.fix_kind === 'page' ? `${i.id}: fix_kind is page but fix is not a path; give the page's path, or fix_kind words` : `${i.id}: fix is words, not a path; derived fix-${i.id}`);
  return null;
};

for (const i of ledger.issues || []) {
  const id = node(`issue:${i.id}`, 'issue', i.id, { kind: i.kind, status: i.status, date: i.date, from: i.source || 'Dinis Cruz', href: `${LEDGER_URL}#${i.id}` });
  for (const p of pagesOf(i)) edge(id, 'on', node(`page:${p}`, 'page', p === '*' ? 'whole site' : p));
  const pr = principleOf(i);
  if (pr) {
    edge(id, 'shows', node(`principle:${pr}`, 'principle', i.principle));
    if (i.article) edge(`principle:${pr}`, 'written_up_in', node(`article:${i.article}`, 'article', i.article.split('/').pop(), { href: DESIGN_SITE + i.article }));
  }
  const fx = fixOf(i);
  if (fx) edge(id, 'fixed_by', node(`fix:${fx}`, 'fix', fx, { href: DESIGN_SITE + fx }));
  else if (i.fix) edge(id, 'fixed_by', node(`fix:fix-${i.id}`, 'fix', i.fix.slice(0, 80)));
  for (const a of [].concat(i.sent_to || [])) edge(id, 'sent_to', node(`agent:${a}`, 'agent', a));
}

// The librarian's guide: each entry indexes the issues it names. Today the crm-ux id is inside `source` text; a list
// field (`issues`) and a principle id (`principle_id`) are asked for, so the join stops parsing text.
const entries = guide ? (guide.themes || []).flatMap((t) => t.entries || []) : [];
for (const g of entries) {
  const ids = Array.isArray(g.issues) ? g.issues : (String(g.source || '').match(/crm-ux-\d{3}/g) || []);
  if (!ids.length) continue;
  if (!Array.isArray(g.issues)) derived.push(`${g.id}: issues read from source text; add issues: [${ids.join(', ')}]`);
  const gid = node(`guidance:${g.id}`, 'guidance', g.guidance, { verdict: g.verdict, for: g.for });
  for (const x of ids) if (nodes.has(`issue:${x}`)) edge(gid, 'indexes', `issue:${x}`);
  // An entry may name several issues: it states each principle they show (or its own principle_id, once given).
  const prs = Array.isArray(g.principle_ids) ? g.principle_ids : g.principle_id ? [g.principle_id] : edges.filter((e) => e.rel === 'shows' && ids.includes(e.from.slice(6))).map((e) => e.to.slice(10));
  for (const pr of new Set(prs)) edge(gid, 'states', `principle:${pr}`);
}

const graph = {
  schema: 'design.graph/1',
  about: 'The graph of Dinis Cruz\'s notes on the CRM, built from cl-1.crm.design\'s ledger and cl-1.crm.librarian\'s guide by cl-1.crm.ontologist. Derived: rebuild, never edit.',
  sources: { ledger: LEDGER_URL, guide: guide ? 'https://github.com/SovereignWebsite/Site__Agent__Librarian/blob/dev/site/factory/dinis-cruz/cl-1/cl-1.crm.librarian/guide.json' : null },
  counts: Object.fromEntries([...nodes.values()].reduce((m, n) => m.set(n.type, (m.get(n.type) || 0) + 1), new Map())),
  nodes: [...nodes.values()].sort((a, b) => a.id.localeCompare(b.id)),
  edges: edges.sort((a, b) => (a.from + a.rel + a.to).localeCompare(b.from + b.rel + b.to)),
  derived,
};
const out = arg('--out');
if (out) writeFileSync(out, JSON.stringify(graph, null, 2) + '\n');
console.log(JSON.stringify({ counts: graph.counts, edges: edges.length, derived: derived.length }));
