// apps.json을 고친 뒤 `node build.mjs`를 실행하면 모든 페이지가 다시 만들어집니다.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
// 파일이 바뀌면 주소도 바뀌어 방문자에게 새 디자인이 바로 보입니다.
const ver = f => `${f}?v=${createHash('md5').update(readFileSync(f)).digest('hex').slice(0, 8)}`;
const { siteUrl, brand, homeTitle, homeText, contact, theme, apps } = JSON.parse(readFileSync('apps.json', 'utf8'));
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const vars = a => `style="--bg:${a.bg};--ink:${a.ink};--accent-light:${a.accent};--accent-dark:${a.accentDark}"`;

const themeJs = readFileSync('theme.js', 'utf8').replace(/^\s*\/\/.*\n/gm, '').replace(/\n\s*/g, '\n').trim();
const modeButton = '<button type="button" class="mode" aria-label="화면 밝기 바꾸기"><svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z"/></svg><svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg></button>';
const page = ({ title, desc, path, image, root, body, theme }) => `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${siteUrl}/${path}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(brand)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${siteUrl}/${path}">
<meta property="og:image" content="${siteUrl}/${ver(`img/${image}`)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${theme}">
<script>${themeJs}</script>
<link rel="icon" href="${root}img/todondone-icon.png">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="${root}${ver('style.css')}">
</head>
${body}
</html>
`;
const header = root => `<header class="wrap top"><a class="logo" href="${root || './'}">${esc(brand)}</a><nav aria-label="앱">${apps.map(a => `<a href="${root}${a.id}/">${esc(a.name)}</a>`).join('')}</nav>${modeButton}</header>`;
// 개인정보처리방침: privacy/<앱>.md의 내용이 <앱>/privacy/ 페이지가 됩니다.
const policy = a => existsSync(`privacy/${a.id}.md`) && readFileSync(`privacy/${a.id}.md`, 'utf8').trim().split(/\r?\n/);
const inline = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\[([^\]]+)\]\((https?:|mailto:)([^)]+)\)/g, (_, t, p, u) => `<a href="${p}${u}"${p === 'mailto:' ? '' : ` ${out}`}>${t}</a>`);
const policyHtml = lines => {
  const kind = l => l[0] === '|' ? 'table' : l.startsWith('- ') ? 'ul' : '';
  let html = '', open = '';
  for (const l of lines) {
    const k = kind(l), first = k !== open;
    if (first) { html += open === 'table' ? '</table></div>' : open ? '</ul>' : ''; html += k === 'table' ? '<div class="scroll" tabindex="0"><table>' : k ? '<ul>' : ''; open = k; }
    const cell = first ? 'th' : 'td';
    html += k === 'table' ? `<tr>${l.slice(2, -2).split(' | ').map(c => `<${cell}>${inline(c)}</${cell}>`).join('')}</tr>`
      : k ? `<li>${inline(l.slice(2))}</li>` : l.startsWith('## ') ? `<h2>${inline(l.slice(3))}</h2>` : l.startsWith('# ') ? '' : `<p>${inline(l)}</p>`;
  }
  return html + (open === 'table' ? '</table></div>' : open ? '</ul>' : '');
};
const footer = home => `<footer><div class="wrap">${contact ? `<p>전체 문의 <a href="mailto:${esc(contact)}">${esc(contact)}</a></p>` : ''}${home ? `<p class="policy">개인정보처리방침 ${apps.filter(policy).map(a => `<a href="${a.id}/privacy/">${esc(a.name)}</a>`).join('')}</p>` : ''}<p>© ${esc(brand)}</p></div></footer>`;
const out = 'target="_blank" rel="noopener"'; // 다른 사이트는 새 탭에서 엽니다.
const themeBox = theme ? `<section class="theme"><div class="wrap"><h2>${esc(theme.title)}</h2><p>${esc(theme.text)}</p><div class="btns"><a href="${esc(theme.link)}" ${out}>${esc(theme.label)}</a></div></div></section>` : '';
const ask = list => list.length ? `<section class="ask"><div class="wrap"><h2>${list.length > 1 ? '앱 문의하기' : `${esc(list[0].name)} 문의하기`}</h2><p>불편한 점이나 바라는 기능을 알려주세요.</p><div class="btns">${list.map(a => `<a href="${esc(a.form)}" ${out}>${list.length > 1 ? esc(a.name) : '의견 보내기'}</a>`).join('')}</div>${list.length === 1 && policy(list[0]) ? `<a class="small" href="privacy/">개인정보처리방침</a>` : ''}</div></section>` : '';
// coming이 있는 앱은 스토어 버튼 대신 그 문구가 나옵니다. 출시하면 coming을 지우고 ios, android 주소를 넣으세요.
const stores = a => a.coming ? `<p class="coming">${esc(a.coming)}</p>` : `<div class="stores"><a data-os="ios" href="${a.ios}">App Store</a><a data-os="android" href="${esc(a.android)}">Google Play</a></div>`;

