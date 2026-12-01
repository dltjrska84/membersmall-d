// 공개 미리보기 전용: 배포할 때만 들어가고 원본 시안은 바꾸지 않는다.
(() => {
  const bar = document.createElement('div');
  bar.textContent = '디자인 시안입니다. 실제 서비스가 아니며 로그인할 수 없습니다.';
  bar.setAttribute('role', 'note');
  bar.style.cssText = 'position:relative;z-index:2147483647;background:#222;color:#fff;font:14px/1.5 sans-serif;text-align:center;padding:8px 16px';
  document.body.prepend(bar);

  const toast = document.createElement('div');
  toast.setAttribute('role', 'status');
  toast.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:2147483647;background:#222;color:#fff;font:14px/1.5 sans-serif;padding:10px 18px;border-radius:8px;pointer-events:none;opacity:0;transition:opacity .2s;max-width:90vw';
  document.body.append(toast);
  let timer;
  const notify = () => {
    toast.textContent = '시안에 없는 화면입니다.';
    toast.style.opacity = '1';
    clearTimeout(timer);
    timer = setTimeout(() => { toast.style.opacity = '0'; }, 1600);
  };

  document.querySelectorAll('input[type="password"]').forEach(pw => {
    const form = pw.closest('form');
    (form ? form.querySelectorAll('input, button') : [pw]).forEach(el => { el.disabled = true; });
  });
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (a && /^\/(?!\/)/.test(a.getAttribute('href'))) { e.preventDefault(); notify(); }
  }, true);
  document.addEventListener('submit', e => { e.preventDefault(); e.stopImmediatePropagation(); notify(); }, true);
})();
