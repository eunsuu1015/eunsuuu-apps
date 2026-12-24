// apps.json을 고친 뒤 `node build.mjs`를 실행하면 모든 페이지가 다시 만들어집니다.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
// 파일이 바뀌면 주소도 바뀌어 방문자에게 새 디자인이 바로 보입니다.
const ver = f => `${f}?v=${createHash('md5').update(readFileSync(f)).digest('hex').slice(0, 8)}`;
const { siteUrl, brand, contact, theme, apps } = JSON.parse(readFileSync('apps.json', 'utf8'));
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const vars = a => `style="--bg:${a.bg};--ink:${a.ink};--accent:${a.accent}"`;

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
<link rel="icon" href="${root}img/todondone-icon.png">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="${root}${ver('style.css')}">
</head>
${body}
</html>
`;
const header = root => `<header class="wrap top"><a class="logo" href="${root || './'}">${esc(brand)}</a><nav aria-label="앱">${apps.map(a => `<a href="${root}${a.id}/">${esc(a.name)}</a>`).join('')}</nav></header>`;
const footer = `<footer><div class="wrap">${contact ? `<p>전체 문의 <a href="mailto:${esc(contact)}">${esc(contact)}</a></p>` : ''}<p>© ${esc(brand)}</p></div></footer>`;
const out = 'target="_blank" rel="noopener"'; // 다른 사이트는 새 탭에서 엽니다.
const themeBox = theme ? `<section class="theme"><div class="wrap"><h2>${esc(theme.title)}</h2><p>${esc(theme.text)}</p><div class="btns"><a href="${esc(theme.link)}" ${out}>${esc(theme.label)}</a></div></div></section>` : '';
const ask = list => list.length ? `<section class="ask"><div class="wrap"><h2>${list.length > 1 ? '앱 문의하기' : `${esc(list[0].name)} 문의하기`}</h2><p>불편한 점이나 바라는 기능을 알려주세요.</p><div class="btns">${list.map(a => `<a href="${esc(a.form)}" ${out}>${list.length > 1 ? esc(a.name) : '의견 보내기'}</a>`).join('')}</div>${list.length === 1 && list[0].privacy ? `<a class="small" href="${esc(list[0].privacy)}" ${out}>개인정보처리방침</a>` : ''}</div></section>` : '';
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
const [main, ...rest] = apps; // apps.json의 첫 번째 앱이 메인에 크게 나옵니다.

writeFileSync('index.html', page({
  title: `${main.name} - ${main.sub}`, desc: main.intro,
  path: '', image: `og-${main.id}.png`, root: '', theme: main.bg,
  body: `<body ${vars(main)}>
<main>
<section class="hero">${header('')}
<div class="wrap in"><div class="say">
${art(main, '')}
<p class="name">${label(main)}</p>
<h1>${esc(main.headline)}</h1>
<p class="intro">${esc(main.intro)}</p>
${stores(main)}
<a class="link" href="${main.id}/">${esc(main.name)} 자세히 보기</a>
</div>${screens(main, [[main.heroImage.src, main.heroImage.alt]], '', false)}</div></section>
<div class="more-apps">
${rest.map(a => `<section class="next" ${vars(a)}><div class="wrap">${art(a, '')}
<h2 class="t">${esc(a.name)}</h2><p>${esc(a.sub)}</p>
${stores(a)}
<a class="link" href="${a.id}/">${esc(a.name)} 자세히 보기</a>
<a class="peek" href="${a.id}/" tabindex="-1" aria-hidden="true">${screens(a, [[(a.homeImage || a.heroImage).src, (a.homeImage || a.heroImage).alt]], '')}</a></div></section>`).join('\n')}
</div>
${ask(apps.filter(a => a.form))}
${themeBox}
</main>
${footer}
<script src="${ver('store.js')}"></script>
</body>` }));

for (const a of apps) {
  mkdirSync(a.id, { recursive: true });
  writeFileSync(`${a.id}/index.html`, page({
    title: `${a.name} - ${a.sub}`, desc: a.intro, path: `${a.id}/`, image: `og-${a.id}.png`, root: '../', theme: a.bg,
    body: `<body ${vars(a)}>
<main>
<section class="hero${a.heroImage ? '' : ' solo'}">${header('../')}
<div class="wrap in"><div class="say">${a.heroImage ? art(a, '../') : ''}
<p class="name">${label(a)}</p>
<h1>${esc(a.headline)}</h1>
<p class="intro">${esc(a.intro)}</p>
${stores(a)}
</div>${a.heroImage ? screens(a, [[a.heroImage.src, a.heroImage.alt]], '../', false) : art(a, '../')}</div></section>
${a.steps.map((s, i) => `<section class="step"><div class="wrap"><div class="say"><h2 class="t">${esc(s.title)}</h2><p>${esc(s.text)}</p></div>${screens(a, s.images, '../', i > 0, a.cards || s.cards)}</div></section>`).join('\n')}
${a.soon ? `<section class="soon"><div class="wrap"><h2>이런 기능도 준비하고 있어요</h2>${a.soon.map(x => `<div class="card"><b>${esc(x.title)}</b><p>${esc(x.text)}</p></div>`).join('')}</div></section>` : ''}
<section class="end"><div class="wrap">${art(a, '../')}<h2 class="t">${a.coming ? '곧 만나요' : '오늘부터 가볍게<br>시작해 보세요'}</h2><p>${esc(a.note)}</p>${stores(a)}</div></section>
${ask(a.form ? [a] : [])}
<section class="others"><div class="wrap"><h2>${esc(brand)}의 다른 앱도 구경해 보세요</h2>${apps.filter(b => b !== a).map(b => `<a class="other" href="../${b.id}/"><img src="../img/${b.id}-icon.png" width="180" height="180" alt=""><span><b>${esc(b.name)}${b.coming ? ' <em>출시 예정</em>' : ''}</b>${esc(b.sub)}</span></a>`).join('')}</div></section>
${themeBox}
</main>
${footer}
${a.coming ? '' : `<div class="bar" hidden><img src="../img/${a.id}-icon.png" width="180" height="180" alt=""><b>${esc(a.name)}</b><a data-os="ios" href="${a.ios}">App Store</a><a data-os="android" href="${esc(a.android)}">Google Play</a></div>`}
<script src="../${ver('store.js')}"></script>
</body>` }));
}
console.log(`완료: 메인 1개, 앱 ${apps.length}개`);
