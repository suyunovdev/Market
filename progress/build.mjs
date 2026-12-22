// Loyiha holati sahifasi uchun ma'lumot yig'adi: docs/tz/tasklar.csv + GitHub (issue, PR, branch).
// Ishga tushirish: GH_TOKEN=... REPO=suyunovdev/Market node progress/build.mjs _site
// Natija: <out>/index.html va <out>/data.json. Hech qanday kutubxona kerak emas (Node 24).

import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const out = process.argv[2] ?? join(root, '_site');
const repo = process.env.REPO ?? 'suyunovdev/Market';
const token = process.env.GH_TOKEN ?? '';

// Foiz qoidasi: bitta task = bitta teng ulush.
const WEIGHT = { done: 100, review: 70, progress: 30, todo: 0 };
const START = '2026-12-18';
const END = '2027-02-03';

// Jamoa — docs/tz/README.md dagi jadval tartibida.
const TEAM = [
  { owner: 'Behruzbek', fullName: 'Behruzbek Habibulaev', role: 'Backend-1 · yetakchi' },
  { owner: 'Husanjon', fullName: 'Husanjon Isomiddinov', role: 'Backend-2' },
  { owner: 'Muhammadali', fullName: 'Muhammadali Axmadov', role: 'Backend-3' },
  { owner: 'Jahongir', fullName: 'Jahongir Soliyev', role: 'Backend-4' },
  { owner: 'Dalerjon', fullName: 'Dalerjon', role: 'Frontend-1 · yetakchi' },
  { owner: 'Muhammad Majidov', fullName: 'Muhammad Majidov', role: 'Frontend-2' },
  { owner: 'Niginaxon', fullName: 'Niginaxon Shomurodova', role: 'Frontend-3' },
  { owner: 'Umidjon', fullName: 'Umidjon', role: 'Frontend-4' },
  { owner: 'Nurmuhammad', fullName: "Nurmuhammad To'xtayev", role: 'Dizayner' },
  { owner: 'Muhammad Tovboyev', fullName: 'Muhammad Tovboyev', role: 'QA va landing' },
  { owner: 'Ilyos', fullName: 'Ilyos Suyunov', role: 'Mentor', mentor: true, login: 'suyunovdev' },
];

// --- CSV (RFC 4180: qo'shtirnoq ichida vergul bo'lishi mumkin) ---
function parseCsv(text) {
  const rows = [];
  let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
    } else cell += ch;
  }
  row.push(cell);
  if (row.some((c) => c !== '')) rows.push(row);
  const [head, ...body] = rows;
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] ?? '').trim()])));
}

