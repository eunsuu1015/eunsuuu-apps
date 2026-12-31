// 노션의 개인정보처리방침을 privacy/<앱>.md로 받아옵니다. `node privacy/sync.mjs` 다음 `node build.mjs`
import { readFileSync, writeFileSync } from 'node:fs';
const { apps } = JSON.parse(readFileSync('apps.json', 'utf8'));
for (const a of apps.filter(a => a.privacy && !a.privacyFixed)) {
  const url = new URL(a.privacy);
  const id = url.pathname.slice(-32).replace(/(.{8})(.{4})(.{4})(.{4})(.{12})/, '$1-$2-$3-$4-$5');
  const blocks = {};
  let cursor = { stack: [] };
  for (let n = 0; n < 20 && (n === 0 || cursor?.stack?.length); n++) {
    const r = await fetch(`${url.origin}/api/v3/loadPageChunk`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ pageId: id, limit: 100, cursor, chunkNumber: n, verticalColumns: false }) });
    if (!r.ok) throw new Error(`${a.name}: ${r.status}`);
    const j = await r.json();
    Object.assign(blocks, j.recordMap.block);
    cursor = j.cursor;
  }
  const get = i => { const x = blocks[i]?.value; const b = x?.value || x; if (!b?.type) throw new Error(`${a.name}: 빠진 내용이 있어요`); return b; };
  const text = t => (t || []).map(([s, f = []]) => { const l = f.find(x => x[0] === 'a'); return l ? `[${s}](${l[1]})` : f.some(x => x[0] === 'b') ? `**${s}**` : s; }).join('');
  const lines = get(id).content.flatMap(i => {
    const b = get(i), t = text(b.properties?.title);
    if (b.type === 'table') return b.content.map(r => '| ' + b.format.table_block_column_order.map(c => text(get(r).properties?.[c])).join(' | ') + ' |');
    if (b.content?.length) throw new Error(`${a.name}: 처리하지 못한 하위 내용이 있어요`);
    const to = { text: t, header: `# ${t}`, sub_header: `## ${t}`, sub_sub_header: `## ${t.replaceAll('**', '')}`, bulleted_list: `- ${t}`, divider: '' };
    if (!(b.type in to)) throw new Error(`${a.name}: 모르는 형식 ${b.type}`);
    return [to[b.type]];
  }).filter(Boolean);
  writeFileSync(`privacy/${a.id}.md`, lines.join('\n').replace(/^시행일: \[(.*)\]$/m, '시행일: $1') + '\n');
  console.log(a.name, lines.length, '줄');
}
