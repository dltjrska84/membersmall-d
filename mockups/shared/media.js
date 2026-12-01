// 브랜드 영상 + 멤버 후기 — 페이지의 <div class="bm" data-brand-media></div> 자리에 그려 넣음.
// 영상은 썸네일만 먼저 보여주고, 재생을 눌렀을 때 유튜브를 불러온다.
// 이미지 경로(/assets/...)를 이 스크립트 위치 기준으로 바꿈 — 서버 없이 파일로 열어도 사진이 뜨게
const BM_ROOT = new URL('../../', document.currentScript.src).href;
(async () => {
  const host = document.querySelector('[data-brand-media]');
  if (!host) return;

  // 원본 사이트 메인에 걸린 영상 3개 (순서 동일)
  const videos = [
    { id: 'NwlJBiDOybk', title: '[유니베라 50주년] 진짜 알로에의 세계로 초대합니다' },
    { id: 'NpvXKL3cyHs', title: '[유니베라] 자연의 혜택을 인류에게' },
    { id: 'E0YABPckrFE', title: '모든 시작은 하나의 알로에였다 | 유니베라 50주년 기념 브랜드 필름 (1976-2026)' },
  ];
  // mqdefault는 16:9 그대로라 위아래 검은 띠가 없음 (hqdefault는 4:3 레터박스)
  const thumb = id => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const icon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;

  const reviews = window.BM_REVIEWS || [];
  // 사진 없는 후기는 상품 대표 이미지로 채움
  const prodImg = window.BM_PRODIMG || {};
  const src = p => p ? BM_ROOT + encodeURI(p.replace(/^\//, '')) : '';
  const cardOverlay = r => {
    const body = `<div class="in"><span class="st" aria-label="별점 ${r.stars}점">${'★'.repeat(r.stars)}</span>
      <q>${esc(r.text)}</q><span class="who">${esc(r.name)} 회원님</span>
      <a href="/product/${r.productId}?cat1=${r.cat}">${esc(r.product)}</a></div>`;
    const img = r.photo || prodImg[r.productId];
    return img
      ? `<article class="bm-card photo"><img src="${src(img)}" alt="" loading="lazy">${body}</article>`
      : `<article class="bm-card text">${body}</article>`;
  };

  // data-review="split": 사진은 위 정사각형, 후기 글은 아래 면에 따로
  const cardSplit = r => {
    const img = r.photo
      ? `<img src="${src(r.photo)}" alt="" loading="lazy">`
      : `<img class="prod" src="${src(prodImg[r.productId])}" alt="" loading="lazy">`;
    return `<article class="bm-rc"><a class="pic" href="/product/${r.productId}?cat1=${r.cat}" tabindex="-1" aria-hidden="true">${img}</a>
      <div class="body"><span class="st" aria-label="별점 ${r.stars}점">${'★'.repeat(r.stars)}</span>
      <q>${esc(r.text)}</q><span class="who">${esc(r.name)} 회원님</span>
      <a class="prd" href="/product/${r.productId}?cat1=${r.cat}">${esc(r.product)}</a></div></article>`;
  };
  const card = host.dataset.review === 'split' ? cardSplit : cardOverlay;

  host.innerHTML = `
    <section class="bm-sec" aria-labelledby="bmVideoT"><div class="wrap">
      <div class="bm-head"><div><h2 id="bmVideoT">유니베라를 만나보세요</h2><p>50년 동안 알로에 한 길을 걸어온 이야기예요</p></div></div>
      <div class="bm-video">
        <div class="bm-player" id="bmPlayer"></div>
        <ul class="bm-list">${videos.map((v, i) => `<li><button type="button" data-i="${i}" aria-current="${i === 0}" aria-label="${esc(v.title)}"><img src="${thumb(v.id)}" alt=""></button></li>`).join('')}</ul>
      </div>
    </div></section>
    <section class="bm-sec" aria-labelledby="bmRevT"><div class="wrap">
      <div class="bm-head"><div><h2 id="bmRevT">멤버들의 생생한 후기</h2><p>직접 구매한 회원님들이 남긴 이야기예요</p></div>
        <div class="bm-nav"><button type="button" data-dir="-1" aria-label="이전 후기">${icon('m15 5-7 7 7 7')}</button><button type="button" data-dir="1" aria-label="다음 후기">${icon('m9 5 7 7-7 7')}</button></div></div>
      <div class="bm-track" id="bmTrack">${reviews.map(card).join('')}</div>
    </div></section>`;

  const player = host.querySelector('#bmPlayer');
  const listBtns = [...host.querySelectorAll('.bm-list button')];
  function show(i, play) {
    const v = videos[i];
    listBtns.forEach((b, j) => b.setAttribute('aria-current', i === j));
    player.innerHTML = play
      ? `<iframe src="https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0" title="${esc(v.title)}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`
      : `<img src="https://i.ytimg.com/vi/${v.id}/maxresdefault.jpg" alt="" onerror="this.src='${thumb(v.id)}'">
         <button type="button" class="bm-play" aria-label="${esc(v.title)} 재생"><span><svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4v16l13-8z"/></svg></span></button>`;
    player.querySelector('.bm-play')?.addEventListener('click', () => show(i, true));
  }
  listBtns.forEach(b => b.addEventListener('click', () => show(+b.dataset.i, false)));
  show(0, false);

  const track = host.querySelector('#bmTrack');
  host.querySelectorAll('.bm-nav button').forEach(b =>
    b.addEventListener('click', () => track.scrollBy({ left: +b.dataset.dir * track.clientWidth * 0.8, behavior: 'smooth' })));
})();