/** "23.12" yoki "qoralama 23.12" → "2026-12-23". Loyiha 18.12.2026 – 03.02.2027. */
function toIso(text) {
  const m = /(\d{1,2})\.(\d{1,2})/.exec(text ?? '');
  if (!m) return null;
  const [d, mo] = [Number(m[1]), Number(m[2])];
  const year = mo === 12 ? 2026 : 2027;
  return `${year}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function tashkentToday() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tashkent' }).format(new Date());
}

// --- GitHub API ---
async function gh(path) {
  const items = [];
  let url = `https://api.github.com/repos/${repo}/${path}${path.includes('?') ? '&' : '?'}per_page=100`;
  while (url) {
    const res = await fetch(url, {
      headers: {
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    if (!res.ok) throw new Error(`GitHub ${path}: ${res.status} ${await res.text()}`);
    items.push(...(await res.json()));
    const next = /<([^>]+)>;\s*rel="next"/.exec(res.headers.get('link') ?? '');
    url = next ? next[1] : null;
  }
  return items;
}

/**
 * Branch yoki PR nomidan task raqami. To'g'ri shakl: feature/T-14-catalog-api → 14.
 * O'quvchilar xatosini ham kechiradi: feature/t14-..., T-14-..., fix/T14_... .
 */
function taskNumberFromRef(ref) {
  const m = /^(?:(?:feature|fix)\/)?T-?0*(\d{1,3})(?:[-_/]|$)/i.exec(ref ?? '');
  return m ? Number(m[1]) : null;
}
function taskNumberFromTitle(title) {
  const m = /^\s*T[-\s]?0*(\d{1,3})\b/i.exec(title ?? '');
  return m ? Number(m[1]) : null;
}

const LOGIN = /^[A-Za-z0-9-]{1,39}$/;

async function main() {
  const csv = parseCsv(readFileSync(join(root, 'docs/tz/tasklar.csv'), 'utf8'));
  const [issues, pulls, branches] = await Promise.all([
    gh('issues?state=all'),
    gh('pulls?state=all'),
    gh('branches'),
  ]);

  const issueByNumber = new Map(issues.filter((i) => !i.pull_request).map((i) => [i.number, i]));

  // Har task uchun PR: avval branch nomi, bo'lmasa sarlavha boshidagi T-raqam.
  const prsByTask = new Map();
  for (const pr of pulls) {
    const n = taskNumberFromRef(pr.head?.ref) ?? taskNumberFromTitle(pr.title);
    if (!n) continue;
    if (!prsByTask.has(n)) prsByTask.set(n, []);
    prsByTask.get(n).push({
      number: pr.number,
      state: pr.merged_at ? 'merged' : pr.state, // open | closed | merged
      draft: Boolean(pr.draft),
    });
  }
  const branchTasks = new Set(branches.map((b) => taskNumberFromRef(b.name)).filter(Boolean));

  const today = tashkentToday();

  const tasks = csv.map((r) => {
    const n = Number(r.ID.replace(/\D/g, ''));
    const issue = issueByNumber.get(n);
    const prs = (prsByTask.get(n) ?? []).filter((p) => p.state !== 'closed');
    let status = 'todo';
    if (issue?.state === 'closed' && issue.state_reason !== 'not_planned') status = 'done';
    else if (prs.length) status = 'review';
    else if (branchTasks.has(n)) status = 'progress';
    const cancelled = issue?.state === 'closed' && issue.state_reason === 'not_planned';
    const due = toIso(r.Muddat);
    return {
      id: r.ID,
      n,
      title: r.Task,
      owner: r.Egasi,
      week: r.Hafta,
      due,
      contract: toIso(r.Kontrakt),
      waitsFor: r['Kim kutadi'] || null,
      tz: r.TZ || null,
      milestone: issue?.milestone?.title ?? null,
      status: cancelled ? 'cancelled' : status,
      overdue: !cancelled && status !== 'done' && due !== null && due < today,
      prs: prs.map(({ number, state, draft }) => ({ number, state, draft })),
      assignees: (issue?.assignees ?? []).map((a) => a.login).filter((l) => LOGIN.test(l)),
    };
  });

  const counted = (list) => list.filter((t) => t.status !== 'cancelled');
  const pct = (list) => {
    const c = counted(list);
    if (!c.length) return 0;
    return Math.round((c.reduce((s, t) => s + WEIGHT[t.status], 0) / c.length) * 10) / 10;
  };
  const counts = (list) =>
    Object.fromEntries(['done', 'review', 'progress', 'todo', 'cancelled'].map((s) => [s, list.filter((t) => t.status === s).length]));

  const people = TEAM.map((p) => {
    const mine = tasks.filter((t) => t.owner === p.owner);
    const login = mine.flatMap((t) => t.assignees)[0] ?? p.login ?? null;
    const next = mine.filter((t) => t.status !== 'done' && t.status !== 'cancelled' && t.due).sort((a, b) => a.due.localeCompare(b.due))[0];
    return {
      ...p,
      login,
      pct: pct(mine),
      counts: counts(mine),
      overdue: mine.filter((t) => t.overdue).length,
      next: next ? next.id : null,
      tasks: mine.map((t) => t.id),
    };
  });

  // Bosqichlar: issue milestone'i bo'yicha, sanasi — milestone nomidagi sana.
  const msOrder = [];
  for (const t of tasks) if (t.milestone && !msOrder.includes(t.milestone)) msOrder.push(t.milestone);
  const milestones = msOrder
    .map((title) => {
      const list = tasks.filter((t) => t.milestone === title);
      return { title, due: toIso(title), pct: pct(list), counts: counts(list), total: counted(list).length, tasks: list.map((t) => t.id) };
    })
    .sort((a, b) => (a.due ?? '').localeCompare(b.due ?? ''));

  const data = {
    repo,
    generatedAt: new Date().toISOString(),
    today,
    start: START,
    end: END,
    weights: WEIGHT,
    overall: { pct: pct(tasks), counts: counts(tasks), total: counted(tasks).length, overdue: tasks.filter((t) => t.overdue).length },
    milestones,
    people,
    tasks,
  };

  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, 'data.json'), JSON.stringify(data));
  copyFileSync(join(here, 'index.html'), join(out, 'index.html'));
  console.log(`tayyor: ${tasks.length} task, umumiy ${data.overall.pct}% → ${out}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
