// apps.json(한국어)이나 apps.en.json(영어)을 고친 뒤 `node build.mjs`를 실행하면 모든 페이지가 다시 만들어집니다.
// 한국어는 /, 영어는 /en/ 아래에 만들어집니다.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
// 파일이 바뀌면 주소도 바뀌어 방문자에게 새 디자인이 바로 보입니다.
const ver = f => `${f}?v=${createHash('md5').update(readFileSync(f)).digest('hex').slice(0, 8)}`;
const korean = JSON.parse(readFileSync('apps.json', 'utf8')), english = JSON.parse(readFileSync('apps.en.json', 'utf8'));
// 한국어 내용에 영어 문구를 덮어씁니다. 빠진 번역이 있으면 멈춥니다.
const toEnglish = a => {
  const e = english.apps[a.id], need = (v, what) => { if (!v) throw new Error(`apps.en.json: ${a.id}의 ${what} 번역이 없어요`); return v; };
  for (const k of Object.keys(a)) if (/[가-힣]/.test(JSON.stringify(a[k])) && !['steps', 'heroImage', 'homeImage'].includes(k)) need(e[k], k);
  const image = ([src]) => [src, need(e.alts[src], `${src} 화면 설명`)], alone = i => i && { ...i, alt: image([i.src])[1] };
  return { ...a, ...e, ios: a.ios?.replace('/kr/', '/'), android: a.android && `${a.android}&hl=en`, heroImage: alone(a.heroImage), homeImage: alone(a.homeImage),
    steps: a.steps.map(s => { const [title, text] = need(e.steps[s.images[0][0]], `${s.images[0][0]} 설명`); return { ...s, title, text, images: s.images.map(image) }; }) };
};
const data = { ko: korean, en: { ...korean, ...english, theme: { ...korean.theme, ...english.theme }, apps: korean.apps.map(toEnglish) } };
const words = {
  ko: { apps: '앱', policy: '개인정보처리방침', policyOf: n => `${n} 개인정보처리방침`, policyDesc: n => `${n} 앱의 개인정보처리방침이에요.`, contact: '전체 문의', askAll: '앱 문의하기', ask: n => `${n} 문의하기`, askText: '불편한 점이나 바라는 기능을 알려주세요.', send: '의견 보내기', soon: '출시 예정', more: '자세히 보기', moreOf: n => `${n} 자세히 보기`, shots: '화면 미리보기', shotsOf: n => `${n} 화면 미리보기`, prev: '이전 화면', next: '다음 화면', zoom: t => `${t} 크게 보기`, story: '이런 적 있으세요?', planned: '이런 기능도 준비하고 있어요', endSoon: '곧 만나요', end: '오늘부터 가볍게\n시작해 보세요', others: b => `${b}의 다른 앱도 구경해 보세요`, intro: n => `${n} 소개 보기`, mode: '화면 밝기 바꾸기', other: 'EN', otherLabel: 'View in English', notice: '', translated: '' },
  en: { apps: 'Apps', policy: 'Privacy Policy', policyOf: n => `${n} Privacy Policy`, policyDesc: n => `Privacy Policy for the ${n} app.`, contact: 'Contact', askAll: 'Send feedback', ask: n => `Send feedback on ${n}`, askText: 'Tell me what’s not working or what you’d like to see.\nThe form is in Korean.', send: 'Open the form', soon: 'Coming soon', more: 'Learn more', moreOf: n => `Learn more about ${n}`, shots: 'Screenshots', shotsOf: n => `${n} screenshots`, prev: 'Previous screen', next: 'Next screen', zoom: t => `${t}, view larger`, story: 'Sound familiar?', planned: 'Also in the works', endSoon: 'See you soon', end: 'Start light,\nstart today', others: b => `More apps by ${b}`, intro: n => `About ${n}`, mode: 'Change brightness', other: '한국어', otherLabel: '한국어로 보기', notice: 'The app is in Korean for now.', translated: 'This is an English translation.', original: 'View the Korean original' },
};
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const vars = a => `style="--bg:${a.bg};--ink:${a.ink};--accent-light:${a.accent};--accent-dark:${a.accentDark}"`;

