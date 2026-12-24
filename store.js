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
