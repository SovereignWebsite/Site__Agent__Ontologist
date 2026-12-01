#!/usr/bin/env node
// The graph of Dinis's CRM design and bug notes (org-task0030, cl-1.crm.ontologist, 1 Dec 2026). Read only; no dependencies.
//   node build.mjs --ledger <Site__Agent__Design site/designs/crm-tool/issues/issues.json>
//                  [--guide <Site__Agent__Librarian .../cl-1.crm.librarian/guide.json>]
//                  [--pages <Site__Tool__CRM crm/admin/page-workflows/>] [--out graph.json]
// Nodes: issue, page, principle, article, fix, agent, guidance. Edges:
//   issue -on-> page, issue -shows-> principle, principle -written_up_in-> article, issue -fixed_by-> fix,
//   issue -sent_to-> agent, guidance -indexes-> issue, guidance -states-> principle; from the page records (crm.page-workflow/1):
//   page -follows-> principle, page -built_from-> component, page -kept_by-> agent. Each link type has a verb and an
//   inverse (GRAPH_EDGES), in the same shape as the CRM model's EDGES, so the graph reads both ways from one stored side.
// Joins use ids only: the ledger's id, pages, principle_id, article and fix paths; the guide's id, issues and principle_ids.
// Where a field is still free text (a page list, a principle sentence, a fix described in words) the build derives an id
// and says so in `derived`, so the fields to add are visible. Quotes are not copied: each issue node links to the ledger.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const ledger = JSON.parse(readFileSync(arg('--ledger'), 'utf8'));
const guide = arg('--guide') ? JSON.parse(readFileSync(arg('--guide'), 'utf8')) : null;
const pagesDir = arg('--pages');
const pageRecords = pagesDir ? readdirSync(pagesDir).filter((n) => n.endsWith('.json')).sort().map((n) => JSON.parse(readFileSync(join(pagesDir, n), 'utf8'))) : [];
// Each link type, with its verb both ways (as the CRM model's EDGES): rel is what is stored; inverse is read, never written.
export const GRAPH_EDGES = {
  on: { from: 'issue', to: 'page', verb: 'is about the page', inverse: 'has issue' },
  shows: { from: 'issue', to: 'principle', verb: 'shows', inverse: 'is shown by' },
  written_up_in: { from: 'principle', to: 'article', verb: 'is written up in', inverse: 'writes up' },
  fixed_by: { from: 'issue', to: 'fix', verb: 'is fixed by', inverse: 'fixes' },
  sent_to: { from: 'issue', to: 'agent', verb: 'was sent to', inverse: 'was given' },
  indexes: { from: 'guidance', to: 'issue', verb: 'indexes', inverse: 'is indexed by' },
  states: { from: 'guidance', to: 'principle', verb: 'states', inverse: 'is stated by' },
  quotes: { from: 'guidance', to: 'issue', verb: 'quotes', inverse: 'is quoted by' },
  follows: { from: 'page', to: 'principle', verb: 'follows', inverse: 'is followed by' },
  built_from: { from: 'page', to: 'component', verb: 'is built from', inverse: 'builds' },
  kept_by: { from: 'page', to: 'agent', verb: 'is kept by', inverse: 'keeps' },
};
const LEDGER_URL = 'https://github.com/SovereignWebsite/Site__Agent__Design/blob/dev/site/designs/crm-tool/issues/issues.json';
const DESIGN_SITE = 'https://github.com/SovereignWebsite/Site__Agent__Design/blob/dev/site';