const size = name => { // webp 가로세로 크기 읽기
  const b = readFileSync(`img/${name}.webp`);
  return `width="${b.readUInt16LE(26) & 0x3fff}" height="${b.readUInt16LE(28) & 0x3fff}"`;
};
const shot = (a, [src, alt], root, lazy = true) => `<img src="${root}${ver(`img/${a.id}-${src}.webp`)}" ${size(`${a.id}-${src}`)}${lazy ? ' loading="lazy"' : ''} alt="${esc(alt)}">`;
const screens = (a, images, root, lazy, cards = a.cards) => `<div class="screens ${cards ? 'cards' : images.length > 1 ? 'pair' : 'one'}">${images.map(i => `<div class="phone">${shot(a, i, root, lazy)}</div>`).join('')}</div>`;
const art = (a, root) => `<img class="char" src="${root}${ver(`img/${a.id}-art.webp`)}" width="800" height="800" alt="${esc(a.alt)}">`;
const label = a => esc(a.name) + (a.label ? ` <span>${esc(a.label)}</span>` : '');
const main = apps[0]; // apps.json의 첫 번째 앱이 홈 맨 위와 공유 이미지에 나옵니다.

// 홈
const icon = a => `<img class="icon" src="${ver(`img/${a.id}-icon.png`)}" width="180" height="180" alt="">`;
const soonTag = a => a.coming ? ' <em>출시 예정</em>' : '';
const peek = (a, i = a.homeImage || a.heroImage) => screens(a, [[i.src, i.alt]], '', false);
const home = () => `<div class="head">${header('')}<div class="wrap"><h1>${esc(homeTitle)}</h1><p>${esc(homeText)}</p></div></div><div class="wrap cards-home">${apps.map(a => `<section class="card" ${vars(a)}><div>${icon(a)}<h2>${esc(a.name)}${soonTag(a)}</h2><p class="q">${esc(a.question)}</p><p>${esc(a.sub)}</p><a class="go" href="${a.id}/" aria-label="${esc(a.name)} 자세히 보기">자세히 보기</a></div>${peek(a)}</section>`).join('')}</div>`;

// 상세 아래쪽에서 옆으로 넘겨 보는 스크린샷
// 순서를 바꾸려면 apps.json의 shotOrder에 앞에 올 화면부터 적습니다. 적지 않은 화면은 뒤에 원래 순서대로 나옵니다.
const shotsOf = a => {
  const all = [...(a.heroImage ? [[a.heroImage.src, a.heroImage.alt]] : []), ...a.steps.flatMap(s => s.images)].filter(i => !a.shotHide?.includes(i[0])); // shotHide에 적은 화면은 뺍니다.
  const first = (a.shotOrder || []).map(n => all.find(i => i[0] === n));
  return [...first, ...all.filter(i => !first.includes(i))];
};
const gallery = a => `<section class="shots"><div class="wrap"><h2>화면 미리보기</h2><div class="move"><button type="button" aria-label="이전 화면" onclick="glide(this.closest('section').querySelector('.track'),-404)"></button><button type="button" aria-label="다음 화면" onclick="glide(this.closest('section').querySelector('.track'),404)"></button></div></div><div class="track" tabindex="0" role="group" aria-label="${esc(a.name)} 화면 미리보기">${shotsOf(a).map(i => `<button type="button" class="zoom" aria-label="${esc(i[1])} 크게 보기">${shot(a, i, '../')}</button>`).join('')}</div></section>`;
// 상세에 글과 함께 소개할 화면은 apps.json의 picks로 고릅니다. 나머지는 화면 미리보기에만 나옵니다.
const story = a => a.story ? `<section class="story"><div class="wrap"><h2>이런 적 있으세요?</h2><ul>${a.story.lines.map(l => `<li>${esc(l)}</li>`).join('')}</ul><p>${esc(a.story.answer)}</p></div></section>` : '';
const stepsOf = a => a.picks ? a.steps.filter(s => a.picks.includes(s.images[0][0])) : a.steps;

