// 화면 이미지를 옆으로 빠르게(0.35초) 넘깁니다. 연달아 누르면 누른 만큼 더 이동합니다.
function glide(el, by, exact) {
  const from = el.scrollLeft, base = !exact && el.glideTo !== undefined ? el.glideTo : from;
  const to = Math.max(0, Math.min(el.scrollWidth - el.clientWidth, base + by));
  const time = matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 350, start = performance.now();
  cancelAnimationFrame(el.glideId);
  el.glideTo = to;
  el.style.scrollSnapType = 'none';
  const step = t => {
    const p = time ? Math.max(0, Math.min(1, (t - start) / time)) : 1;
    el.scrollTo({ left: from + (to - from) * (1 - (1 - p) ** 3), behavior: 'instant' });
    if (p < 1) el.glideId = requestAnimationFrame(step);
    else { el.style.scrollSnapType = ''; el.glideTo = undefined; }
  };
  el.glideId = requestAnimationFrame(step);
}
// 접속한 휴대폰에 맞는 스토어 버튼을 먼저, 진하게 보여줍니다.
{
  const ua = navigator.userAgent;
  const os = /android/i.test(ua) ? 'android'
    : /iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1) ? 'ios' : '';
  if (os) {
    for (const box of document.querySelectorAll('.stores')) {
      const mine = box.querySelector(`[data-os=${os}]`);
      for (const a of box.children) a.classList.toggle('second', a !== mine);
      box.prepend(mine);
    }
    // 본문의 스토어 버튼이 화면에 없을 때만 아래쪽 버튼을 보여줍니다.
    const bar = document.querySelector('.bar');
    if (bar && 'IntersectionObserver' in window) {
      bar.querySelector(`a:not([data-os=${os}])`).remove();
      bar.classList.add('off');
      bar.hidden = false;
      document.body.classList.add('has-bar');
      const seen = new Set();
      const io = new IntersectionObserver(list => {
        for (const e of list) e.isIntersecting ? seen.add(e.target) : seen.delete(e.target);
        bar.classList.toggle('off', seen.size > 0);
      });
      document.querySelectorAll('.stores').forEach(s => io.observe(s));
    }
  }
}
// 화면 미리보기를 누르면 크게 보여줍니다. 옆으로 넘기거나 화살표 키로 이동하고, 뒤로 가기로도 닫힙니다.
{
  const zooms = [...document.querySelectorAll('.track .zoom')];
  if (zooms.length && window.HTMLDialogElement) {
    const [view, back, forward, shut] = document.documentElement.lang === 'en' ? ['Screenshot viewer', 'Previous screen', 'Next screen', 'Close'] : ['화면 크게 보기', '이전 화면', '다음 화면', '닫기'];
    const box = document.createElement('dialog');
    box.className = 'viewer';
    box.setAttribute('aria-label', view);
    box.innerHTML = `<div class="slides"></div><p class="count" aria-live="polite"></p><button type="button" class="prev" aria-label="${back}"></button><button type="button" class="next" aria-label="${forward}"></button><button type="button" class="close" aria-label="${shut}"></button>`;
    const slides = box.querySelector('.slides'), prev = box.querySelector('.prev'), next = box.querySelector('.next');
    let now = 0;
    const show = () => {
      box.querySelector('.count').textContent = `${now + 1} / ${zooms.length}`;
      prev.disabled = now === 0;
      next.disabled = now === zooms.length - 1;
    };
    const go = (i, behavior = 'smooth') => {
      now = Math.max(0, Math.min(zooms.length - 1, i));
      const left = now * slides.clientWidth;
      if (behavior === 'instant') slides.scrollTo({ left, behavior }); else glide(slides, left - slides.scrollLeft, true);
      show();
    };
    const open = i => {
      if (!slides.children.length) for (const z of zooms) {
        const slide = document.createElement('div'), img = z.querySelector('img').cloneNode();
        slide.className = 'slide';
        img.loading = 'eager';
        slide.append(img);
        slides.append(slide);
      }
      box.showModal();
      history.pushState({ viewer: true }, '');
      go(i, 'instant');
    };
    const close = () => history.state?.viewer ? history.back() : box.close();
    document.body.append(box);
    zooms.forEach((z, i) => z.addEventListener('click', () => open(i)));
    addEventListener('popstate', () => box.open && box.close());
    prev.onclick = () => go(now - 1);
    next.onclick = () => go(now + 1);
    box.addEventListener('cancel', e => { e.preventDefault(); close(); });
    box.addEventListener('click', e => { if (e.target.matches('.slide, .close')) close(); });
    box.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); go(now + (e.key === 'ArrowRight' ? 1 : -1)); }
    });
    let timer;
    slides.addEventListener('scroll', () => {
      clearTimeout(timer);
      timer = setTimeout(() => { if (box.open) { now = Math.round(slides.scrollLeft / slides.clientWidth); show(); } }, 120);
    });
    addEventListener('resize', () => box.open && go(now, 'instant'));
  }
}