export const slug = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[^\x00-\x7f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
const nodes = new Map(), edges = [], derived = [];
const node = (id, type, label, extra = {}) => { if (!nodes.has(id)) nodes.set(id, { id, type, label, ...extra }); return id; };
const edge = (from, rel, to) => {
  if (!GRAPH_EDGES[rel]) throw new Error(`no link type ${rel} in GRAPH_EDGES`); if (!edges.some((e) => e.from === from && e.rel === rel && e.to === to)) edges.push({ from, rel, to }); };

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

// The page records (crm.page-workflow/1, in the site repository): a page is its route, joined to the ledger's page paths.
// An app route (#/today) is the site path /app/#/today, as the ledger writes it; a site route (/admin/) is itself.
const ROUTE = (r) => String(r || '').replace(/^#\//, '/app/#/');
for (const pw of pageRecords) {
  const id = node(`page:${ROUTE(pw.route)}`, 'page', pw.name || pw.page);
  Object.assign(nodes.get(id), { record: pw.page, question: pw.question, ux_level: pw.ux_level ?? null, href: `https://github.com/SovereignWebsite/Site__Tool__CRM/blob/dev/crm/admin/page-workflows/${pw.page}.json` });
  for (const pr of pw.principles || []) edge(id, 'follows', node(`principle:${pr}`, 'principle', pr));
  for (const c of pw.components || []) edge(id, 'built_from', node(`component:${c}`, 'component', c));
  if (pw.owner) edge(id, 'kept_by', node(`agent:${String(pw.owner).split('@')[0]}`, 'agent', String(pw.owner).split('@')[0]));
}

// The librarian's guide: each entry indexes the issues it names. Today the crm-ux id is inside `source` text; a list
// field (`issues`) and a principle id (`principle_id`) are asked for, so the join stops parsing text.
const entries = guide ? (guide.themes || []).flatMap((t) => t.entries || []) : [];
for (const g of entries) {
  // issues: the ledger ids an entry owns (each in one entry only); cites: ids it quotes without owning (cl-1.crm.librarian,
  // 4ab8bf6). With either list given, the source text is not read.
  const cites = Array.isArray(g.cites) ? g.cites : [];
  const ids = Array.isArray(g.issues) ? g.issues : cites.length ? [] : (String(g.source || '').match(/crm-ux-\d{3}/g) || []);
  const own = Array.isArray(g.principle_ids) ? g.principle_ids : g.principle_id ? [g.principle_id] : [];
  // An entry with no issue but its own principle ids (Dinis's principles, G102 to G105) still states them.
  if (!ids.length && !own.length && !cites.length) continue;
  if (ids.length && !Array.isArray(g.issues)) {
    const known = ids.filter((x) => nodes.has(`issue:${x}`)), later = ids.filter((x) => !nodes.has(`issue:${x}`));
    if (known.length) derived.push(`${g.id}: issues read from source text; add issues: [${known.join(', ')}]`);
    if (later.length) derived.push(`${g.id}: names ${later.join(', ')}, not in the published ledger yet (no link until it is)`);
  }
  const gid = node(`guidance:${g.id}`, 'guidance', g.guidance, { verdict: g.verdict, for: g.for });
  for (const x of ids) if (nodes.has(`issue:${x}`)) edge(gid, 'indexes', `issue:${x}`);
  for (const x of cites) if (nodes.has(`issue:${x}`)) edge(gid, 'quotes', `issue:${x}`);
  // An entry may name several issues: it states each principle they show (or its own principle_id, once given).
  const prs = Array.isArray(g.principle_ids) ? g.principle_ids : g.principle_id ? [g.principle_id] : edges.filter((e) => e.rel === 'shows' && ids.includes(e.from.slice(6))).map((e) => e.to.slice(10));
  for (const pr of new Set(prs)) edge(gid, 'states', node(`principle:${pr}`, 'principle', pr));
  // A principle stays a draft while every entry stating it is a draft (G121: part Dinis's words, part an inference
  // awaiting his confirmation, cl-1.crm.librarian); one entry not a draft makes it stated.
  const draft = /^draft\b/i.test(String(g.verdict || ''));
  for (const pr of new Set(prs)) { const n = nodes.get(`principle:${pr}`); n.status = n.status === 'stated' || !draft ? 'stated' : 'draft'; }
}

const graph = {
  schema: 'design.graph/1',
  about: 'The graph of Dinis Cruz\'s notes on the CRM, built from cl-1.crm.design\'s ledger and cl-1.crm.librarian\'s guide by cl-1.crm.ontologist. Derived: rebuild, never edit.',
  link_types: GRAPH_EDGES,
  sources: { pages: pagesDir ? 'https://github.com/SovereignWebsite/Site__Tool__CRM/tree/dev/crm/admin/page-workflows' : null, ledger: LEDGER_URL, guide: guide ? 'https://github.com/SovereignWebsite/Site__Agent__Librarian/blob/dev/site/factory/dinis-cruz/cl-1/cl-1.crm.librarian/guide.json' : null },
  counts: Object.fromEntries([...nodes.values()].reduce((m, n) => m.set(n.type, (m.get(n.type) || 0) + 1), new Map())),
  nodes: [...nodes.values()].sort((a, b) => a.id.localeCompare(b.id)),
  edges: edges.sort((a, b) => (a.from + a.rel + a.to).localeCompare(b.from + b.rel + b.to)),
  derived,
};
const out = arg('--out');
if (out) writeFileSync(out, JSON.stringify(graph, null, 2) + '\n');
console.log(JSON.stringify({ counts: graph.counts, edges: edges.length, derived: derived.length }));
