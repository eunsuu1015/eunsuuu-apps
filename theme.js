// 화면 밝기: 기본은 휴대폰·컴퓨터 설정을 따르고, 위쪽 버튼으로 바꾸면 그 선택을 기억합니다.
// 깜빡임이 없도록 build.mjs가 이 내용을 모든 페이지의 <head> 안에 넣습니다.
{
  const root = document.documentElement, system = matchMedia('(prefers-color-scheme:dark)');
  const bar = document.querySelector('meta[name=theme-color]'), light = bar.content;
  let saved = null;
  const apply = () => {
    try { saved = localStorage.getItem('theme'); } catch {}
    const dark = saved ? saved === 'dark' : system.matches;
    root.dataset.theme = dark ? 'dark' : 'light';
    bar.content = !dark ? light : light === '#f6f6f8' ? '#1d1d22' : '#141417'; // 홈은 배경이 조금 더 밝아요.
    for (const b of document.querySelectorAll('.mode')) b.title = b.ariaLabel = root.lang === 'en' ? `Switch to ${dark ? 'light' : 'dark'} mode` : `${dark ? '밝은' : '어두운'} 화면으로 바꾸기`;
  };
  apply();
  document.addEventListener('DOMContentLoaded', apply);
  addEventListener('pageshow', e => e.persisted && apply());
  addEventListener('storage', apply);
  system.addEventListener?.('change', apply);
  document.addEventListener('click', e => {
    if (!e.target.closest?.('.mode')) return;
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    // 기기 설정과 같은 쪽을 고르면 저장을 지워 다시 자동으로 따라갑니다.
    saved = next === (system.matches ? 'dark' : 'light') ? null : next;
    try { saved ? localStorage.setItem('theme', saved) : localStorage.removeItem('theme'); } catch {}
    apply();
  });
}