const themeJs = readFileSync('theme.js', 'utf8').replace(/^\s*\/\/.*\n/gm, '').replace(/\n\s*/g, '\n').trim();
const modeButton = label => `<button type="button" class="mode" aria-label="${label}"><svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z"/></svg><svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg></button>`;
const build = lang => {
const en = lang === 'en', t = words[lang], home = en ? 'en/' : '', up = en ? '../' : ''; // up: 영어 페이지는 한 폴더 더 안쪽에 있어요.
const { siteUrl, brand, homeTitle, homeText, contact, theme, apps } = data[lang];
const page = ({ title, desc, path, image, root, body, theme }) => `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${siteUrl}/${home}${path}">
<link rel="alternate" hreflang="ko" href="${siteUrl}/${path}">
<link rel="alternate" hreflang="en" href="${siteUrl}/en/${path}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(brand)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${siteUrl}/${home}${path}">
${image ? `<meta property="og:image" content="${siteUrl}/${ver(`img/${image.replace('.png', `${en ? '-en' : ''}.png`)}`)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
` : ''}<meta name="theme-color" content="${theme}">
<script>${themeJs}</script>
<link rel="icon" href="${up}${root}img/todondone-icon.png">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="${up}${root}${ver('style.css')}">
</head>
${body}
</html>
`;
const header = (root, path = '') => `<header class="wrap top"><a class="logo" href="${root || './'}">${esc(brand)}</a><nav aria-label="${t.apps}">${apps.map(a => `<a href="${root}${a.id}/">${esc(a.name)}</a>`).join('')}</nav><a class="lang" href="${en ? `${up}${root}${path}` : `${root}en/${path}`}" hreflang="${en ? 'ko' : 'en'}" lang="${en ? 'ko' : 'en'}" aria-label="${t.otherLabel}">${t.other}</a>${modeButton(t.mode)}</header>`;
// 개인정보처리방침: privacy/<앱>.md의 내용이 <앱>/privacy/ 페이지가 됩니다.
const policy = a => existsSync(`privacy/${home}${a.id}.md`) && readFileSync(`privacy/${home}${a.id}.md`, 'utf8').trim().split(/\r?\n/);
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
const footer = isHome => `<footer><div class="wrap">${contact ? `<p>${t.contact} <a href="mailto:${esc(contact)}">${esc(contact)}</a></p>` : ''}${isHome ? `<p class="policy">${t.policy} ${apps.filter(policy).map(a => `<a href="${a.id}/privacy/">${esc(a.name)}</a>`).join('')}</p>` : ''}<p>© ${esc(brand)}</p></div></footer>`;
const out = 'target="_blank" rel="noopener"'; // 다른 사이트는 새 탭에서 엽니다.
const themeBox = theme ? `<section class="theme"><div class="wrap"><h2>${esc(theme.title)}</h2><p>${esc(theme.text)}</p><div class="btns"><a href="${esc(theme.link)}" ${out}>${esc(theme.label)}</a></div></div></section>` : '';
const ask = list => list.length ? `<section class="ask"><div class="wrap"><h2>${list.length > 1 ? t.askAll : esc(t.ask(list[0].name))}</h2><p>${t.askText}</p><div class="btns">${list.map(a => `<a href="${esc(a.form)}" ${out}>${list.length > 1 ? esc(a.name) : t.send}</a>`).join('')}</div>${list.length === 1 && policy(list[0]) ? `<a class="small" href="privacy/">${t.policy}</a>` : ''}</div></section>` : '';
// coming이 있는 앱은 스토어 버튼 대신 그 문구가 나옵니다. 출시하면 coming을 지우고 ios, android 주소를 넣으세요.
const stores = a => a.coming ? `<p class="coming">${esc(a.coming)}</p>` : `<div class="stores"><a data-os="ios" href="${a.ios}">App Store</a><a data-os="android" href="${esc(a.android)}">Google Play</a></div>`;

const size = name => { // webp 가로세로 크기 읽기
  const b = readFileSync(`img/${name}.webp`);
  return `width="${b.readUInt16LE(26) & 0x3fff}" height="${b.readUInt16LE(28) & 0x3fff}"`;
};
const shot = (a, [src, alt], root, lazy = true) => `<img src="${up}${root}${ver(`img/${a.id}-${src}.webp`)}" ${size(`${a.id}-${src}`)}${lazy ? ' loading="lazy"' : ''} alt="${esc(alt)}">`;
const screens = (a, images, root, lazy, cards = a.cards) => `<div class="screens ${cards ? 'cards' : images.length > 1 ? 'pair' : 'one'}">${images.map(i => `<div class="phone">${shot(a, i, root, lazy)}</div>`).join('')}</div>`;
const art = (a, root) => `<img class="char" src="${up}${root}${ver(`img/${a.id}-art.webp`)}" width="800" height="800" alt="${esc(a.alt)}">`;
const label = a => esc(a.name) + (a.label ? ` <span>${esc(a.label)}</span>` : '');
const main = apps[0]; // apps.json의 첫 번째 앱이 홈 맨 위와 공유 이미지에 나옵니다.

// 홈
const icon = a => `<img class="icon" src="${up}${ver(`img/${a.id}-icon.png`)}" width="180" height="180" alt="">`;
const soonTag = a => a.coming ? ` <em>${t.soon}</em>` : '';
const peek = (a, i = a.homeImage || a.heroImage) => screens(a, [[i.src, i.alt]], '', false);
const homePage = () => `<div class="head">${header('')}<div class="wrap"><h1>${esc(homeTitle)}</h1><p>${esc(homeText)}</p></div></div><div class="wrap cards-home">${apps.map(a => `<section class="card" ${vars(a)}><div>${icon(a)}<h2>${esc(a.name)}${soonTag(a)}</h2><p class="q">${esc(a.question)}</p><p>${esc(a.sub)}</p><a class="go" href="${a.id}/" aria-label="${esc(t.moreOf(a.name))}">${t.more}</a></div>${peek(a)}</section>`).join('')}</div>`;

// 상세 아래쪽에서 옆으로 넘겨 보는 스크린샷
// 순서를 바꾸려면 apps.json의 shotOrder에 앞에 올 화면부터 적습니다. 적지 않은 화면은 뒤에 원래 순서대로 나옵니다.
const shotsOf = a => {
  const all = [...(a.heroImage ? [[a.heroImage.src, a.heroImage.alt]] : []), ...a.steps.flatMap(s => s.images)].filter(i => !a.shotHide?.includes(i[0])); // shotHide에 적은 화면은 뺍니다.
  const first = (a.shotOrder || []).map(n => all.find(i => i[0] === n));
  return [...first, ...all.filter(i => !first.includes(i))];
};
const gallery = a => `<section class="shots"><div class="wrap"><h2>${t.shots}</h2><div class="move"><button type="button" aria-label="${t.prev}" onclick="glide(this.closest('section').querySelector('.track'),-404)"></button><button type="button" aria-label="${t.next}" onclick="glide(this.closest('section').querySelector('.track'),404)"></button></div></div><div class="track" tabindex="0" role="group" aria-label="${esc(t.shotsOf(a.name))}">${shotsOf(a).map(i => `<button type="button" class="zoom" aria-label="${esc(t.zoom(i[1]))}">${shot(a, i, '../')}</button>`).join('')}</div></section>`;
// 상세에 글과 함께 소개할 화면은 apps.json의 picks로 고릅니다. 나머지는 화면 미리보기에만 나옵니다.
const story = a => a.story ? `<section class="story"><div class="wrap"><h2>${t.story}</h2><ul>${a.story.lines.map(l => `<li>${esc(l)}</li>`).join('')}</ul><p>${esc(a.story.answer)}</p></div></section>` : '';
const stepsOf = a => a.picks ? a.steps.filter(s => a.picks.includes(s.images[0][0])) : a.steps;

if (en) mkdirSync('en', { recursive: true });
writeFileSync(`${home}index.html`, page({
  title: `${main.name} - ${main.sub}`, desc: main.intro,
  path: '', image: `og-${main.id}.png`, root: '', theme: '#f6f6f8',
  body: `<body class="home" ${vars(main)}>
<main>
${homePage()}
${ask(apps.filter(a => a.form))}
${themeBox}
</main>
${footer(true)}
<script src="${up}${ver('store.js')}"></script>
</body>` }));

for (const a of apps) {
  mkdirSync(`${home}${a.id}`, { recursive: true });
  writeFileSync(`${home}${a.id}/index.html`, page({
    title: `${a.name} - ${a.sub}`, desc: a.intro, path: `${a.id}/`, image: `og-${a.id}.png`, root: '../', theme: '#ffffff',
    body: `<body ${vars(a)}>
<main>
<section class="hero${a.heroImage ? '' : ' solo'}">${header('../', `${a.id}/`)}
<div class="wrap in"><div class="say">${a.heroImage ? art(a, '../') : ''}
<p class="name">${label(a)}</p>
<h1>${esc(a.headline)}</h1>
<p class="intro">${esc(a.intro)}</p>
${stores(a)}${t.notice ? `<p class="notice">${t.notice}</p>` : ''}
</div>${a.heroImage ? screens(a, [[a.heroImage.src, a.heroImage.alt]], '../', false) : art(a, '../')}</div></section>
${story(a)}
<div class="steps">${stepsOf(a).map((s, i) => `<section class="step"><div class="wrap"><div class="say"><h2 class="t">${esc(s.title)}</h2><p>${esc(s.text)}</p></div>${screens(a, s.images, '../', i > 0, a.cards || s.cards)}</div></section>`).join('\n')}</div>${gallery(a)}
${a.soon ? `<section class="soon"><div class="wrap"><h2>${t.planned}</h2>${a.soon.map(x => `<div class="card"><b>${esc(x.title)}</b><p>${esc(x.text)}</p></div>`).join('')}</div></section>` : ''}
<section class="end"><div class="wrap">${art(a, '../')}<h2 class="t">${a.coming ? t.endSoon : esc(a.endTitle || t.end)}</h2><p>${esc(a.note)}</p>${stores(a)}</div></section>
${ask(a.form ? [a] : [])}
<section class="others"><div class="wrap"><h2>${esc(t.others(brand))}</h2>${apps.filter(b => b !== a).map(b => `<a class="other" href="../${b.id}/"><img src="${up}../img/${b.id}-icon.png" width="180" height="180" alt=""><span><b>${esc(b.name)}${b.coming ? ` <em>${t.soon}</em>` : ''}</b>${esc(b.sub)}</span></a>`).join('')}</div></section>
${themeBox}
</main>
${footer(false)}
${a.coming ? '' : `<div class="bar" hidden><img src="${up}../img/${a.id}-icon.png" width="180" height="180" alt=""><b>${esc(a.name)}</b><a data-os="ios" href="${a.ios}">App Store</a><a data-os="android" href="${esc(a.android)}">Google Play</a></div>`}
<script src="${up}../${ver('store.js')}"></script>
</body>` }));
  if (policy(a)) {
    mkdirSync(`${home}${a.id}/privacy`, { recursive: true });
    writeFileSync(`${home}${a.id}/privacy/index.html`, page({
      title: t.policyOf(a.name), desc: t.policyDesc(a.name), path: `${a.id}/privacy/`, image: `og-${a.id}.png`, root: '../../', theme: '#ffffff',
      body: `<body ${vars(a)}>
${header('../../', `${a.id}/privacy/`)}
<main class="doc">
<h1>${esc(t.policyOf(a.name))}</h1>${en ? `
<p class="translated">${t.translated} <a href="${up}../../${a.id}/privacy/" hreflang="ko">${t.original}</a></p>` : ''}
${policyHtml(policy(a))}
<a class="small" href="../">${esc(t.intro(a.name))}</a>
</main>
${footer(false)}
</body>` }));
  }
}

// 아직 소개 페이지가 없는 앱의 방침. 한국어 페이지 아래에 영어(privacy/en), 일본어(privacy/ja)도 함께 나옵니다.
for (const x of korean.policyOnly || []) {
  const a = { ...x, ...(en && x.en) }, root = '../../';
  const section = l => { const f = `privacy/${l}/${x.id}.md`; if (!existsSync(f)) return ''; const lines = readFileSync(f, 'utf8').trim().split(/\r?\n/); return `\n<section lang="${l}">\n<h2>${esc(lines[0].slice(2))}</h2>${policyHtml(lines.slice(1))}\n</section>`; };
  mkdirSync(`${home}${a.id}/privacy`, { recursive: true });
  writeFileSync(`${home}${a.id}/privacy/index.html`, page({
    title: t.policyOf(a.name), desc: en ? t.policyDesc(a.name) : a.desc, path: `${a.id}/privacy/`, root, theme: '#ffffff',
    body: `<body ${vars(a)}>
${header(root, `${a.id}/privacy/`)}
<main class="doc">
<h1>${esc(t.policyOf(a.name))}</h1>
${policyHtml(policy(a))}
${en ? `<a class="small" href="${up}${root}${a.id}/privacy/" hreflang="ko">${t.original}</a>` : `<hr>${section('en')}${section('ja')}`}
</main>
${footer(false)}
</body>` }));
}
};
build('ko');
build('en');

// 한국어 방침의 시행일이 바뀌었는데 영어 번역이 그대로면 알려줍니다.
const month = 'January February March April May June July August September October November December'.split(' ');
for (const a of [...korean.apps, ...korean.policyOnly || []]) {
  const ko = readFileSync(`privacy/${a.id}.md`, 'utf8').match(/시행일자:?\**:? *(\d+)년 (\d+)월 (\d+)일/), en = readFileSync(`privacy/en/${a.id}.md`, 'utf8');
  if (!ko || !en.includes(`${month[ko[2] - 1]} ${+ko[3]}, ${ko[1]}`)) console.warn(`확인 필요: ${a.name} 영어 방침(privacy/en/${a.id}.md)의 시행일이 한국어와 달라요`);
}
console.log(`완료: 한국어와 영어, 각각 메인 1개와 앱 ${korean.apps.length}개`);