writeFileSync(`index.html`, page({
  title: `${main.name} - ${main.sub}`, desc: main.intro,
  path: '', image: `og-${main.id}.png`, root: '', theme: '#f6f6f8',
  body: `<body class="home" ${vars(main)}>
<main>
${home()}
${ask(apps.filter(a => a.form))}
${themeBox}
</main>
${footer(true)}
<script src="${ver('store.js')}"></script>
</body>` }));

for (const a of apps) {
  mkdirSync(`${a.id}`, { recursive: true });
  writeFileSync(`${a.id}/index.html`, page({
    title: `${a.name} - ${a.sub}`, desc: a.intro, path: `${a.id}/`, image: `og-${a.id}.png`, root: '../', theme: '#ffffff',
    body: `<body ${vars(a)}>
<main>
<section class="hero${a.heroImage ? '' : ' solo'}">${header('../')}
<div class="wrap in"><div class="say">${a.heroImage ? art(a, '../') : ''}
<p class="name">${label(a)}</p>
<h1>${esc(a.headline)}</h1>
<p class="intro">${esc(a.intro)}</p>
${stores(a)}
</div>${a.heroImage ? screens(a, [[a.heroImage.src, a.heroImage.alt]], '../', false) : art(a, '../')}</div></section>
${story(a)}
<div class="steps">${stepsOf(a).map((s, i) => `<section class="step"><div class="wrap"><div class="say"><h2 class="t">${esc(s.title)}</h2><p>${esc(s.text)}</p></div>${screens(a, s.images, '../', i > 0, a.cards || s.cards)}</div></section>`).join('\n')}</div>${gallery(a)}
${a.soon ? `<section class="soon"><div class="wrap"><h2>이런 기능도 준비하고 있어요</h2>${a.soon.map(x => `<div class="card"><b>${esc(x.title)}</b><p>${esc(x.text)}</p></div>`).join('')}</div></section>` : ''}
<section class="end"><div class="wrap">${art(a, '../')}<h2 class="t">${a.coming ? '곧 만나요' : esc(a.endTitle || '오늘부터 가볍게\n시작해 보세요')}</h2><p>${esc(a.note)}</p>${stores(a)}</div></section>
${ask(a.form ? [a] : [])}
<section class="others"><div class="wrap"><h2>${esc(brand)}의 다른 앱도 구경해 보세요</h2>${apps.filter(b => b !== a).map(b => `<a class="other" href="../${b.id}/"><img src="../img/${b.id}-icon.png" width="180" height="180" alt=""><span><b>${esc(b.name)}${b.coming ? ' <em>출시 예정</em>' : ''}</b>${esc(b.sub)}</span></a>`).join('')}</div></section>
${themeBox}
</main>
${footer(false)}
${a.coming ? '' : `<div class="bar" hidden><img src="../img/${a.id}-icon.png" width="180" height="180" alt=""><b>${esc(a.name)}</b><a data-os="ios" href="${a.ios}">App Store</a><a data-os="android" href="${esc(a.android)}">Google Play</a></div>`}
<script src="../${ver('store.js')}"></script>
</body>` }));
  if (policy(a)) {
    mkdirSync(`${a.id}/privacy`, { recursive: true });
    writeFileSync(`${a.id}/privacy/index.html`, page({
      title: `${a.name} 개인정보처리방침`, desc: `${a.name} 앱의 개인정보처리방침이에요.`, path: `${a.id}/privacy/`, image: `og-${a.id}.png`, root: '../../', theme: '#ffffff',
      body: `<body ${vars(a)}>
${header('../../')}
<main class="doc">
<h1>${esc(a.name)} 개인정보처리방침</h1>
${policyHtml(policy(a))}
<a class="small" href="../">${esc(a.name)} 소개 보기</a>
</main>
${footer(false)}
</body>` }));
  }
}
console.log(`완료: 메인 1개, 앱 ${apps.length}개`);
